import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import AddressSuggestions from '@/shared/components/AddressSuggestions/AddressSuggestions.jsx'
import LanguageProvider from '@/shared/i18n/LanguageProvider.jsx'

const CREDIT = {
	da: 'Indeholder data fra Klimadatastyrelsen, anvendt under CC BY 4.0',
	en: 'Contains data from Klimadatastyrelsen, used under CC BY 4.0',
}

function suggestion(street, postalCode = '2791', city = 'Dragør') {
	const [vejnavn, husnr] = street.split(' ')
	return {
		type: 'adgangsadresse',
		forslagstekst: `${street}, ${postalCode} ${city}`,
		data: { vejnavn, husnr, postnr: postalCode, postnrnavn: city },
	}
}

const NØRREGADE = [
	suggestion('Nørregade 10'),
	suggestion('Nørregade 12', '1165', 'København K'),
]

// The register answers through a promise the test resolves, so it controls when each answer arrives.
function stubRegister() {
	const requests = []
	const fetch = vi.fn((url, { signal }) => {
		const { promise, resolve, reject } = Promise.withResolvers()
		signal?.addEventListener('abort', () =>
			reject(new DOMException('Aborted', 'AbortError')),
		)
		requests.push({
			text: new URL(url).searchParams.get('q'),
			signal,
			answer: (suggestions) =>
				resolve({ ok: true, json: async () => suggestions }),
			refuse: (status) => resolve({ ok: false, status }),
			fail: () => reject(new TypeError('Failed to fetch')),
		})
		return promise
	})
	vi.stubGlobal('fetch', fetch)
	return requests
}

function AddressForm() {
	const [address, setAddress] = useState({
		street: '',
		postalCode: '',
		city: '',
	})
	return (
		<form>
			<AddressSuggestions
				name="street"
				label="Vej og husnummer"
				value={address.street}
				onChange={(event) =>
					setAddress({ ...address, street: event.target.value })
				}
				onPick={setAddress}
			/>
			<label>
				Postnummer
				<input readOnly value={address.postalCode} />
			</label>
			<label>
				By
				<input readOnly value={address.city} />
			</label>
			<button type="button">Næste</button>
		</form>
	)
}

function renderForm(language = 'da') {
	localStorage.setItem('mtogo:language', language)
	render(
		<LanguageProvider>
			<AddressForm />
		</LanguageProvider>,
	)
	return screen.getByLabelText('Vej og husnummer')
}

function type(street, text) {
	fireEvent.change(street, { target: { value: text } })
}

async function wait(ms) {
	await act(() => vi.advanceTimersByTimeAsync(ms))
}

async function answer(request, suggestions) {
	await act(async () => request.answer(suggestions))
}

async function openWith(street, suggestions = NØRREGADE) {
	const requests = stubRegister()
	type(street, 'Nørregade')
	await wait(300)
	await answer(requests.at(-1), suggestions)
	return requests
}

beforeEach(() => {
	vi.useFakeTimers()
	vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', 'pub-key')
})

afterEach(() => {
	vi.useRealTimers()
})

// The text typed, the time after the last keystroke, and whether the register is asked.
const TYPING = [
	['Nø', 300, false],
	['Nør', 300, true],
	['  Nø  ', 300, false],
	['  Nør  ', 300, true],
	['Nør', 299, false],
]

for (const [text, ms, asks] of TYPING) {
	test(`address-suggestions: "${text}" after ${ms} ms ${asks ? 'asks' : 'asks nothing'}`, async () => {
		const requests = stubRegister()
		const street = renderForm()

		type(street, text)
		await wait(ms)

		expect(requests.map((request) => request.text)).toEqual(
			asks ? [text.trim()] : [],
		)
	})
}

test('address-suggestions: only the text the customer stopped at is looked up', async () => {
	const requests = stubRegister()
	const street = renderForm()

	type(street, 'Nør')
	await wait(299)
	type(street, 'Nørr')
	await wait(299)
	type(street, 'Nørre')
	await wait(300)

	expect(requests.map((request) => request.text)).toEqual(['Nørre'])
})

test('address-suggestions: fewer than 3 characters close the list', async () => {
	const street = renderForm()
	const requests = await openWith(street)

	type(street, 'Nø')
	await wait(1000)

	expect(street).toHaveAttribute('aria-expanded', 'false')
	expect(screen.queryByRole('listbox')).toBeNull()
	expect(requests).toHaveLength(1)
})

test('address-suggestions: an outdated answer is never shown', async () => {
	const requests = stubRegister()
	const street = renderForm()

	type(street, 'Nørre')
	await wait(300)
	type(street, 'Vestergade')
	await wait(300)
	await answer(requests[1], [suggestion('Vestergade 3')])
	await answer(requests[0], NØRREGADE)

	expect(requests[0].signal.aborted).toBe(true)
	expect(
		screen.getAllByRole('option').map((option) => option.textContent),
	).toEqual(['Vestergade 3, 2791 Dragør'])
})

test('address-suggestions: the open list shows the register text and the credit', async () => {
	const street = renderForm()

	expect(street).toHaveRole('combobox')
	expect(street).toHaveAttribute('aria-expanded', 'false')
	await openWith(street)

	expect(street).toHaveAttribute('aria-expanded', 'true')
	const list = screen.getByRole('listbox', { name: 'Adresseforslag' })
	expect(street).toHaveAttribute('aria-controls', list.id)
	expect(
		screen.getAllByRole('option').map((option) => option.textContent),
	).toEqual(['Nørregade 10, 2791 Dragør', 'Nørregade 12, 1165 København K'])
	expect(screen.getByText(CREDIT.da)).toBeVisible()
})

test('address-suggestions: the credit is in English for an English customer', async () => {
	const street = renderForm('en')
	await openWith(street)

	expect(screen.getByText(CREDIT.en)).toBeVisible()
})

test('address-suggestions: picking with the mouse fills the address and asks nothing more', async () => {
	const street = renderForm()
	const requests = await openWith(street)

	fireEvent.click(
		screen.getByRole('option', { name: 'Nørregade 12, 1165 København K' }),
	)
	await wait(1000)

	expect(street).toHaveValue('Nørregade 12')
	expect(screen.getByLabelText('Postnummer')).toHaveValue('1165')
	expect(screen.getByLabelText('By')).toHaveValue('København K')
	expect(street).toHaveAttribute('aria-expanded', 'false')
	expect(street).toBeEnabled()
	expect(requests).toHaveLength(1)

	type(street, 'Nørregade 12, 2')
	await wait(300)
	expect(requests).toHaveLength(2)
})

test('address-suggestions: the arrow keys move the active suggestion and Enter picks it', async () => {
	const street = renderForm()
	await openWith(street)

	fireEvent.keyDown(street, { key: 'ArrowDown' })
	const [first, second] = screen.getAllByRole('option')
	expect(street).toHaveAttribute('aria-activedescendant', first.id)
	expect(first).toHaveAttribute('aria-selected', 'true')

	fireEvent.keyDown(street, { key: 'ArrowDown' })
	expect(street).toHaveAttribute('aria-activedescendant', second.id)
	fireEvent.keyDown(street, { key: 'ArrowDown' })
	expect(street).toHaveAttribute('aria-activedescendant', first.id)
	fireEvent.keyDown(street, { key: 'ArrowUp' })
	expect(street).toHaveAttribute('aria-activedescendant', second.id)

	fireEvent.keyDown(street, { key: 'Enter' })

	expect(street).toHaveValue('Nørregade 12')
	expect(screen.getByLabelText('Postnummer')).toHaveValue('1165')
	expect(screen.getByLabelText('By')).toHaveValue('København K')
	expect(street).toHaveAttribute('aria-expanded', 'false')
	expect(street).not.toHaveAttribute('aria-activedescendant')
})

test('address-suggestions: Escape closes the list and keeps the text', async () => {
	const street = renderForm()
	await openWith(street)

	fireEvent.keyDown(street, { key: 'Escape' })

	expect(street).toHaveAttribute('aria-expanded', 'false')
	expect(street).toHaveValue('Nørregade')
	expect(screen.getByLabelText('Postnummer')).toHaveValue('')
})

test('address-suggestions: leaving the field closes the list', async () => {
	const street = renderForm()
	await openWith(street)

	fireEvent.blur(street)

	expect(street).toHaveAttribute('aria-expanded', 'false')
})

// How the register fails: refuses with a status, or can't be reached.
const FAILURES = [
	['refuses with 403', (request) => request.refuse(403)],
	['refuses with 429', (request) => request.refuse(429)],
	['answers 500', (request) => request.refuse(500)],
	["can't be reached", (request) => request.fail()],
]

for (const [description, fail] of FAILURES) {
	test(`address-suggestions: a register that ${description} shows no list and no error`, async () => {
		const requests = stubRegister()
		const street = renderForm()

		type(street, 'Nørregade')
		await wait(300)
		await act(async () => fail(requests[0]))

		expect(street).toHaveAttribute('aria-expanded', 'false')
		expect(screen.queryByRole('listbox')).toBeNull()
		expect(screen.queryByRole('alert')).toBeNull()
		expect(street).not.toHaveAttribute('aria-invalid')
		expect(street).toHaveValue('Nørregade')
	})
}

test('address-suggestions: without a key the street is a plain field that asks nothing', async () => {
	vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', '')
	const requests = stubRegister()
	const street = renderForm()

	type(street, 'Nørregade')
	await wait(1000)

	expect(street).toHaveRole('textbox')
	expect(street).toHaveValue('Nørregade')
	expect(requests).toEqual([])
})
