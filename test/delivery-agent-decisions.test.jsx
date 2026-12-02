import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import AdminRequestsPage from '@/app/pages/AdminRequestsPage.jsx'
import { ADMIN_REQUESTS_PATH } from '@/shared/data/paths.js'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const APPLICATIONS = '/v1/admin/delivery-agent-applications'
const PENDING = {
	id: 8,
	firstName: 'Ada',
	lastName: 'Lovelace',
	email: 'ada@example.com',
	title: 'Min ansøgning',
	description: 'Jeg vil gerne levere mad.',
	status: 'PENDING',
}

function renderAdminRequests() {
	renderRoutes(
		[
			{
				path: '/admin',
				element: <AdminLayout />,
				children: [
					{
						path: ADMIN_REQUESTS_PATH,
						element: <AdminRequestsPage />,
					},
				],
			},
		],
		ADMIN_REQUESTS_PATH,
	)
}

for (const [decision, reason, sendsDecision] of [
	['APPROVED', null, true],
	['REJECTED', '  ', false],
	['REJECTED', '  Vi har brug for flere oplysninger.  ', true],
]) {
	test(`delivery-agent-decisions: ${decision} with reason ${JSON.stringify(reason)}`, async () => {
		const decide = vi.fn(() =>
			Response.json({
				...PENDING,
				status: decision,
				rejectionReason: reason?.trim(),
			}),
		)
		stubRouteRequests(
			{
				[`GET ${APPLICATIONS}`]: () => Response.json([PENDING]),
				[`PATCH ${APPLICATIONS}/8`]: decide,
				[`PUT ${APPLICATIONS}/8/rejection`]: decide,
			},
			'ADMIN',
		)
		renderAdminRequests()

		const name = await screen.findByText('Ada Lovelace')
		expect(name.closest('details')).not.toHaveAttribute('open')
		fireEvent.click(name.closest('summary'))
		expect(screen.getByText('ada@example.com')).toBeVisible()
		if (decision === 'APPROVED') {
			fireEvent.click(screen.getByRole('button', { name: 'Godkend' }))
		} else {
			expect(
				screen.queryByLabelText('Begrundelse for afvisning'),
			).toBeNull()
			fireEvent.click(screen.getByRole('button', { name: 'Afvis' }))
			fireEvent.change(
				screen.getByLabelText('Begrundelse for afvisning'),
				{ target: { value: reason } },
			)
			fireEvent.click(
				screen.getByRole('button', { name: 'Bekræft afvisning' }),
			)
		}

		if (sendsDecision) {
			expect(
				await screen.findByText(
					decision === 'APPROVED' ? 'Godkendt' : 'Afvist',
				),
			).toBeVisible()
			expect(decide).toHaveBeenCalledOnce()
			expect(JSON.parse(decide.mock.calls[0][0].body)).toEqual(
				decision === 'APPROVED'
					? { decision }
					: { rejectionReason: reason.trim() },
			)
			expect(screen.queryByRole('button', { name: 'Godkend' })).toBeNull()
		} else {
			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Skriv en begrundelse',
			)
			expect(decide).not.toHaveBeenCalled()
		}
	})
}

test('delivery-agent-decisions: the restaurant category has its own empty state', async () => {
	stubRouteRequests(
		{ [`GET ${APPLICATIONS}`]: () => Response.json([]) },
		'ADMIN',
	)
	renderAdminRequests()
	await screen.findByText('Der er ingen ansøgninger fra leveringsbud.')
	const restaurants = screen.getByRole('button', { name: 'Restauranter' })
	fireEvent.click(restaurants)
	expect(restaurants).toHaveAttribute('aria-pressed', 'true')
	expect(
		screen.getByText('Der er ingen restaurantanmodninger at vise.'),
	).toBeVisible()
})

test('delivery-agent-decisions: a customer cannot load admin applications', async () => {
	const load = vi.fn(() => Response.json([PENDING]))
	stubRouteRequests({ [`GET ${APPLICATIONS}`]: load }, 'CUSTOMER')
	renderAdminRequests()
	expect(
		await screen.findByText('Du har ikke adgang til denne side'),
	).toBeVisible()
	expect(load).not.toHaveBeenCalled()
})
