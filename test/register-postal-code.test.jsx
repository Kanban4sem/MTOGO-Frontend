import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import RegisterPage from '@/app/pages/RegisterPage.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const INVALID_POSTAL_CODE = 'Postnummeret skal være præcis 4 cifre.'
const INCOMPLETE =
	'Udfyld både postnummer og by, eller lad dem begge være tomme.'

function type(label, value) {
	fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

async function register(postalCode, city, language = 'da') {
	localStorage.setItem('mtogo:language', language)
	const sent = []
	stubRouteRequests({
		'POST /v1/users': (options) => {
			sent.push(JSON.parse(options.body))
			return Response.json({ id: 1 }, { status: 201 })
		},
	})
	renderRoutes(
		[
			{ path: '/register', element: <RegisterPage /> },
			{ path: '/login', element: <h1>Log ind</h1> },
		],
		'/register',
	)
	const first = language === 'da'
	await screen.findByLabelText(first ? 'Fornavn' : 'First name')
	type(first ? 'Fornavn' : 'First name', 'Test')
	type(first ? 'Efternavn' : 'Last name', 'Bruger')
	type('Email', 'test@mtogo.dk')
	type('Password', 'hemmeligt')
	type(first ? 'Gentag password' : 'Repeat password', 'hemmeligt')
	fireEvent.click(
		screen.getByRole('button', { name: first ? 'Gå videre' : 'Continue' }),
	)
	type(first ? 'Postnummer' : 'Postal code', postalCode)
	type(first ? 'By' : 'City', city)
	return sent
}

function submit() {
	fireEvent.click(screen.getByRole('button', { name: 'Opret konto' }))
}

// The postal area typed, and the postal area sent, or the message the customer gets instead.
const REGISTER_POSTAL_CODE = [
	['123', 'Dragør', INVALID_POSTAL_CODE],
	[
		'1234',
		'Dragør',
		{ postalCode: '1234', city: 'Dragør', country: 'Denmark' },
	],
	['12345', 'Dragør', INVALID_POSTAL_CODE],
	['12a4', 'Dragør', INVALID_POSTAL_CODE],
	[
		' 2791 ',
		'Dragør',
		{ postalCode: '2791', city: 'Dragør', country: 'Denmark' },
	],
	['', '', { postalCode: '', city: '' }],
	['2791', '', INCOMPLETE],
	['', 'Dragør', INCOMPLETE],
]

for (const [postalCode, city, expected] of REGISTER_POSTAL_CODE) {
	const outcome =
		typeof expected === 'string'
			? `"${expected}"`
			: JSON.stringify(expected)
	test(`register-postal-code: "${postalCode}" and "${city}" gives ${outcome}`, async () => {
		const sent = await register(postalCode, city)

		submit()

		if (typeof expected === 'string') {
			expect(await screen.findAllByText(expected)).not.toHaveLength(0)
			expect(sent).toEqual([])
		} else {
			expect(
				await screen.findByRole('heading', { name: 'Log ind' }),
			).toBeVisible()
			const [{ postalCode, city, country }] = sent
			expect({ postalCode, city, country }).toEqual({
				country: undefined,
				...expected,
			})
		}
	})
}

test('register-postal-code: a postal code that is not four digits is flagged at its field', async () => {
	await register('123', 'Dragør')

	submit()

	const postalCode = await screen.findByLabelText('Postnummer', {
		selector: '[aria-invalid="true"]',
	})
	expect(postalCode).toHaveAccessibleDescription(INVALID_POSTAL_CODE)
	expect(postalCode).toHaveValue('123')
})

// The customer's language and the country they see.
const COUNTRY = [
	['da', 'Land', 'Danmark'],
	['en', 'Country', 'Denmark'],
]

for (const [language, label, country] of COUNTRY) {
	test(`register-postal-code: the country is ${country} and read-only in ${language}`, async () => {
		await register('', '', language)

		const field = screen.getByLabelText(label)
		expect(field).toHaveValue(country)
		expect(field).toBeDisabled()
	})
}
