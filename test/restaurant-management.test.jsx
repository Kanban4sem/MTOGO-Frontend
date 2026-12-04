import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import RestaurantLayout from '@/app/layouts/RestaurantLayout.jsx'
import RestaurantProfilePage from '@/app/pages/RestaurantProfilePage.jsx'
import {
	renderRoutes,
	renderWithProviders,
	stubRouteRequests,
} from './support/renderRoutes.jsx'

test('restaurant-management: the old orders address opens the dashboard with its query', async () => {
	stubRouteRequests(
		{ 'GET /v1/restaurant/orders': () => Response.json([]) },
		'RESTAURANT',
	)
	window.history.replaceState(null, '', '/restaurant/orders?source=bookmark')
	const { default: App } = await import('@/app/App.jsx')
	const app = renderWithProviders(<App />)

	try {
		expect(
			await screen.findByRole(
				'heading',
				{ name: 'Restauranten har ingen ordrer endnu' },
				{ timeout: 5000 },
			),
		).toBeVisible()
		expect(window.location.pathname).toBe('/restaurant/dashboard')
		expect(window.location.search).toBe('?source=bookmark')
		expect(screen.getByRole('link', { name: 'Ordrer' })).toHaveAttribute(
			'aria-current',
			'page',
		)
		expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull()
		expect(screen.getByRole('link', { name: 'Menu' })).toHaveAttribute(
			'href',
			'/restaurant/menu',
		)
		expect(
			screen.getByRole('link', { name: 'Indstillinger' }),
		).toBeVisible()
	} finally {
		app.unmount()
		window.history.replaceState(null, '', '/')
	}
})

const profile = {
	id: 8,
	name: 'Test Pizza',
	acceptsOrders: true,
	activation: 'ACTIVE',
}

function renderProfile(
	activation = 'ACTIVE',
	role = 'RESTAURANT',
	deactivationReasons = [],
	adminDeactivatesBeforeSave = false,
) {
	const current = { ...profile, activation, deactivationReasons }
	const requests = []
	stubRouteRequests(
		{
			'GET /v1/restaurant/profile': () => Response.json(current),
			'PUT /v1/restaurant/profile': (options) => {
				const body = JSON.parse(options.body)
				requests.push(['profile', body])
				Object.assign(current, body)
				return Response.json(current)
			},
			'PUT /v1/restaurant/order-acceptance': (options) => {
				const body = JSON.parse(options.body)
				requests.push(['acceptance', body])
				Object.assign(current, body)
				return Response.json(current)
			},
			'PUT /v1/restaurant/activation': (options) => {
				const body = JSON.parse(options.body)
				requests.push(['activation', body])
				if (adminDeactivatesBeforeSave && body.active) {
					current.activation = 'DEACTIVATED_BY_ADMIN'
					current.deactivationReasons = ['Ny deaktivering fra MTOGO']
					return Response.json({ status: 409 }, { status: 409 })
				}
				current.activation = body.active
					? 'ACTIVE'
					: 'DEACTIVATED_BY_RESTAURANT'
				return Response.json(current)
			},
		},
		role,
	)
	const route = {
		path: '/restaurant',
		element: <RestaurantLayout />,
		children: [{ path: 'profile', element: <RestaurantProfilePage /> }],
	}
	renderRoutes([route], '/restaurant/profile')
	return requests
}

test('restaurant-management: manager updates own name and order acceptance', async () => {
	const requests = renderProfile()
	const name = await screen.findByRole('textbox', {
		name: 'Restaurantens navn',
	})
	fireEvent.change(name, { target: { value: 'Ny Pizza' } })
	fireEvent.click(screen.getByRole('button', { name: 'Gem navn' }))
	expect(await screen.findByText('Restaurantens navn er gemt.')).toBeVisible()
	expect(requests).toContainEqual(['profile', { name: 'Ny Pizza' }])

	fireEvent.click(
		screen.getByRole('checkbox', { name: 'Vi tager imod ordrer' }),
	)
	expect(
		await screen.findByText('Indstillingen for ordrer er gemt.'),
	).toBeVisible()
	expect(requests).toContainEqual(['acceptance', { acceptsOrders: false }])
})

test('restaurant-management: manager must confirm deactivation and can reactivate', async () => {
	const requests = renderProfile()
	fireEvent.click(
		await screen.findByRole('button', { name: 'Deaktivér restaurant' }),
	)
	expect(await screen.findByRole('dialog')).toBeVisible()
	expect(requests).not.toContainEqual(['activation', { active: false }])
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', {
			name: 'Deaktivér restaurant',
		}),
	)
	expect(
		await screen.findByText('Restauranten er deaktiveret.'),
	).toBeVisible()
	expect(requests).toContainEqual(['activation', { active: false }])
	fireEvent.click(
		screen.getByRole('button', { name: 'Genaktivér restaurant' }),
	)
	expect(
		await screen.findByText('Restauranten er genaktiveret.'),
	).toBeVisible()
	expect(requests).toContainEqual(['activation', { active: true }])
})

test('restaurant-management: admin-deactivated restaurant cannot be reactivated by manager', async () => {
	renderProfile('DEACTIVATED_BY_ADMIN', 'RESTAURANT', [
		'Fødevaresikkerhed',
		'Gentagne brud på reglerne',
	])
	expect(
		await screen.findByText(/MTOGO har deaktiveret restauranten/),
	).toBeVisible()
	expect(
		screen.queryByRole('button', { name: 'Genaktivér restaurant' }),
	).toBeNull()
	expect(screen.getByRole('checkbox')).toBeEnabled()
	expect(screen.getByText('Fødevaresikkerhed')).toBeVisible()
	expect(screen.getByText('Gentagne brud på reglerne')).toBeVisible()
	expect(
		within(
			screen.getByRole('navigation', { name: 'Administration' }),
		).getByRole('link', { name: 'Support' }),
	).toHaveAttribute('href', '/support')
})

test('restaurant-management: non-restaurant roles cannot open management pages', async () => {
	renderProfile('ACTIVE', 'CUSTOMER')
	expect(
		await screen.findByText('Du har ikke adgang til denne side'),
	).toBeVisible()
	expect(
		screen.queryByRole('textbox', { name: 'Restaurantens navn' }),
	).toBeNull()
})

test('restaurant-management: a refused reactivation reloads the reasons for the admin deactivation', async () => {
	renderProfile('DEACTIVATED_BY_RESTAURANT', 'RESTAURANT', [], true)
	fireEvent.click(
		await screen.findByRole('button', { name: 'Genaktivér restaurant' }),
	)
	expect(await screen.findByText('Ny deaktivering fra MTOGO')).toBeVisible()
	expect(screen.getByRole('alert')).toBeVisible()
	expect(
		screen.queryByRole('button', { name: 'Genaktivér restaurant' }),
	).toBeNull()
})
