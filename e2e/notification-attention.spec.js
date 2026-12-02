import { expect, test } from './support/apiStub.js'

const ORDER_NOTIFICATION = {
	id: 1,
	orderId: 7,
	status: 'READY',
	changedAt: '2026-12-02T10:00:00Z',
	read: false,
}

for (const [reducedMotion, expectedAnimations] of [
	['no-preference', 1],
	['reduce', 0],
]) {
	test(`notification-attention: an unread notification with motion set to ${reducedMotion}`, async ({
		page,
		apiStub,
	}) => {
		await apiStub.signInAs('CUSTOMER')
		await page.emulateMedia({ reducedMotion })
		await page.route('**/v1/customer/orders/notifications', (route) =>
			route.fulfill({ json: [ORDER_NOTIFICATION] }),
		)
		await page.goto('/')

		const bell = page.getByRole('button', {
			name: 'Notifikationer, 1 ulæst',
		})
		await expect(bell).toBeVisible()
		await expect
			.poll(() =>
				bell.evaluate(
					(button) => button.getAnimations({ subtree: true }).length,
				),
			)
			.toBe(expectedAnimations)
	})
}
