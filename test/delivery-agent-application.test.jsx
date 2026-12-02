import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import DeliveryAgentApplicationPage from '@/app/pages/DeliveryAgentApplicationPage.jsx'
import { DELIVERY_AGENT_APPLICATION_PATH } from '@/shared/data/paths.js'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const APPLICATIONS = '/v1/customer/delivery-agent-applications'
const FORM_STATES = [
	[null, true, null],
	['REJECTED', true, 'Din seneste ansøgning blev afvist.'],
	['PENDING', false, 'Vi har modtaget din ansøgning.'],
	['APPROVED', false, 'Din ansøgning er godkendt.'],
]

for (const role of ['ADMIN', 'RESTAURANT', 'DELIVERY_AGENT']) {
	test(`delivery-agent-application: ${role} returns home with an error notification`, async () => {
		const load = vi.fn(() => Response.json(null))
		stubRouteRequests({ [`GET ${APPLICATIONS}/latest`]: load }, role)
		renderRoutes(
			[
				{ path: '/', element: <h1>Forside</h1> },
				{
					path: DELIVERY_AGENT_APPLICATION_PATH,
					element: <DeliveryAgentApplicationPage />,
				},
			],
			DELIVERY_AGENT_APPLICATION_PATH,
		)
		expect(
			await screen.findByRole('heading', { name: 'Forside' }),
		).toBeVisible()
		const notification = await screen.findByText(
			'Du kan ikke ansøge om at blive leveringsbud med din nuværende rolle.',
		)
		expect(notification.parentElement).toHaveAttribute(
			'data-color',
			'error',
		)
		expect(load).not.toHaveBeenCalled()
	})
}

for (const [status, canSubmit, message] of FORM_STATES) {
	test(`delivery-agent-application: ${status} submission availability`, async () => {
		stubRouteRequests(
			{
				[`GET ${APPLICATIONS}/latest`]: () =>
					Response.json(status ? { status } : null),
			},
			'CUSTOMER',
		)
		renderRoutes(
			[
				{
					path: DELIVERY_AGENT_APPLICATION_PATH,
					element: <DeliveryAgentApplicationPage />,
				},
			],
			DELIVERY_AGENT_APPLICATION_PATH,
		)

		if (message)
			expect(
				await screen.findByText(message, { exact: false }),
			).toBeVisible()
		if (canSubmit) {
			const cv = await screen.findByLabelText('CV (mocking)')
			expect(cv).toHaveValue('cv.png')
			expect(cv).toBeDisabled()
			expect(
				screen.getByRole('button', { name: 'Send ansøgning' }),
			).toBeEnabled()
		} else {
			expect(
				screen.queryByRole('button', { name: 'Send ansøgning' }),
			).toBeNull()
		}
	})
}

for (const [description, expectedRequest] of [
	['  ', false],
	['  Jeg vil gerne levere mad. ', true],
]) {
	test(`delivery-agent-application: submission with description ${JSON.stringify(description)}`, async () => {
		const submit = vi.fn(() =>
			Response.json({ id: 8, status: 'PENDING' }, { status: 201 }),
		)
		stubRouteRequests(
			{
				[`GET ${APPLICATIONS}/latest`]: () =>
					new Response(null, { status: 204 }),
				[`POST ${APPLICATIONS}`]: submit,
			},
			'CUSTOMER',
		)
		renderRoutes(
			[
				{
					path: DELIVERY_AGENT_APPLICATION_PATH,
					element: <DeliveryAgentApplicationPage />,
				},
			],
			DELIVERY_AGENT_APPLICATION_PATH,
		)

		fireEvent.change(await screen.findByLabelText('Titel'), {
			target: { value: '  Leveringsbud ' },
		})
		fireEvent.change(screen.getByLabelText('Beskrivelse'), {
			target: { value: description },
		})
		fireEvent.click(screen.getByRole('button', { name: 'Send ansøgning' }))

		if (expectedRequest) {
			expect(
				await screen.findByText('Vi har modtaget din ansøgning.'),
			).toBeVisible()
			expect(submit).toHaveBeenCalledOnce()
			expect(JSON.parse(submit.mock.calls[0][0].body)).toEqual({
				title: 'Leveringsbud',
				description: 'Jeg vil gerne levere mad.',
			})
			expect(submit.mock.calls[0][0].headers.Authorization).toBe(
				'Bearer token',
			)
		} else {
			expect(await screen.findByRole('alert')).toBeVisible()
			expect(submit).not.toHaveBeenCalled()
		}
	})
}
