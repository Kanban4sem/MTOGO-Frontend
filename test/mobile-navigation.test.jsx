import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import DeliveryAgentLayout from '@/app/layouts/DeliveryAgentLayout.jsx'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import RestaurantLayout from '@/app/layouts/RestaurantLayout.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const NAVIGATION = [
	['public', null, '/', HomeLayout, 'Restauranter', '/restaurants'],
	[
		'admin',
		'ADMIN',
		'/admin',
		AdminLayout,
		'Kommission',
		'/admin/commission-scales',
	],
	[
		'restaurant',
		'RESTAURANT',
		'/restaurant/orders',
		RestaurantLayout,
		'Indstillinger',
		'/restaurant/profile',
	],
	[
		'agent',
		'DELIVERY_AGENT',
		'/dashboard',
		DeliveryAgentLayout,
		'Ordrer',
		'/dashboard/orders',
	],
]

for (const [view, role, path, Layout, link, destination] of NAVIGATION) {
	test(`mobile-navigation: ${view} opens its links and closes after navigation`, async () => {
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {},
		}))
		stubRouteRequests({}, role)
		const start = { path, element: <h1>Start</h1> }
		const target = { path: destination, element: <h1>Destination</h1> }
		const routes = [{ element: <Layout />, children: [start, target] }]
		renderRoutes(routes, path)

		await screen.findByRole('heading', { name: 'Start' })
		const open = screen.getByRole('button', { name: 'Åbn menu' })
		expect(screen.queryByRole('dialog')).toBeNull()
		const menu = document.getElementById(open.getAttribute('aria-controls'))
		menu.showModal = () => {
			menu.open = true
		}
		menu.close = () => {
			menu.open = false
		}
		fireEvent.click(open)
		const dialog = within(screen.getByRole('dialog'))
		if (role) {
			expect(dialog.getAllByRole('navigation')).toHaveLength(1)
			expect(dialog.getAllByRole('separator')).toHaveLength(1)
		}
		expect(dialog.getByRole('link', { name: link })).toHaveAttribute(
			'href',
			destination,
		)
		fireEvent.click(dialog.getByRole('button', { name: 'Luk menu' }))
		expect(screen.queryByRole('dialog')).toBeNull()

		fireEvent.click(open)
		fireEvent.click(
			within(screen.getByRole('dialog')).getByRole('link', {
				name: link,
			}),
		)
		expect(
			await screen.findByRole('heading', { name: 'Destination' }),
		).toBeVisible()
		expect(screen.queryByRole('dialog')).toBeNull()
	})
}

test('mobile-navigation: the public account links expand under the profile button', async () => {
	vi.stubGlobal('matchMedia', () => ({
		matches: true,
		addEventListener() {},
		removeEventListener() {},
	}))
	stubRouteRequests({}, 'ADMIN')
	renderRoutes(
		[
			{
				path: '/',
				element: (
					<HomeLayout>
						<h1>Start</h1>
					</HomeLayout>
				),
			},
		],
		'/',
	)

	const open = screen.getByRole('button', { name: 'Åbn menu' })
	const menu = document.getElementById(open.getAttribute('aria-controls'))
	menu.showModal = () => {
		menu.open = true
	}
	fireEvent.click(open)

	const dialog = within(screen.getByRole('dialog'))
	const profile = await dialog.findByRole('button', { name: 'Din profil' })
	expect(dialog.queryByRole('link', { name: 'Dashboard' })).toBeNull()
	fireEvent.click(profile)
	expect(dialog.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
		'href',
		'/admin',
	)
})
