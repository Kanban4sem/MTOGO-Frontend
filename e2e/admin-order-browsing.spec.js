import { expect, test } from './support/apiStub.js'

const ORDER = {
	id: 42,
	restaurantId: 7,
	restaurantName: 'Test Pizza',
	status: 'READY',
	placedAt: '2026-12-03T17:00:00Z',
	total: 125,
}

const ENTRY_POINTS = [
	['admin menu', '/admin', 'Ordrer', '/admin/orders'],
	[
		'restaurant view',
		'/admin/restaurants/7?days=30',
		'Se restaurantens ordrer',
		'/admin/orders?restaurantId=7',
	],
	[
		'open status',
		'/admin/restaurants/7?days=30',
		'Klar til afhentning',
		'/admin/orders?restaurantId=7&status=READY',
	],
]

async function stubRestaurants(page) {
	await page.route('**/v1/admin/dashboard?*', (route) =>
		route.fulfill({
			json: {
				total: {},
				restaurants: [
					{ id: 7, name: 'Test Pizza', acceptsOrders: false },
				],
			},
		}),
	)
}

for (const [entry, start, link, destination] of ENTRY_POINTS) {
	test(`admin-order-browsing: open the list from the ${entry}`, async ({
		page,
		apiStub,
	}) => {
		await apiStub.signInAs('ADMIN')
		await stubRestaurants(page)
		await page.route('**/v1/admin/orders?*', (route) =>
			route.fulfill({
				json: { items: [ORDER], page: 1, totalPages: 1 },
			}),
		)
		await page.goto(start)
		await page.getByRole('link', { name: link, exact: true }).click()
		await expect(page).toHaveURL(destination)
		await expect(page.getByText('#42', { exact: true })).toBeVisible()
	})
}

test('admin-order-browsing: orders use the dashboard column on wide and narrow screens', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('ADMIN')
	await stubRestaurants(page)
	await page.route('**/v1/admin/orders?*', (route) =>
		route.fulfill({
			json: {
				items: [
					{
						...ORDER,
						restaurantName:
							'Restaurant med et meget langt navn til mobilvisningen',
					},
				],
				page: 1,
				totalPages: 1,
			},
		}),
	)
	await page.setViewportSize({ width: 1440, height: 900 })
	await page.goto('/admin')
	const dashboard = page.getByRole('region', {
		name: 'Dashboard',
		exact: true,
	})
	await expect(dashboard).toBeVisible()
	const column = await dashboard.boundingBox()
	await page.getByRole('link', { name: 'Ordrer', exact: true }).click()
	const orders = page.getByRole('region', { name: 'Ordrer', exact: true })
	await expect(orders.getByText('#42')).toBeVisible()
	expect(await orders.boundingBox()).toMatchObject({
		x: column.x,
		width: column.width,
	})

	await page.setViewportSize({ width: 375, height: 812 })
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBe(375)
})
