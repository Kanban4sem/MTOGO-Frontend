import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import ApplicationNotificationPage from '@/app/pages/ApplicationNotificationPage.jsx'
import { APPLICATION_NOTIFICATION_ROUTE } from '@/shared/data/paths.js'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const NOTIFICATIONS = '/v1/customer/delivery-agent-applications/notifications'
const NOTICE = {
	id: 7,
	applicationTitle: 'Min ansøgning',
	rejectionReason: 'Skriv mere om din erfaring.',
	changedAt: '2026-12-02T10:00:00Z',
	read: false,
}

for (const [status, detailStatus] of [
	['APPROVED', 200],
	['REJECTED', 200],
	['REJECTED', 404],
]) {
	test(`application-notification: ${status} with detail response ${detailStatus}`, async () => {
		const notice = { ...NOTICE, status }
		const markRead = vi.fn(() => new Response(null, { status: 204 }))
		stubRouteRequests(
			{
				[`GET ${NOTIFICATIONS}`]: () => Response.json([notice]),
				[`GET ${NOTIFICATIONS}/7`]: () =>
					Response.json(
						detailStatus === 200
							? notice
							: { status: detailStatus },
						{ status: detailStatus },
					),
				[`PUT ${NOTIFICATIONS}/7/read`]: markRead,
			},
			'CUSTOMER',
		)
		renderRoutes(
			[
				{
					element: <HomeLayout />,
					children: [
						{ path: '/', element: <h1>Forside</h1> },
						{
							path: APPLICATION_NOTIFICATION_ROUTE,
							element: <ApplicationNotificationPage />,
						},
					],
				},
			],
			'/',
		)

		fireEvent.click(
			await screen.findByRole('button', {
				name: 'Notifikationer, 1 ulæst',
			}),
		)
		const readMore = await screen.findByRole('link', { name: 'Læs mere' })
		expect(readMore).toHaveAttribute('href', '/notifications/7')
		fireEvent.click(readMore)

		if (status === 'APPROVED') {
			expect(
				await screen.findByRole('heading', {
					name: 'Din ansøgning som leveringsbud er godkendt',
				}),
			).toBeVisible()
			expect(
				screen.getByText(
					'Log ind igen for at vælge rollen som leveringsbud.',
				),
			).toBeVisible()
		} else if (detailStatus === 200) {
			expect(
				await screen.findByRole('heading', {
					name: 'Begrundelse for afvisning',
				}),
			).toBeVisible()
			expect(screen.getByText(NOTICE.rejectionReason)).toBeVisible()
		} else {
			expect(
				await screen.findByRole('heading', {
					name: 'Det, du leder efter, findes ikke længere.',
				}),
			).toBeVisible()
			expect(screen.queryByText(NOTICE.rejectionReason)).toBeNull()
		}
		expect(markRead).toHaveBeenCalledOnce()
	})
}
