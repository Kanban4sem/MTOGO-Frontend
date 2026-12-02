import { expect, test } from './support/apiStub.js'

const LOGIN_LANDINGS = [
	['DELIVERY_AGENT', '/dashboard'],
	['RESTAURANT', '/restaurant/orders'],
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
