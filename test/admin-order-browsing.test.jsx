import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import AdminOrdersPage from '@/app/pages/AdminOrdersPage.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const ORDER = {
	id: 42,
	restaurantId: 7,
	restaurantName: 'Test Pizza',
	status: 'READY',
	placedAt: '2026-12-03T17:00:00Z',
	total: 125,
}

function openOrders(path, respondWithOrders, respondWithRestaurants) {
	stubRouteRequests(
		{
			'GET /v1/admin/dashboard':
				respondWithRestaurants ??
				(() =>
					Response.json({
						restaurants: [
							{ id: 7, name: 'Test Pizza', acceptsOrders: false },
						],
					})),
			'GET /v1/admin/orders': respondWithOrders,
		},
		'ADMIN',
	)
	const fetch = vi.spyOn(globalThis, 'fetch')
	renderRoutes(
		[{ path: '/admin/orders', element: <AdminOrdersPage /> }],
		path,
	)
	return () =>
		fetch.mock.calls
			.map(([url]) => new URL(url, window.location.origin))
			.filter(({ pathname }) => pathname === '/v1/admin/orders')
			.map(({ search }) =>
				Object.fromEntries(new URLSearchParams(search)),
			)
}

function orderPage(items, page = 1, totalPages = 1) {
	return Response.json({ items, page, totalPages })
}

const FILTER_CASES = [
	['all orders', '', { page: '1' }, '', ''],
	[
		'restaurant only',
		'?restaurantId=7',
		{ page: '1', restaurantId: '7' },
		'7',
		'',
	],
	[
		'status only',
		'?status=READY',
		{ page: '1', status: 'READY' },
		'',
		'READY',
	],
	[
		'both filters',
		'?restaurantId=7&status=READY',
		{ page: '1', restaurantId: '7', status: 'READY' },
		'7',
		'READY',
	],
	[
		'invalid address',
		'?restaurantId=0&status=UNKNOWN&page=2147483648',
		{ page: '1' },
		'',
		'',
	],
	[
		'out-of-range restaurant',
		'?restaurantId=9223372036854775808',
		{ page: '1' },
		'',
		'',
	],
]

for (const [
	description,
	search,
	params,
	restaurantId,
	status,
] of FILTER_CASES) {
	test(`admin-order-browsing: loads ${description}`, async () => {
		const requests = openOrders(`/admin/orders${search}`, () =>
			orderPage([ORDER, { ...ORDER, id: 41 }]),
		)
		const list = await screen.findByRole('list', { name: 'Ordrer' })
		const rows = within(list).getAllByRole('listitem')
		expect(rows[0]).toHaveTextContent('#42')
		expect(rows[0]).toHaveTextContent('Test Pizza')
		expect(rows[0]).toHaveTextContent('Klar til afhentning')
		expect(rows[0]).toHaveTextContent('125,00')
		expect(rows[1]).toHaveTextContent('#41')
		expect(
			screen.getByLabelText('Restaurant', { exact: true }),
		).toHaveValue(restaurantId)
		expect(screen.getByLabelText('Status', { exact: true })).toHaveValue(
			status,
		)
		expect(requests()).toEqual([params])
	})
}

test('admin-order-browsing: changing a filter resets the page and keeps the other filter', async () => {
	const respond = vi
		.fn()
		.mockImplementationOnce(() => orderPage([ORDER], 1, 2))
		.mockImplementationOnce(() => orderPage([{ ...ORDER, id: 41 }], 2, 2))
		.mockImplementationOnce(() => orderPage([], 1, 0))
		.mockImplementationOnce(() => orderPage([ORDER]))
	const requests = openOrders('/admin/orders?restaurantId=7', respond)
	expect(await screen.findByText('#42')).toBeVisible()
	expect(screen.getByRole('button', { name: 'Forrige' })).toBeDisabled()
	fireEvent.click(screen.getByRole('button', { name: 'Næste' }))
	expect(await screen.findByText('#41')).toBeVisible()
	expect(screen.getByRole('button', { name: 'Næste' })).toBeDisabled()
	fireEvent.change(screen.getByLabelText('Status'), {
		target: { value: 'READY' },
	})
	expect(
		await screen.findByText('Ingen ordrer matcher filtrene.'),
	).toBeVisible()
	fireEvent.change(screen.getByLabelText('Restaurant'), {
		target: { value: '' },
	})
	expect(await screen.findByText('#42')).toBeVisible()
	expect(requests()).toEqual([
		{ page: '1', restaurantId: '7' },
		{ page: '2', restaurantId: '7' },
		{ page: '1', restaurantId: '7', status: 'READY' },
		{ page: '1', status: 'READY' },
	])
})

test('admin-order-browsing: a page past the end falls back to the last page', async () => {
	const respond = vi
		.fn()
		.mockImplementationOnce(() => orderPage([], 8, 2))
		.mockImplementationOnce(() => orderPage([ORDER], 2, 2))
	const requests = openOrders('/admin/orders?page=8', respond)
	expect(await screen.findByText('#42')).toBeVisible()
	expect(screen.getByText('Side 2 af 2')).toBeVisible()
	expect(requests()).toEqual([{ page: '8' }, { page: '2' }])
})

test('admin-order-browsing: a server error shows its reference and can be retried', async () => {
	const respond = vi
		.fn()
		.mockImplementationOnce(() =>
			Response.json({ errorId: 'test-42' }, { status: 500 }),
		)
		.mockImplementationOnce(() => orderPage([], 1, 0))
	const requests = openOrders('/admin/orders', respond)
	expect(await screen.findByText(/Fejlreference.*test-42/)).toBeVisible()
	fireEvent.click(screen.getByRole('button', { name: 'Prøv igen' }))
	expect(await screen.findByText('Der er ingen ordrer endnu.')).toBeVisible()
	expect(requests()).toEqual([{ page: '1' }, { page: '1' }])
})

test('admin-order-browsing: a restaurant already in the address works while restaurant names are unavailable', async () => {
	const requests = openOrders(
		'/admin/orders?restaurantId=7',
		() => orderPage([ORDER]),
		() => Response.json({}, { status: 503 }),
	)
	expect(await screen.findByText('#42')).toBeVisible()
	expect(
		await screen.findByText(/Restaurantfilteret kunne ikke indlæses/),
	).toBeVisible()
	expect(screen.getByLabelText('Restaurant')).toHaveDisplayValue(
		'Restaurant #7',
	)
	expect(requests()).toEqual([{ page: '1', restaurantId: '7' }])
})
