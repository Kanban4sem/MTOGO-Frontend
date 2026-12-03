import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import CheckoutPage from '@/app/pages/CheckoutPage.jsx'
import CustomerSettingsPage from '@/app/pages/CustomerSettingsPage.jsx'
import RegisterPage from '@/app/pages/RegisterPage.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const BASKET = {
	restaurant: { id: 1, name: 'Test Pizza' },
	lines: [{ menuItemId: 3, name: 'Margherita', price: 89, quantity: 1 }],
}

function refusal(field) {
	return () =>
		Response.json(
			{
				status: 400,
				detail: 'The address register refused the address.',
				errors: [{ field, message: 'refused' }],
			},
			{
				status: 400,
				headers: { 'Content-Type': 'application/problem+json' },
			},
		)
}

function type(label, value) {
	fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

// The notification with this text, apart from the same text at a field.
function notification(text) {
	return screen
		.getAllByText(text)
		.map((label) => label.parentElement)
		.find((element) => element.hasAttribute('data-color'))
}

async function fillAddress() {
	type('Vej og husnummer', 'Nørregade 10')
	type('Postnummer', '2791')
	type('By', 'Dragør')
}

// Each view with what the customer fills in and sends, and the values that must be kept.
const VIEWS = {
	checkout: {
		request: 'POST /v1/orders',
		async open(answer) {
			localStorage.setItem('mtogo:basket', JSON.stringify(BASKET))
			stubRouteRequests(
				{
					'GET /v1/users/me/delivery-addresses': () =>
						Response.json([]),
					[this.request]: answer,
				},
				'CUSTOMER',
			)
			renderRoutes(
				[{ path: '/checkout', element: <CheckoutPage /> }],
				'/checkout',
			)
			await screen.findByLabelText('Vej og husnummer')
			await fillAddress()
			fireEvent.click(screen.getByRole('button', { name: /Betal/ }))
		},
		kept: {
			'Vej og husnummer': 'Nørregade 10',
			Postnummer: '2791',
			By: 'Dragør',
		},
		notice: (message) => `${message} Din kurv er gemt.`,
	},
	settings: {
		request: 'POST /v1/users/me/delivery-addresses',
		async open(answer) {
			stubRouteRequests(
				{
					'GET /v1/users/me/delivery-addresses': () =>
						Response.json([]),
					[this.request]: answer,
				},
				'CUSTOMER',
			)
			renderRoutes(
				[{ path: '/settings', element: <CustomerSettingsPage /> }],
				'/settings',
			)
			fireEvent.click(
				await screen.findByRole('button', { name: 'Tilføj adresse' }),
			)
			await fillAddress()
			fireEvent.click(screen.getByRole('button', { name: 'Opdatér' }))
		},
		kept: {
			'Vej og husnummer': 'Nørregade 10',
			Postnummer: '2791',
			By: 'Dragør',
		},
		notice: (message) => `Ny adresse. ${message}`,
	},
	registration: {
		request: 'POST /v1/users',
		async open(answer) {
			stubRouteRequests({ [this.request]: answer })
			renderRoutes(
				[{ path: '/register', element: <RegisterPage /> }],
				'/register',
			)
			await screen.findByLabelText('Fornavn')
			type('Fornavn', 'Test')
			type('Efternavn', 'Bruger')
			type('Email', 'test@mtogo.dk')
			type('Password', 'hemmeligt')
			type('Gentag password', 'hemmeligt')
			fireEvent.click(screen.getByRole('button', { name: 'Gå videre' }))
			type('Postnummer', '0000')
			type('By', 'Ingenby')
			fireEvent.click(screen.getByRole('button', { name: 'Opret konto' }))
		},
		kept: { Postnummer: '0000', By: 'Ingenby' },
		notice: (message) => message,
	},
}

// The view, the field the backend names, and the field and message the customer sees.
const ADDRESS_REFUSAL = [
	[
		'checkout',
		'deliveryAddress.street',
		'Vej og husnummer',
		'Vi kan ikke finde adressen. Kontrollér vej og husnummer.',
	],
	[
		'checkout',
		'deliveryAddress.postalCode',
		'Postnummer',
		'Postnummeret passer ikke til adressen.',
	],
	[
		'settings',
		'street',
		'Vej og husnummer',
		'Vi kan ikke finde adressen. Kontrollér vej og husnummer.',
	],
	[
		'settings',
		'postalCode',
		'Postnummer',
		'Postnummeret passer ikke til adressen.',
	],
	['registration', 'postalCode', 'Postnummer', 'Postnummeret findes ikke.'],
	['registration', 'country', 'Land', 'Kun adresser i Danmark.'],
]

for (const [view, field, label, message] of ADDRESS_REFUSAL) {
	test(`address-refusal: ${view} shows a refused ${field} at ${label}`, async () => {
		const { open, kept, notice } = VIEWS[view]

		await open.call(VIEWS[view], refusal(field))

		const refused = await screen.findByLabelText(label, {
			selector: '[aria-invalid="true"]',
		})
		expect(refused).toHaveAccessibleDescription(message)
		expect(notification(notice(message))).toHaveAttribute(
			'data-color',
			'warning',
		)
		for (const [keptLabel, value] of Object.entries(kept)) {
			expect(screen.getByLabelText(keptLabel)).toHaveValue(value)
		}
		if (view === 'checkout') {
			expect(localStorage.getItem('mtogo:basket')).not.toBeNull()
		}
	})
}

test('address-refusal: a refusal naming no address field shows the general message', async () => {
	await VIEWS.checkout.open.call(VIEWS.checkout, refusal('lines[0].quantity'))

	expect(await screen.findByText(/Oplysningerne blev afvist/)).toBeVisible()
	expect(screen.getByLabelText('Vej og husnummer')).not.toHaveAttribute(
		'aria-invalid',
	)
})

test("address-refusal: settings shows the backend's city after saving", async () => {
	await VIEWS.settings.open.call(VIEWS.settings, (options) =>
		Response.json({
			id: 5,
			...JSON.parse(options.body),
			city: 'Dragør Kommune',
			isDefault: false,
		}),
	)

	expect(
		await screen.findByText('Dine indstillinger er opdateret.'),
	).toBeVisible()
	expect(screen.getByLabelText('By')).toHaveAttribute(
		'placeholder',
		'Dragør Kommune',
	)
	expect(screen.getByLabelText('By')).toHaveValue('')
})
