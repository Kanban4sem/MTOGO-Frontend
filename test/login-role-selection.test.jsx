import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import DeliveryAgentApplicationPage from '@/app/pages/DeliveryAgentApplicationPage.jsx'
import LoginPage from '@/app/pages/LoginPage.jsx'
import { DELIVERY_AGENT_APPLICATION_PATH } from '@/shared/data/paths.js'
import { ACCESS_TOKEN_KEY } from '@/shared/utils/authSession.js'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'
import { userWithRole } from './support/users.js'

const CHALLENGE = {
	roleSelectionToken: 'challenge',
	roles: ['CUSTOMER', 'DELIVERY_AGENT'],
}

const ROLE_LANDINGS = [
	['Kunde', 'CUSTOMER', undefined, '/'],
	[
		'Kunde',
		'CUSTOMER',
		DELIVERY_AGENT_APPLICATION_PATH,
		DELIVERY_AGENT_APPLICATION_PATH,
	],
	['Leveringsbud', 'DELIVERY_AGENT', DELIVERY_AGENT_APPLICATION_PATH, '/'],
	[
		'Leveringsbud',
		'DELIVERY_AGENT',
		'/dashboard/orders?page=2',
		'/dashboard/orders',
	],
	['Kunde', 'CUSTOMER', '/dashboard/orders', '/'],
	['Kunde', 'CUSTOMER', '/support/21', '/support/21'],
	['Leveringsbud', 'DELIVERY_AGENT', '/support', '/support'],
]

async function submitLogin() {
	fireEvent.change(await screen.findByLabelText('Email'), {
		target: { value: 'test@mtogo.dk' },
	})
	fireEvent.change(screen.getByLabelText('Password'), {
		target: { value: 'password' },
	})
	fireEvent.click(screen.getByRole('button', { name: 'Log ind' }))
	await screen.findByRole('heading', { name: 'Vælg rolle' })
}

for (const [label, role, returnTo, destination] of ROLE_LANDINGS) {
	test(`login-role-selection: ${role} with return address ${returnTo} lands at ${destination}`, async () => {
		const deniedApplication =
			returnTo === DELIVERY_AGENT_APPLICATION_PATH &&
			role === 'DELIVERY_AGENT'
		const choose = vi.fn(() =>
			Response.json({
				accessToken: 'role-session',
				user: userWithRole(role),
			}),
		)
		stubRouteRequests({
			'POST /v1/users/login': () => Response.json(CHALLENGE),
			'POST /v1/users/login/role': choose,
		})
		renderRoutes(
			[
				{ path: '/login', element: <LoginPage /> },
				{ path: destination, element: <h1>Signed-in destination</h1> },
				...(deniedApplication
					? [
							{
								path: returnTo,
								element: <DeliveryAgentApplicationPage />,
							},
						]
					: []),
			],
			{ pathname: '/login', state: { returnTo } },
		)
		await submitLogin()
		expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBeNull()
		expect(screen.queryByLabelText('Password')).toBeNull()

		fireEvent.click(screen.getByRole('button', { name: label }))

		expect(
			await screen.findByRole('heading', {
				name: 'Signed-in destination',
			}),
		).toBeVisible()
		if (deniedApplication) {
			expect(
				await screen.findByText(
					'Du kan ikke ansøge om at blive leveringsbud med din nuværende rolle.',
				),
			).toBeVisible()
		}
		expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBe('role-session')
		expect(JSON.parse(choose.mock.calls[0][0].body)).toEqual({
			role,
			roleSelectionToken: 'challenge',
		})
	})
}

test('login-role-selection: an expired challenge returns to login without a session', async () => {
	stubRouteRequests({
		'POST /v1/users/login': () => Response.json(CHALLENGE),
		'POST /v1/users/login/role': () =>
			Response.json({ status: 401 }, { status: 401 }),
	})
	renderRoutes([{ path: '/login', element: <LoginPage /> }], '/login')
	await submitLogin()
	fireEvent.click(screen.getByRole('button', { name: 'Kunde' }))
	expect(await screen.findByRole('alert')).toHaveTextContent(
		'Rollevalget er udløbet.',
	)
	expect(await screen.findByLabelText('Password')).toBeVisible()
	expect(localStorage.getItem(ACCESS_TOKEN_KEY)).toBeNull()
})
