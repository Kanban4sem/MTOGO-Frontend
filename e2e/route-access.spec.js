import guardMessages from '@/app/routes/ProtectedRoute.messages.json' with { type: 'json' }
import applicationMessages from '@/features/delivery-agent-application-page/messages.json' with { type: 'json' }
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
	'Admin applications': {
		path: '/admin/requests',
		marker: (page) => page.getByRole('heading', { name: 'Anmodninger' }),
	},
	'Admin orders': {
		path: '/admin/orders',
		marker: (page) =>
			page.getByRole('heading', { name: 'Ordrer', level: 1 }),
	},
	'Delivery agent application': {
		path: '/become-a-delivery-agent',
		loginWarning: loginMessages.da.loginToApply,
		marker: (page) =>
			page.getByRole('heading', { name: applicationMessages.da.title }),
	},
	'Delivery agent': {
		path: '/dashboard',
		marker: (page) =>
			page
				.getByRole('complementary')
				.getByText('Leveringsbud', { exact: true }),
	},
	"Restaurant's orders": {
		path: '/restaurant/dashboard',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Ordrer' }),
	},
	"Restaurant's profile": {
		path: '/restaurant/profile',
		marker: (page) =>
			page.getByRole('heading', { level: 1, name: 'Indstillinger' }),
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
	['Admin applications', 'signed in', 'ADMIN', 'the area'],
	['Admin applications', 'signed in', 'CUSTOMER', 'denied'],
	['Admin orders', 'logged out', 'ADMIN', 'login, then the area'],
	['Admin orders', 'signed in', 'CUSTOMER', 'denied'],
	[
		'Delivery agent application',
		'logged out',
		'CUSTOMER',
		'login, then the area',
	],
	[
		'Delivery agent application',
		'signed in',
		'RESTAURANT',
		'home with a notification',
	],
	[
		'Delivery agent application',
		'signed in',
		'ADMIN',
		'home with a notification',
	],
	[
		'Delivery agent application',
		'logged out',
		'ADMIN',
		'login, then home with a notification',
	],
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

test('route-access: visitors can find the delivery agent application in the main navigation', async ({
	page,
	apiStub,
}) => {
	apiStub.acceptLoginAs('CUSTOMER')
	await page.goto('/')
	await page.getByRole('link', { name: 'Bliv leveringsbud' }).click()
	await expect(page).toHaveURL(/\/login$/)
	await expect(page.getByText(loginMessages.da.loginToApply)).toBeVisible()
})

for (const width of [768, 1600]) {
	test(`route-access: the restaurant menu tab fills the dashboard column at ${width}px`, async ({
		page,
		apiStub,
	}) => {
		await page.setViewportSize({ width, height: 900 })
		await apiStub.signInAs('RESTAURANT')
		await page.goto('/restaurant/profile')
		const settings = page.getByRole('form', {
			name: 'Restaurantoplysninger',
		})
		await expect(settings).toBeVisible()
		const settingsPanel = await settings.boundingBox()
		const menuLink = page.getByRole('link', { name: 'Menu' })
		await menuLink.click()
		await expect(page).toHaveURL(/\/restaurant\/menu$/)
		await expect(menuLink).toHaveAttribute('aria-current', 'page')
		await expect(
			page.getByRole('form', { name: 'Opret menu' }),
		).toBeVisible()
		const menuPanel = await page
			.getByRole('form', { name: 'Opret menu' })
			.locator('..')
			.boundingBox()
		expect(menuPanel.x).toBeCloseTo(settingsPanel.x)
		expect(menuPanel.width).toBeCloseTo(settingsPanel.width)
	})
}

test('route-access: menu forms show a white checkmark when availability is checked', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('RESTAURANT')
	await page.route(
		'**/v1/restaurant-management/restaurants/1/menus',
		(route) =>
			route.fulfill({
				json: [
					{
						id: 1,
						name: 'MTOGO Bakery',
						active: true,
						items: [
							{
								id: 1,
								name: 'Croissant',
								price: 25,
								imageUrl: '/croissant.jpg',
								available: true,
							},
						],
					},
				],
			}),
	)
	await page.goto('/restaurant/menu')
	for (const name of [
		'Tilføj til menu',
		'Redigér Croissant',
		'Redigér menu',
	]) {
		await page.getByRole('button', { name, exact: true }).click()
		const form = page.getByRole('form', { name })
		const checkbox = form.getByRole('checkbox')
		await expect(checkbox).toBeChecked()
		const checkmark = await checkbox.evaluate((input) => {
			const mark = getComputedStyle(input, '::before')
			return {
				color: mark.borderRightColor,
				style: mark.borderRightStyle,
			}
		})
		expect(checkmark).toEqual({
			color: 'rgb(255, 255, 255)',
			style: 'solid',
		})
		await form.getByRole('button', { name: 'Annullér' }).click()
	}
})

test('route-access: the delivery agent application has a white panel and a locked CV field', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('CUSTOMER')
	await page.goto('/become-a-delivery-agent')

	const panel = page.getByRole('region', {
		name: applicationMessages.da.title,
	})
	await expect(panel).toHaveCSS('background-color', 'rgb(255, 255, 255)')
	await expect(panel).toHaveCSS('border-top', '1px solid rgb(231, 229, 223)')
	await expect(panel).toHaveCSS('border-top-left-radius', '4px')

	const cv = panel.getByLabel('CV (mocking)')
	await expect(cv).toHaveValue('cv.png')
	await expect(cv).toBeDisabled()

	const title = panel.getByLabel('Titel')
	await title.click()
	await expect(title).toBeFocused()
	await expect(title).toHaveCSS('outline-style', 'none')
})

test('route-access: the delivery agent application retry button has space below the error', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('CUSTOMER')
	apiStub.refuse('GET /v1/customer/delivery-agent-applications/latest', 503)
	await page.goto('/become-a-delivery-agent')

	const error = page.getByRole('status').filter({
		has: page.getByRole('heading', {
			name: 'Der opstod en serverfejl. Prøv igen senere.',
		}),
	})
	const retry = page.getByRole('button', { name: 'Prøv igen' })
	await expect(retry).toBeVisible()
	const errorBox = await error.boundingBox()
	const retryBox = await retry.boundingBox()
	expect(retryBox.y - errorBox.y - errorBox.height).toBeGreaterThanOrEqual(12)
})

const ARRIVALS = {
	'logged out': (apiStub, role) => apiStub.acceptLoginAs(role),
	'signed in': (apiStub, role) => apiStub.signInAs(role),
	// The saved session is no longer valid, so the page's own request gets a 401.
	'session expires': (apiStub, role, { loadRequest }) => {
		apiStub.refuse(loadRequest, 401)
		return apiStub.signInAs(role)
	},
}

async function submitLogin(page, loginWarning) {
	await expect(page).toHaveURL(/\/login$/)
	if (loginWarning) await expect(page.getByText(loginWarning)).toBeVisible()
	await page.getByLabel('Email').fill('test@mtogo.dk')
	await page.getByLabel('Password').fill('password')
	await page.getByRole('button', { name: 'Log ind' }).click()
}

async function expectApplicationDeniedOnHome(page) {
	await expect.poll(() => addressOf(page)).toBe('/')
	await expect(
		page.getByText(applicationMessages.da.roleCannotApply),
	).toBeVisible()
}

// What the visitor sees, checked after they open the area's address.
const OUTCOMES = {
	'login, then the area': async (page, { path, marker, loginWarning }) => {
		await submitLogin(page, loginWarning)
		await expect.poll(() => addressOf(page)).toBe(path)
		await expect(marker(page)).toBeVisible()
	},
	'home with a notification': expectApplicationDeniedOnHome,
	'login, then home with a notification': async (page, { loginWarning }) => {
		await submitLogin(page, loginWarning)
		await expectApplicationDeniedOnHome(page)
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
