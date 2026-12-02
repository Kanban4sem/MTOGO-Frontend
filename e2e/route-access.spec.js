import guardMessages from '@/app/routes/ProtectedRoute.messages.json' with { type: 'json' }
import loginMessages from '@/features/login-page/messages.json' with { type: 'json' }
import { rowValue } from '../test/support/tables.js'
import { expect, ORDER_ID, test } from './support/apiStub.js'

const ACCESS_DENIED = guardMessages.da.accessDenied
const SESSION_EXPIRED = loginMessages.da.sessionExpired

// Each guarded area: its address, what shows only inside the area (a heading or the dashboard's
// sidebar label) and, for the expired session, the request its page makes on load.
const AREAS = {
	'Admin pages': {
		path: '/admin?days=30',
		marker: (page) =>
			page.getByRole('complementary').getByText('Admin', { exact: true }),
	},
	'Delivery agent': {
		path: '/dashboard',
		marker: (page) =>
			page
				.getByRole('complementary')
				.getByText('Leveringsbud', { exact: true }),
	},
	"Restaurant's orders": {
		path: '/restaurant/orders',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Ordrer' }),
	},
	"Restaurant's profile": {
		path: '/restaurant/profile',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Virksomhedsprofil' }),
	},
	"Customer's orders": {
		path: '/profile/orders',
		loadRequest: 'GET /v1/customer/orders',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Mine ordrer' }),
	},
	"Customer's settings": {
		path: '/profile/settings',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Indstillinger' }),
	},
	'Order confirmation': {
		path: `/orders/${ORDER_ID}`,
		marker: (page) =>
			page.getByRole('heading', {
				level: 1,
				name: 'Tak for din bestilling!',
			}),
	},
	Profile: {
		path: '/profile',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Min profil' }),
	},
	Checkout: {
		path: '/checkout',
		loginWarning: loginMessages.da.loginToOrder,
		marker: (page) =>
			page.getByRole('heading', { name: 'Din kurv er tom' }),
	},
}

// The area, how the visitor arrives, their role (after logging in, when they arrive logged out),
// and what they see.
const ROUTE_ACCESS = [
	['Admin pages', 'logged out', 'ADMIN', 'login, then the area'],
	['Admin pages', 'signed in', 'CUSTOMER', 'denied'],
	['Admin pages', 'signed in', 'ADMIN', 'the area'],
	['Delivery agent', 'logged out', 'DELIVERY_AGENT', 'login, then the area'],
	['Delivery agent', 'signed in', 'RESTAURANT', 'denied'],
	['Delivery agent', 'signed in', 'DELIVERY_AGENT', 'the area'],
	["Restaurant's orders", 'logged out', 'RESTAURANT', 'login, then the area'],
	["Restaurant's orders", 'signed in', 'ADMIN', 'denied'],
	["Restaurant's orders", 'signed in', 'RESTAURANT', 'the area'],
	[
		"Restaurant's profile",
		'logged out',
		'RESTAURANT',
		'login, then the area',
	],
	["Restaurant's profile", 'signed in', 'CUSTOMER', 'denied'],
	["Restaurant's profile", 'signed in', 'RESTAURANT', 'the area'],
	["Customer's orders", 'logged out', 'CUSTOMER', 'login, then the area'],
	["Customer's orders", 'signed in', 'DELIVERY_AGENT', 'denied'],
	["Customer's orders", 'signed in', 'CUSTOMER', 'the area'],
	[
		"Customer's orders",
		'session expires',
		'CUSTOMER',
		'login, session expired',
	],
	["Customer's settings", 'logged out', 'CUSTOMER', 'login, then the area'],
	["Customer's settings", 'signed in', 'RESTAURANT', 'denied'],
	["Customer's settings", 'signed in', 'CUSTOMER', 'the area'],
	['Order confirmation', 'logged out', 'CUSTOMER', 'login, then the area'],
	['Order confirmation', 'signed in', 'ADMIN', 'denied'],
	['Order confirmation', 'signed in', 'CUSTOMER', 'the area'],
	['Profile', 'logged out', 'CUSTOMER', 'login, then the area'],
	['Profile', 'signed in', 'CUSTOMER', 'the area'],
	['Profile', 'signed in', 'ADMIN', 'the area'],
	['Checkout', 'logged out', 'CUSTOMER', 'login, then the area'],
	['Checkout', 'signed in', 'CUSTOMER', 'the area'],
]

function addressOf(page) {
	const { pathname, search } = new URL(page.url())
	return `${pathname}${search}`
}

const ARRIVALS = {
	'logged out': (apiStub, role) => apiStub.acceptLoginAs(role),
	'signed in': (apiStub, role) => apiStub.signInAs(role),
	// The saved session is no longer valid, so the page's own request gets a 401.
	'session expires': (apiStub, role, { loadRequest }) => {
		apiStub.refuse(loadRequest, 401)
		return apiStub.signInAs(role)
	},
}

// What the visitor sees, checked after they open the area's address.
const OUTCOMES = {
	'login, then the area': async (page, { path, marker, loginWarning }) => {
		await expect(page).toHaveURL(/\/login$/)
		if (loginWarning)
			await expect(page.getByText(loginWarning)).toBeVisible()
		await page.getByLabel('Email').fill('test@mtogo.dk')
		await page.getByLabel('Password').fill('password')
		await page.getByRole('button', { name: 'Log ind' }).click()

		await expect.poll(() => addressOf(page)).toBe(path)
		await expect(marker(page)).toBeVisible()
	},
	'login, session expired': async (page) => {
		await expect(page).toHaveURL(/\/login$/)
		await expect(page.getByText(SESSION_EXPIRED)).toBeVisible()
	},
	denied: async (page, { path, marker }) => {
		await expect(page.getByText(ACCESS_DENIED)).toBeVisible()
		await expect(
			page.getByRole('navigation', { name: 'Hovednavigation' }),
		).toBeVisible()
		await expect(marker(page)).toHaveCount(0)
		expect(addressOf(page)).toBe(path)
	},
	'the area': async (page, { path, marker }) => {
		await expect(marker(page)).toBeVisible()
		await expect(page.getByText(ACCESS_DENIED)).toHaveCount(0)
		expect(addressOf(page)).toBe(path)
	},
}

for (const [areaName, arrival, role, expected] of ROUTE_ACCESS) {
	const area = rowValue(AREAS, areaName)
	const arrive = rowValue(ARRIVALS, arrival)
	const checkOutcome = rowValue(OUTCOMES, expected)

	test(`route-access: ${areaName} ${arrival} as ${role} sees ${expected} at ${area.path}`, async ({
		page,
		apiStub,
	}) => {
		await arrive(apiStub, role, area)
		await page.goto(area.path)

		await checkOutcome(page, area)
	})
}
