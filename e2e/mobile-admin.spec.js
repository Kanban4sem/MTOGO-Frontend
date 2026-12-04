import { expect, test } from './support/apiStub.js'

const RESTAURANT_NAME = 'Restaurant med et meget langt navn til mobilvisningen'
const FIGURES = {
	openOrders: 42,
	ordersPer24Hours: 19.5,
	rejectedOrders: 3,
	sales: 123456789.5,
	averageDeliveryTimeMinutes: 30,
	averageStepMinutes: { preparation: 12 },
}

const ADMIN_PAGES = [
	['dashboard', '/admin?days=30', 'Dashboard'],
	['platform detail', '/admin/mtogo?days=30', 'Hele MTOGO'],
	['restaurant detail', '/admin/restaurants/1?days=30', RESTAURANT_NAME],
	['commission scales', '/admin/commission-scales', 'Kommission'],
	['requests', '/admin/requests', 'Anmodninger'],
]

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true })

async function stubAdminFigures(page) {
	await page.route('**/v1/admin/dashboard?*', (route) =>
		route.fulfill({
			json: {
				total: FIGURES,
				restaurants: [
					{
						id: 1,
						name: RESTAURANT_NAME,
						acceptsOrders: true,
						...FIGURES,
					},
				],
			},
		}),
	)
}

for (const [view, path, title] of ADMIN_PAGES) {
	test(`mobile-admin: ${view} fits at 375 px with body-size text`, async ({
		page,
		apiStub,
	}) => {
		await apiStub.signInAs('ADMIN')
		await stubAdminFigures(page)
		await page.route('**/v1/admin/commission-scales', (route) =>
			route.fulfill({
				json: {
					tiers: [
						{
							minimumSales: 0,
							scale: {
								serviceFee: 5,
								brackets: [{ lowerLimit: 0, ratePercent: 10 }],
							},
						},
					],
					restaurants: [],
				},
			}),
		)
		await page.goto(path)
		const main = page.getByRole('main')
		await expect(
			main.getByRole('heading', { name: title, level: 1 }),
		).toBeVisible()
		if (view === 'dashboard') {
			const card = main.getByRole('article', { name: RESTAURANT_NAME })
			await expect(card.getByText('42')).toBeVisible()
			await expect(
				card.getByRole('link', { name: RESTAURANT_NAME }),
			).toHaveAttribute('href', '/admin/restaurants/1?days=30')
		}
		if (view.endsWith('detail')) {
			await expect(main.getByText('Gns. tilberedningstid')).toBeVisible()
		}
		if (view === 'commission scales') {
			await main
				.getByRole('spinbutton', { name: 'Kommissionssats (%)' })
				.fill('12')
			await expect(
				main.getByRole('button', { name: 'Gem salgsniveauer' }),
			).toBeEnabled()
		}
		await expect(page.getByRole('complementary')).toHaveCount(0)
		expect(await main.evaluate((element) => element.scrollWidth)).toBe(375)
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBe(375)
		const smallText = await main.evaluate((element) => {
			const bodySize = parseFloat(
				getComputedStyle(document.body).fontSize,
			)
			const text = document.createTreeWalker(
				element,
				NodeFilter.SHOW_TEXT,
			)
			const small = []
			while (text.nextNode()) {
				const node = text.currentNode
				const parent = node.parentElement
				if (
					node.textContent.trim() &&
					parent.getClientRects().length &&
					parseFloat(getComputedStyle(parent).fontSize) < bodySize
				) {
					small.push(node.textContent)
				}
			}
			return small
		})
		expect(smallText).toEqual([])
	})
}

test('mobile-admin: the full-screen menu closes with Escape and after following a link', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('ADMIN')
	await stubAdminFigures(page)
	await page.goto('/admin')
	const open = page.getByRole('button', { name: 'Åbn menu' })
	const menu = page.getByRole('dialog', { name: 'Admin' })
	const openPosition = await open.boundingBox()
	await open.click()
	const close = menu.getByRole('button', { name: 'Luk menu' })
	await expect(close).toBeFocused()
	expect(await close.boundingBox()).toEqual(openPosition)
	const name = await menu.getByText('Test Bruger').boundingBox()
	const language = await menu
		.getByRole('button', { name: 'Sprog: DK' })
		.boundingBox()
	expect(name.x).toBeLessThan(language.x)
	expect(await menu.boundingBox()).toEqual({
		x: 0,
		y: 0,
		width: 375,
		height: 812,
	})
	await page.keyboard.press('Escape')
	await expect(menu).toBeHidden()
	await expect(open).toBeFocused()
	await open.click()
	await menu.getByRole('link', { name: 'Anmodninger' }).click()
	await expect(page).toHaveURL('/admin/requests')
	await expect(menu).toBeHidden()
})

test('mobile-admin: the public menu aligns its controls and expands the profile on tap', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('ADMIN')
	await page.goto('/')
	const open = page.getByRole('button', { name: 'Åbn menu' })
	const openPosition = await open.boundingBox()
	await open.tap()
	const menu = page.getByRole('dialog', { name: 'Hovednavigation' })
	const closePosition = await menu
		.getByRole('button', { name: 'Luk menu' })
		.boundingBox()
	expect(closePosition).toEqual(openPosition)

	const profile = menu.getByRole('button', { name: 'Din profil' })
	const profileBackground = await profile.evaluate(
		(button) => getComputedStyle(button).backgroundColor,
	)
	const logout = menu.getByRole('button', { name: 'Log ud' })
	const language = menu.getByRole('button', { name: 'Sprog: DK' })
	const { x, width } = await profile.boundingBox()
	expect(await logout.boundingBox()).toMatchObject({ x, width })
	const languagePosition = await language.boundingBox()
	expect(languagePosition.y).toBe(closePosition.y)
	expect(languagePosition.x + languagePosition.width).toBeLessThan(
		closePosition.x,
	)
	await language.tap()
	await expect(menu.getByRole('button', { name: 'English' })).toBeVisible()
	await language.tap()
	const dashboard = menu.getByRole('link', { name: 'Dashboard', exact: true })
	await expect(dashboard).toBeHidden()
	await profile.tap()
	await expect(dashboard).toBeVisible()
	await dashboard.tap()
	await expect(page).toHaveURL('/admin')
	await expect(menu).toBeHidden()

	await page.setViewportSize({ width: 1200, height: 812 })
	await page.goto('/')
	await expect(page.getByRole('button', { name: 'Din profil' })).toHaveCSS(
		'background-color',
		profileBackground,
	)
})

test('mobile-admin: wider dashboards keep the sidebar and use the same content column', async ({
	page,
	apiStub,
}) => {
	await page.setViewportSize({ width: 1200, height: 812 })
	await apiStub.signInAs('ADMIN')
	await stubAdminFigures(page)
	await page.goto('/admin')
	const sidebar = page.getByRole('complementary')
	await expect(sidebar).toBeVisible()
	const table = page.getByRole('table')
	await expect(
		table.getByRole('link', { name: RESTAURANT_NAME }),
	).toBeVisible()
	const dashboard = await page
		.getByRole('main')
		.getByRole('region', { name: 'Dashboard', exact: true })
		.boundingBox()
	await sidebar.getByRole('link', { name: 'Anmodninger' }).click()
	const requests = page
		.getByRole('main')
		.getByRole('heading', { name: 'Anmodninger', level: 1 })
	await expect(requests).toBeVisible()
	expect(await requests.boundingBox()).toMatchObject({
		x: dashboard.x,
		width: dashboard.width,
	})
})

test('mobile-admin: the period selector scrolls horizontally within the dashboard', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('ADMIN')
	await stubAdminFigures(page)
	await page.goto('/admin')
	const periods = page.getByRole('group', { name: 'Vælg periode' })
	await expect(periods).toBeVisible()
	const { clientWidth, scrollWidth } = await periods.evaluate((group) => ({
		clientWidth: group.clientWidth,
		scrollWidth: group.scrollWidth,
	}))
	expect(scrollWidth).toBeGreaterThan(clientWidth)
	await periods.hover()
	await page.mouse.wheel(250, 0)
	await expect
		.poll(() => periods.evaluate((group) => group.scrollLeft))
		.toBeGreaterThan(0)
	await periods.getByRole('button', { name: 'År', exact: true }).click()
	await expect(page).toHaveURL('/admin?days=365')
	await page.mouse.wheel(-250, 0)
	await expect
		.poll(() => periods.evaluate((group) => group.scrollLeft))
		.toBe(0)
})

test('mobile-admin: public navigation links use the same text color', async ({
	page,
}) => {
	await page.goto('/')
	await page.getByRole('button', { name: 'Åbn menu' }).tap()
	const menu = page.getByRole('dialog', { name: 'Hovednavigation' })
	const login = menu.getByRole('link', { name: 'Log ind' })
	const textColor = await login.evaluate(
		(link) => getComputedStyle(link).color,
	)

	for (const name of ['Restauranter', 'Bliv leveringsbud', 'Opret bruger']) {
		await expect(menu.getByRole('link', { name })).toHaveCSS(
			'color',
			textColor,
		)
	}
})
