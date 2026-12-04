import { test as base, expect } from '@playwright/test'
import { ACCESS_TOKEN_KEY } from '@/shared/utils/authSession.js'
import { userWithRole } from '../../test/support/users.js'

export const ORDER_ID = 7

// A placed order with no lines, enough for the order confirmation to show.
const PLACED_ORDER = {
	id: ORDER_ID,
	lines: [],
	total: 0,
	deliveryAddress: {
		street: 'Testvej 1',
		postalCode: '1000',
		city: 'København',
		country: 'DK',
	},
}

// What each guarded area asks for on load, answered with empty data, and what every page asks for.
const EMPTY_RESPONSES = {
	'GET /v1/support-conversations': { items: [], page: 1, totalPages: 0 },
	'GET /v1/features': {},
	'GET /v1/maintenance': [],
	'GET /v1/restaurants': [],
	'GET /v1/admin/dashboard': { total: {}, restaurants: [] },
	'GET /v1/admin/orders': { items: [], page: 1, totalPages: 0 },
	'GET /v1/admin/delivery-agent-applications': [],
	'GET /v1/delivery-agent/orders': [],
	'GET /v1/restaurant/orders': [],
	'GET /v1/restaurant-management/restaurants/1/menus': [],
	'GET /v1/restaurant/profile': {
		id: 1,
		name: 'Test Pizza',
		acceptsOrders: true,
		activation: 'ACTIVE',
	},
	'GET /v1/customer/orders': [],
	'GET /v1/customer/orders/notifications': [],
	'GET /v1/customer/delivery-agent-applications/notifications': [],
	'GET /v1/customer/delivery-agent-applications/latest': null,
	'GET /v1/users/me/delivery-addresses': [],
	[`GET /v1/customer/orders/${ORDER_ID}`]: PLACED_ORDER,
}

// Stubs the whole API in the browser. An unknown /v1 request fails the test with its method and
// path, so every answer the tests depend on is listed here. The Playwright build has no address register key,
// so any request to the address register also fails the test.
export const test = base.extend({
	apiStub: async ({ page }, use) => {
		let signedInRole = null
		const refusals = {}
		const unknownRequests = []

		await page.route('**/v1/**', (route) => {
			const request = route.request()
			const { pathname } = new URL(request.url())
			const key = `${request.method()} ${pathname}`

			if (Object.hasOwn(refusals, key)) {
				const status = refusals[key]
				return route.fulfill({ status, json: { status } })
			}
			if (key === 'GET /v1/users/me' && signedInRole) {
				return route.fulfill({ json: userWithRole(signedInRole) })
			}
			if (key === 'POST /v1/users/login' && signedInRole) {
				return route.fulfill({
					json: {
						accessToken: 'token',
						user: userWithRole(signedInRole),
					},
				})
			}
			if (Object.hasOwn(EMPTY_RESPONSES, key)) {
				return route.fulfill({ json: EMPTY_RESPONSES[key] })
			}
			unknownRequests.push(key)
			return route.abort()
		})
		await page.route('https://api.danskadresseapi.dk/**', (route) => {
			const request = route.request()
			unknownRequests.push(`${request.method()} ${request.url()}`)
			return route.abort()
		})

		await use({
			// The user arrives with a saved session for this role.
			async signInAs(role) {
				signedInRole = role
				await page.addInitScript(
					([key]) => localStorage.setItem(key, 'token'),
					[ACCESS_TOKEN_KEY],
				)
			},
			// The user arrives logged out, and logging in gives this role.
			acceptLoginAs(role) {
				signedInRole = role
			},
			// The API answers this request, such as 'GET /v1/customer/orders', with this status.
			refuse(key, status) {
				refusals[key] = status
			},
		})

		expect(
			unknownRequests,
			'requests the API stub does not answer',
		).toEqual([])
	},
})

export { expect }
