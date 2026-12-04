import { fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

test.each([
	['ADMIN', true],
	['USER', false],
])(
	'support-notification: latest message from %s has a bell notification only when it is a support reply',
	async (sender, notified) => {
		const timestamp = '2026-12-04T12:00:00Z'
		stubRouteRequests(
			{
				'GET /v1/support-conversations': () =>
					Response.json({
						items: [
							{ id: 21, subject: 'Hjælp', updatedAt: timestamp },
						],
					}),
				'GET /v1/support-conversations/21/messages': () =>
					Response.json({
						items: [{ id: 9, sender, sentAt: timestamp }],
						totalPages: 1,
					}),
			},
			'RESTAURANT',
		)
		renderRoutes(
			[
				{
					path: '/',
					element: (
						<HomeLayout>
							<h1>Forside</h1>
						</HomeLayout>
					),
				},
			],
			'/',
		)
		if (notified) {
			fireEvent.click(
				await screen.findByRole('button', {
					name: 'Notifikationer, 1 ulæst',
				}),
			)
			expect(
				await screen.findByRole('link', {
					name: 'Besked fra MTOGO Support · Hjælp',
				}),
			).toHaveAttribute('href', '/support/21')
			await waitFor(() =>
				expect(localStorage.getItem('mtogo:support-read:1:9')).toBe(
					'1',
				),
			)
		} else {
			fireEvent.click(
				await screen.findByRole('button', { name: 'Notifikationer' }),
			)
			expect(
				await screen.findByText('Du har ingen notifikationer.'),
			).toBeVisible()
		}
	},
)
