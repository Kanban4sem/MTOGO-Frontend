import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import DeliveryAgentLayout from '@/app/layouts/DeliveryAgentLayout.jsx'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import AdminDashboardPage from '@/app/pages/AdminDashboardPage.jsx'
import AdminRestaurantViewPage from '@/app/pages/AdminRestaurantViewPage.jsx'
import DeliveryOrdersPage from '@/app/pages/DeliveryOrdersPage.jsx'
import NotFoundPage from '@/app/pages/NotFoundPage.jsx'
import {
	renderRoutes,
	renderWithProviders,
	stubRouteRequests,
} from './support/renderRoutes.jsx'

const ADMIN = {
	path: '/admin',
	element: <AdminLayout />,
	children: [
		{ index: true, element: <AdminDashboardPage /> },
		{
			path: 'restaurants/:restaurantId',
			element: <AdminRestaurantViewPage />,
		},
	],
}

const DELIVERY_AGENT = {
	path: '/dashboard',
	element: <DeliveryAgentLayout />,
	children: [
		{ index: true, element: <DeliveryOrdersPage available /> },
		{ path: 'orders', element: <DeliveryOrdersPage /> },
	],
}

const HOME = {
	path: '/',
	element: (
		<HomeLayout>
			<h1>Forside</h1>
		</HomeLayout>
	),
}

const RESTAURANTS = [
	{ id: 1, name: 'Test Pizza', acceptsOrders: true },
	{ id: 2, name: 'Test Burger', acceptsOrders: false },
]

function dashboardResponse(restaurants = []) {
	return Response.json({ total: {}, restaurants })
}

for (const [id, name, status] of [
	[1, 'Test Pizza', 'JA'],
	[2, 'Test Burger', 'NEJ'],
]) {
	test(`dashboard-navigation: ${name} has ${status} in the last column and links to its details`, async () => {
		stubRouteRequests(
			{ 'GET /v1/admin/dashboard': () => dashboardResponse(RESTAURANTS) },
			'ADMIN',
		)
		renderRoutes([ADMIN], '/admin?days=30')

		const table = await screen.findByRole('table')
		expect(
			within(table).getAllByRole('columnheader').at(-1),
		).toHaveTextContent('Tager imod ordrer')
		const row = within(table).getByRole('row', { name: new RegExp(name) })
		expect(within(row).getAllByRole('cell').at(-1)).toHaveTextContent(
			status,
		)
		const details = within(row).getByRole('link', { name })
		expect(details).toHaveAttribute(
			'href',
			`/admin/restaurants/${id}?days=30`,
		)
		fireEvent.click(details)
		expect(
			await screen.findByRole('heading', { name, level: 1 }),
		).toBeVisible()
		expect(screen.getByText(status)).toBeVisible()
	})
}

test('dashboard-navigation: admin can open Requests and switch its language', async () => {
	stubRouteRequests(
		{
			'GET /v1/admin/dashboard': () => dashboardResponse(),
			'GET /v1/admin/delivery-agent-applications': () =>
				Response.json([]),
		},
		'ADMIN',
	)
	window.history.replaceState(null, '', '/admin')
	const { default: App } = await import('@/app/App.jsx')
	const app = renderWithProviders(<App />)

	try {
		const access = await screen.findByRole('navigation', {
			name: 'Adgangsstyring',
		})
		expect(screen.getByText('Test Bruger')).toBeVisible()
		fireEvent.click(
			within(access).getByRole('link', { name: 'Anmodninger' }),
		)
		expect(
			await screen.findByRole(
				'heading',
				{ name: 'Anmodninger' },
				{ timeout: 5000 },
			),
		).toBeVisible()
		expect(window.location.pathname).toBe('/admin/requests')
		fireEvent.click(screen.getByRole('button', { name: 'Sprog: DK' }))
		fireEvent.click(screen.getByRole('button', { name: 'English' }))
		expect(screen.getByRole('heading', { name: 'Requests' })).toBeVisible()
		expect(
			screen.getByRole('button', { name: 'Language: EN' }),
		).toBeVisible()
	} finally {
		app.unmount()
		window.history.replaceState(null, '', '/')
	}
})

test('dashboard-navigation: agent can open personal orders and see delivered orders', async () => {
	stubRouteRequests(
		{
			'GET /v1/delivery-agent/orders': () =>
				Response.json([
					{
						id: 7,
						restaurantName: 'Test Pizza',
						status: 'DELIVERED',
						assignedToMe: true,
						lines: [],
						total: 0,
					},
				]),
		},
		'DELIVERY_AGENT',
	)
	renderRoutes([DELIVERY_AGENT], '/dashboard')

	const personal = await screen.findByRole('navigation', {
		name: 'Mit område',
	})
	fireEvent.click(within(personal).getByRole('link', { name: 'Ordrer' }))
	expect(
		await screen.findByRole('heading', { name: 'Dine ordrer' }),
	).toBeVisible()
	expect(
		await screen.findByText('Du har ingen aktive leveringer'),
	).toBeVisible()
	expect(screen.getByText(':(')).toBeInTheDocument()
	fireEvent.click(screen.getByRole('button', { name: 'Afsluttede' }))
	expect(await screen.findByText('Leveret')).toBeVisible()
})

for (const [status, message] of [
	[204, 'Du er logget ud.'],
	[500, /Serveren bekræftede ikke/],
]) {
	test(`dashboard-navigation: logout response ${status} ends the session before showing home`, async () => {
		const { promise, resolve } = Promise.withResolvers()
		stubRouteRequests(
			{
				'GET /v1/admin/dashboard': () => dashboardResponse(),
				'POST /v1/users/logout': () => promise,
			},
			'ADMIN',
		)
		renderRoutes(
			[ADMIN, HOME, { path: '/login', element: <h1>Login</h1> }],
			'/admin',
		)

		fireEvent.click(await screen.findByRole('button', { name: 'Log ud' }))
		expect(
			screen.getByRole('button', { name: 'Logger ud…' }),
		).toBeDisabled()
		expect(screen.queryByRole('heading', { name: 'Forside' })).toBeNull()
		resolve(
			status === 204
				? new Response(null, { status })
				: Response.json({ status }, { status }),
		)

		expect(
			await screen.findByRole('heading', { name: 'Forside' }),
		).toBeVisible()
		expect(screen.getByRole('link', { name: 'Log ind' })).toBeVisible()
		expect(await screen.findByText(message)).toBeVisible()
	})
}

for (const [role, destination] of [
	['ADMIN', '/admin'],
	['DELIVERY_AGENT', '/dashboard'],
]) {
	test(`dashboard-navigation: ${role} opens dashboard from the home account menu`, async () => {
		stubRouteRequests({}, role)
		renderRoutes([HOME], '/')

		const navigation = screen.getByRole('navigation', {
			name: 'Hovednavigation',
		})
		const account = await within(navigation).findByRole('button', {
			name: 'Din profil',
		})
		expect(
			within(navigation).queryByRole('link', { name: 'Dashboard' }),
		).toBeNull()
		fireEvent.click(account)
		expect(
			within(navigation).getByRole('link', { name: 'Dashboard' }),
		).toHaveAttribute('href', destination)
	})
}

test('dashboard-navigation: unknown pages show the shared sad face and a home link', () => {
	stubRouteRequests()
	renderRoutes([{ path: '*', element: <NotFoundPage /> }], '/unknown')

	expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
		'Denne side er desværre ikke på menuen!',
	)
	expect(screen.getByText(':(')).toBeInTheDocument()
	expect(screen.getByRole('link')).toHaveAttribute('href', '/')
})

for (const [id, name, status] of [
	[1, 'Test Pizza', 'JA'],
	[2, 'Test Burger', 'NEJ'],
]) {
	test(`dashboard-navigation: the mobile card for ${name} shows figures and links to its details`, async () => {
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {},
		}))
		stubRouteRequests(
			{
				'GET /v1/admin/dashboard': () =>
					dashboardResponse(
						RESTAURANTS.map((restaurant) => ({
							...restaurant,
							openOrders: 42,
						})),
					),
			},
			'ADMIN',
		)
		renderRoutes([ADMIN], '/admin?days=30')

		const card = await screen.findByRole('article', { name })
		expect(screen.queryByRole('table')).toBeNull()
		expect(within(card).getByText('Åbne ordrer')).toBeVisible()
		expect(within(card).getByText('42')).toBeVisible()
		expect(within(card).getByText(status)).toBeVisible()
		const details = within(card).getByRole('link', { name })
		expect(details).toHaveAttribute(
			'href',
			`/admin/restaurants/${id}?days=30`,
		)
		fireEvent.click(details)
		expect(
			await screen.findByRole('heading', { name, level: 1 }),
		).toBeVisible()
	})
}
