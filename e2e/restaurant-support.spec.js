import { expect, test } from './support/apiStub.js'

const DATE = '2026-12-04T12:00:00Z'
const CONVERSATION = {
	id: 21,
	userId: 1,
	restaurantId: 8,
	subject: 'Opfølgning',
	status: 'OPEN',
	updatedAt: DATE,
}
const RESTAURANT = {
	id: 8,
	name: 'Test Pizza',
	acceptsOrders: true,
	activation: 'ACTIVE',
	managers: [
		{
			userId: 1,
			email: `${'restaurantleder'.repeat(5)}@example.com`,
			phoneNumber: '+4512345678',
		},
	],
}
const SUPPORT_MESSAGE = 'Besked'.repeat(40)

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true })

async function expectNoOverflow(page) {
	expect(
		await page.getByRole('main').evaluate((main) => main.scrollWidth),
	).toBe(375)
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBe(375)
}

async function stubConversation(page, conversation, sender) {
	const { id } = conversation
	await page.route(`**/v1/support-conversations/${id}`, (route) =>
		route.fulfill({ json: conversation }),
	)
	await page.route(`**/v1/support-conversations/${id}/messages?*`, (route) =>
		route.fulfill({
			json: {
				items: [
					{
						id: 9,
						sender,
						authorId: sender === 'ADMIN' ? 3 : 1,
						message: SUPPORT_MESSAGE,
						sentAt: DATE,
					},
				],
				page: 1,
				totalPages: 1,
			},
		}),
	)
}

const CASES = [
	['admin deactivates and contacts a manager', 'ADMIN'],
	['manager finds their conversations and starts a new one', 'RESTAURANT'],
]

for (const [scenario, role] of CASES) {
	test(`restaurant-support: ${scenario} at phone width`, async ({
		page,
		apiStub,
	}) => {
		await apiStub.signInAs(role)
		const conversation =
			role === 'ADMIN'
				? { ...CONVERSATION }
				: { ...CONVERSATION, id: 22, subject: 'Hjælp til ordrer' }
		await stubConversation(
			page,
			conversation,
			role === 'ADMIN' ? 'ADMIN' : 'USER',
		)
		await page.route('**/v1/support-conversations?*', (route) =>
			route.fulfill({
				json: {
					items: [role === 'ADMIN' ? conversation : CONVERSATION],
					page: 1,
					totalPages: 1,
				},
			}),
		)
		if (role === 'ADMIN') {
			await page.route('**/v1/admin/dashboard?*', (route) =>
				route.fulfill({
					json: { total: {}, restaurants: [RESTAURANT] },
				}),
			)
			await page.route(
				'**/v1/admin/restaurants/8/deactivations',
				async (route) => {
					expect(route.request().method()).toBe('POST')
					expect(route.request().postDataJSON()).toEqual({
						reasons: ['Fødevaresikkerhed'],
					})
					await route.fulfill({
						status: 201,
						json: {
							id: 3,
							restaurantId: 8,
							adminId: 3,
							deactivatedAt: DATE,
							reasons: ['Fødevaresikkerhed'],
						},
					})
				},
			)
			await page.route(
				'**/v1/admin/restaurants/8/managers/1/support-conversations',
				async (route) => {
					expect(route.request().method()).toBe('POST')
					expect(route.request().postDataJSON()).toEqual({
						subject: 'Opfølgning',
						message: SUPPORT_MESSAGE,
					})
					await route.fulfill({ status: 201, json: CONVERSATION })
				},
			)
			await page.goto('/admin/restaurants/8?days=30')
			await page
				.getByRole('button', { name: 'Deaktivér restaurant' })
				.click()
			await page
				.getByRole('textbox', { name: 'Begrundelse 1' })
				.fill('Fødevaresikkerhed')
			await expectNoOverflow(page)
			await page
				.getByRole('button', { name: 'Deaktivér restaurant' })
				.click()
			await expect(page.getByText('Fødevaresikkerhed')).toBeVisible()
			await page.getByRole('button', { name: /Skriv besked til/ }).click()
			await page.getByRole('textbox', { name: 'Emne' }).fill('Opfølgning')
			await page
				.getByRole('textbox', { name: 'Besked' })
				.fill(SUPPORT_MESSAGE)
			await expectNoOverflow(page)
			await page.getByRole('button', { name: 'Send besked' }).click()
		} else {
			await page.route('**/v1/support-conversations', async (route) => {
				expect(route.request().method()).toBe('POST')
				expect(route.request().postDataJSON()).toEqual({
					subject: conversation.subject,
					message: SUPPORT_MESSAGE,
				})
				await route.fulfill({ status: 201, json: conversation })
			})
			await page.goto('/restaurant/dashboard')
			await page.getByRole('button', { name: 'Åbn menu' }).click()
			await page
				.getByRole('dialog')
				.getByRole('link', { name: 'Support', exact: true })
				.click()
			await expect(
				page.getByRole('heading', { name: 'Supportsamtaler' }),
			).toBeVisible()
			await expect(
				page.getByRole('link', { name: 'Opfølgning' }),
			).toBeVisible()
			await page.getByRole('button', { name: 'Ny samtale' }).click()
			await page
				.getByRole('textbox', { name: 'Emne' })
				.fill(conversation.subject)
			await page
				.getByRole('textbox', { name: 'Besked' })
				.fill(SUPPORT_MESSAGE)
			await expectNoOverflow(page)
			await page.getByRole('button', { name: 'Send besked' }).click()
		}
		await expect(page).toHaveURL(`/support/${conversation.id}`)
		await expect(
			page.getByRole('heading', { name: conversation.subject }),
		).toBeVisible()
		await expect(page).toHaveTitle('Supportsamtale | MTOGO')
		await expect(page.getByText(SUPPORT_MESSAGE)).toBeVisible()
		await expectNoOverflow(page)
		if (role === 'ADMIN') {
			await page.route(
				'**/v1/admin/support-conversations/21/closure',
				async (route) => {
					expect(route.request().method()).toBe('PUT')
					conversation.status = 'CLOSED'
					await route.fulfill({ json: conversation })
				},
			)
			const reply = page.getByRole('form', { name: 'Svar på samtalen' })
			const close = reply.getByRole('button', { name: 'Luk samtale' })
			const send = reply.getByRole('button', { name: 'Send besked' })
			const closePosition = await close.boundingBox()
			const sendPosition = await send.boundingBox()
			expect(closePosition.y).toBe(sendPosition.y)
			expect(closePosition.x + closePosition.width).toBeLessThan(
				sendPosition.x,
			)
			await close.click()
			await page
				.getByRole('dialog')
				.getByRole('button', { name: 'Luk samtale' })
				.click()
			await expect(
				page.getByText('Samtalen er lukket for nye beskeder.'),
			).toBeVisible()
			await expect(
				page.getByRole('textbox', { name: 'Besked' }),
			).toHaveCount(0)
			await page.getByRole('button', { name: 'Åbn menu' }).click()
			await page
				.getByRole('dialog')
				.getByRole('link', { name: 'Support', exact: true })
				.click()
			await expect(page).toHaveURL('/support')
			const conversationCard = page.getByRole('link', {
				name: 'Opfølgning',
			})
			const subject = conversationCard.getByText('Opfølgning')
			const date = conversationCard.getByText(/december/)
			await expect(date).toBeVisible()
			await expectNoOverflow(page)
			expect((await subject.boundingBox()).x).toBeLessThan(
				(await date.boundingBox()).x,
			)
			await date.click()
			await expect(page).toHaveURL('/support/21')
		} else {
			await page.reload()
			await expect(page.getByText(SUPPORT_MESSAGE)).toBeVisible()
			await expect(
				page.getByRole('textbox', { name: 'Besked' }),
			).toBeVisible()
		}
	})
}

test('restaurant-support: admin starts a conversation from Support at phone width', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('ADMIN')
	await page.route('**/v1/admin/dashboard?*', (route) =>
		route.fulfill({ json: { total: {}, restaurants: [RESTAURANT] } }),
	)
	await page.route('**/v1/support-conversations?*', (route) =>
		route.fulfill({ json: { items: [], page: 1, totalPages: 0 } }),
	)
	const conversation = {
		...CONVERSATION,
		id: 23,
		subject: 'Besked til Test Pizza',
	}
	await stubConversation(page, conversation, 'ADMIN')
	await page.route(
		'**/v1/admin/restaurants/8/managers/1/support-conversations',
		async (route) => {
			expect(route.request().method()).toBe('POST')
			expect(route.request().postDataJSON()).toEqual({
				subject: conversation.subject,
				message: SUPPORT_MESSAGE,
			})
			await route.fulfill({ status: 201, json: conversation })
		},
	)
	await page.goto('/admin')
	await page.getByRole('button', { name: 'Åbn menu' }).click()
	await page
		.getByRole('dialog')
		.getByRole('link', { name: 'Support', exact: true })
		.click()
	await page.getByRole('button', { name: 'Ny samtale' }).click()
	await page
		.getByRole('combobox', { name: 'Restaurant', exact: true })
		.selectOption('8')
	await page
		.getByRole('combobox', { name: 'Restaurantleder' })
		.selectOption('1')
	await expectNoOverflow(page)
	await page.getByRole('button', { name: 'Fortsæt' }).click()
	await expect(
		page.getByText(`Til ${RESTAURANT.managers[0].email} · Test Pizza`),
	).toBeVisible()
	await page.getByRole('textbox', { name: 'Emne' }).fill(conversation.subject)
	await page.getByRole('textbox', { name: 'Besked' }).fill(SUPPORT_MESSAGE)
	await expectNoOverflow(page)
	await page.getByRole('button', { name: 'Send besked' }).click()
	await expect(page).toHaveURL('/support/23')
	await expect(
		page.getByRole('heading', { name: conversation.subject }),
	).toBeVisible()
	await expect(page.getByText(SUPPORT_MESSAGE)).toBeVisible()
})
