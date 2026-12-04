import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import LoginPage from '@/app/pages/LoginPage.jsx'
import RegisterPage from '@/app/pages/RegisterPage.jsx'
import { DELIVERY_AGENT_APPLICATION_PATH } from '@/shared/data/paths.js'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'
import { userWithRole } from './support/users.js'

const LANDINGS = [
	['DELIVERY_AGENT', undefined, '/dashboard'],
	['RESTAURANT', undefined, '/restaurant/dashboard'],
	['ADMIN', undefined, '/admin'],
	['CUSTOMER', undefined, '/'],
	['CUSTOMER', '/checkout?source=basket', '/checkout'],
	['DELIVERY_AGENT', '//example.org', '/dashboard'],
]

for (const [role, returnTo, destination] of LANDINGS) {
	test(`login-flow: ${role} with return address ${returnTo} lands at ${destination}`, async () => {
		stubRouteRequests({
			'POST /v1/users/login': () =>
				Response.json({
					accessToken: 'token',
					user: userWithRole(role),
				}),
		})
		renderRoutes(
			[
				{ path: '/login', element: <LoginPage /> },
				{ path: destination, element: <h1>Signed-in destination</h1> },
			],
			{ pathname: '/login', state: { returnTo } },
		)

		fireEvent.change(await screen.findByLabelText('Email'), {
			target: { value: 'test@mtogo.dk' },
		})
		fireEvent.change(screen.getByLabelText('Password'), {
			target: { value: 'password' },
		})
		fireEvent.click(screen.getByRole('button', { name: 'Log ind' }))

		expect(
			await screen.findByRole('heading', {
				name: 'Signed-in destination',
			}),
		).toBeVisible()
	})
}

const WARNINGS = [
	[undefined, false, 'da', null],
	[
		'/checkout?source=basket',
		false,
		'da',
		'Log venligst ind for at bestille.',
	],
	['/checkout', false, 'en', 'Please log in to place an order.'],
	[
		DELIVERY_AGENT_APPLICATION_PATH,
		false,
		'da',
		'Log ind for at blive leveringsbud.',
	],
	[
		DELIVERY_AGENT_APPLICATION_PATH,
		false,
		'en',
		'Log in to become a delivery agent.',
	],
	['/checkout', true, 'da', 'Din session er udløbet. Log ind igen.'],
]

for (const [returnTo, sessionExpired, language, warning] of WARNINGS) {
	test(`login-flow: ${language} warning for ${returnTo}, expired ${sessionExpired}`, async () => {
		localStorage.setItem('mtogo:language', language)
		stubRouteRequests()
		renderRoutes(
			[
				{ path: '/login', element: <LoginPage /> },
				{ path: '/register', element: <RegisterPage /> },
			],
			{ pathname: '/login', state: { returnTo, sessionExpired } },
		)
		const register = await screen.findByRole('link', {
			name: /opret en konto|create an account/i,
		})
		if (warning) expect(await screen.findByText(warning)).toBeVisible()
		else
			expect(
				screen.queryByText('Log venligst ind for at bestille.'),
			).toBeNull()
		expect(
			screen.queryByRole('button', { name: /sprog|language/i }),
		).toBeNull()

		fireEvent.click(register)
		expect(
			await screen.findByRole('heading', { level: 1 }),
		).toHaveTextContent(language === 'da' ? /opret/i : /create/i)
		expect(
			screen.queryByRole('button', { name: /sprog|language/i }),
		).toBeNull()
	})
}
