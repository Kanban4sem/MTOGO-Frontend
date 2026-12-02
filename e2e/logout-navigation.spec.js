import { expect, test } from './support/apiStub.js'

const LOGOUT_RESPONSES = [
	[204, { status: 204 }],
	[500, { status: 500, json: { status: 500 } }],
]

for (const [status, response] of LOGOUT_RESPONSES) {
	test(`logout-navigation: admin stays on the dashboard until logout returns ${status}`, async ({
		page,
		apiStub,
	}) => {
		await apiStub.signInAs('ADMIN')
		await page.goto('/')
		const navigation = page.getByRole('navigation', {
			name: 'Hovednavigation',
		})
		const dashboardLink = navigation.getByRole('link', {
			name: 'Dashboard',
			exact: true,
		})
		const profileMenu = navigation.getByRole('button', {
			name: 'Din profil',
		})
		await expect(profileMenu).toBeVisible()
		await expect(dashboardLink).toHaveCount(0)
		await profileMenu.click()
		await dashboardLink.click()
		const sidebar = page.getByRole('complementary')

		const { promise: logoutReleased, resolve: releaseLogout } =
			Promise.withResolvers()
		await page.route('**/v1/users/logout', async (route) => {
			await logoutReleased
			await route.fulfill(response)
		})

		try {
			await sidebar
				.getByRole('button', { name: 'Log ud', exact: true })
				.click()
			await expect(page).toHaveURL(/\/admin(?:\?.*)?$/)
			await expect(
				sidebar.getByRole('button', { name: 'Logger ud…' }),
			).toBeDisabled()
		} finally {
			releaseLogout()
		}

		await expect.poll(() => new URL(page.url()).pathname).toBe('/')
		await expect(page.getByRole('link', { name: 'Log ind' })).toBeVisible()
	})
}
