import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import AdminRestaurantViewPage from '@/app/pages/AdminRestaurantViewPage.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

function openRestaurant({
	activation = 'ACTIVE',
	role = 'ADMIN',
	status = 201,
	managers = [],
} = {}) {
	const requests = []
	stubRouteRequests(
		{
			'GET /v1/admin/dashboard': () =>
				Response.json({
					restaurants: [
						{
							id: 8,
							name: 'Test Pizza',
							acceptsOrders: activation === 'ACTIVE',
							activation,
							managers,
						},
					],
				}),
			'POST /v1/admin/restaurants/8/deactivations': ({ body }) => {
				const request = JSON.parse(body)
				requests.push(request)
				return Response.json(
					status === 201
						? {
								id: 1,
								restaurantId: 8,
								adminId: 3,
								deactivatedAt: '2026-12-04T12:00:00Z',
								reasons: request.reasons,
							}
						: { status, errorId: 'DEACTIVATION' },
					{ status },
				)
			},
		},
		role,
	)
	renderRoutes(
		[
			{
				path: '/admin',
				element: <AdminLayout />,
				children: [
					{
						path: 'restaurants/:restaurantId',
						element: <AdminRestaurantViewPage />,
					},
				],
			},
		],
		'/admin/restaurants/8',
	)
	return requests
}

test.each(['ACTIVE', 'DEACTIVATED_BY_RESTAURANT'])(
	'admin-restaurant-deactivation: submits ordered non-blank reasons from %s',
	async (activation) => {
		const requests = openRestaurant({ activation })
		fireEvent.click(
			await screen.findByRole('button', { name: 'Deaktivér restaurant' }),
		)
		const form = screen.getByRole('form', { name: 'Deaktivér restaurant' })
		const submit = within(form).getByRole('button', {
			name: 'Deaktivér restaurant',
		})
		fireEvent.change(
			within(form).getByRole('textbox', { name: 'Begrundelse 1' }),
			{ target: { value: '   ' } },
		)
		expect(submit).toBeDisabled()
		fireEvent.change(
			within(form).getByRole('textbox', { name: 'Begrundelse 1' }),
			{ target: { value: '  Første begrundelse  ' } },
		)
		fireEvent.click(
			within(form).getByRole('button', { name: 'Tilføj begrundelse' }),
		)
		expect(submit).toBeDisabled()
		const second = within(form).getByRole('textbox', {
			name: 'Begrundelse 2',
		})
		expect(second).toHaveAttribute('maxlength', '1000')
		fireEvent.change(second, { target: { value: 'Anden begrundelse' } })
		fireEvent.click(submit)
		expect(await screen.findByText(/Admin #3/)).toBeVisible()
		expect(screen.getByText('Første begrundelse')).toBeVisible()
		expect(requests).toEqual([
			{ reasons: ['Første begrundelse', 'Anden begrundelse'] },
		])
		expect(screen.getByText('Deaktiveret af MTOGO')).toBeVisible()
		expect(
			screen.queryByRole('button', { name: 'Deaktivér restaurant' }),
		).toBeNull()
	},
)

test.each([
	[
		'read-only admin deactivation',
		{ activation: 'DEACTIVATED_BY_ADMIN' },
		'Deaktiveret af MTOGO',
	],
	[
		'manager cannot deactivate as admin',
		{ role: 'RESTAURANT' },
		'Du har ikke adgang til denne side',
	],
])('admin-restaurant-deactivation: %s', async (_case, options, text) => {
	const requests = openRestaurant(options)
	expect(await screen.findByText(text)).toBeVisible()
	expect(
		screen.queryByRole('button', { name: 'Deaktivér restaurant' }),
	).toBeNull()
	expect(requests).toEqual([])
})

test.each([
	[409, 'En admin har allerede deaktiveret restauranten.', false],
	[500, /Fejlreference: DEACTIVATION/, true],
])(
	'admin-restaurant-deactivation: handles a %i response',
	async (status, feedback, canRetry) => {
		openRestaurant({ status })
		fireEvent.click(
			await screen.findByRole('button', { name: 'Deaktivér restaurant' }),
		)
		const reason = screen.getByRole('textbox', { name: 'Begrundelse 1' })
		fireEvent.change(reason, { target: { value: 'Brud på reglerne' } })
		fireEvent.click(
			screen.getByRole('button', { name: 'Deaktivér restaurant' }),
		)
		expect(await screen.findByText(feedback)).toBeVisible()
		if (canRetry) {
			expect(reason).toHaveValue('Brud på reglerne')
			expect(
				screen.getByRole('button', { name: 'Deaktivér restaurant' }),
			).toBeEnabled()
		} else {
			expect(
				screen.queryByRole('button', { name: 'Deaktivér restaurant' }),
			).toBeNull()
		}
	},
)

test('admin-restaurant-deactivation: allows ten reasons and cancelling sends nothing', async () => {
	const requests = openRestaurant()
	fireEvent.click(
		await screen.findByRole('button', { name: 'Deaktivér restaurant' }),
	)
	const add = screen.getByRole('button', { name: 'Tilføj begrundelse' })
	for (let index = 1; index < 10; index++) fireEvent.click(add)
	expect(screen.getAllByRole('textbox')).toHaveLength(10)
	expect(add).not.toBeInTheDocument()
	fireEvent.click(screen.getByRole('button', { name: 'Fjern begrundelse 9' }))
	expect(screen.getAllByRole('textbox')).toHaveLength(9)
	expect(
		screen.getByRole('button', { name: 'Tilføj begrundelse' }),
	).toBeEnabled()
	fireEvent.click(screen.getByRole('button', { name: 'Annullér' }))
	expect(
		screen.queryByRole('form', { name: 'Deaktivér restaurant' }),
	).toBeNull()
	expect(requests).toEqual([])
})

test('admin-restaurant-deactivation: manager contact details include an unknown phone state', async () => {
	openRestaurant({
		managers: [
			{
				userId: 11,
				email: 'manager@example.com',
				phoneNumber: '+4512345678',
			},
			{ userId: 12, email: 'other@example.com', phoneNumber: null },
		],
	})
	expect(
		await screen.findByRole('link', { name: 'manager@example.com' }),
	).toHaveAttribute('href', 'mailto:manager@example.com')
	expect(screen.getByRole('link', { name: '+4512345678' })).toHaveAttribute(
		'href',
		'tel:+4512345678',
	)
	expect(screen.getByText('Telefonnummer mangler')).toBeVisible()
})
