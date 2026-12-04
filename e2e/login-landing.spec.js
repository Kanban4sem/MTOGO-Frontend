import { expect, test } from './support/apiStub.js'

const LOGIN_LANDINGS = [
	['DELIVERY_AGENT', '/dashboard'],
	['RESTAURANT', '/restaurant/dashboard'],
	['ADMIN', '/admin'],
]

for (const [role, landing] of LOGIN_LANDINGS) {
	test(`login-landing: ${role} lands at ${landing} after direct login`, async ({
		page,
		apiStub,
	}) => {
		apiStub.acceptLoginAs(role)
		await page.goto('/login')
		await page.getByLabel('Email').fill('test@mtogo.dk')
		await page.getByLabel('Password').fill('password')
		await page.getByRole('button', { name: 'Log ind' }).click()

		await expect.poll(() => new URL(page.url()).pathname).toBe(landing)
	})
}

test('login-landing: the restaurant profile dropdown links to Dashboard', async ({
	page,
	apiStub,
}) => {
	await apiStub.signInAs('RESTAURANT')
	await page.goto('/')
	await page.getByRole('button', { name: 'Restaurant', exact: true }).click()
	await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
	await expect(page).toHaveURL('/restaurant/dashboard')
	await expect(
		page.getByRole('heading', { name: 'Ordrer', level: 1 }),
	).toBeVisible()
})
