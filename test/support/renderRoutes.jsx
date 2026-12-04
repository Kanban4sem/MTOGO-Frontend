import { render } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { vi } from 'vitest'
import { AuthProvider } from '@/shared/context/AuthProvider.jsx'
import { BasketProvider } from '@/shared/context/BasketProvider.jsx'
import { MaintenanceProvider } from '@/shared/context/MaintenanceProvider.jsx'
import { NotificationProvider } from '@/shared/context/NotificationProvider.jsx'
import LanguageProvider from '@/shared/i18n/LanguageProvider.jsx'
import { ACCESS_TOKEN_KEY } from '@/shared/utils/authSession.js'
import { userWithRole } from './users.js'

export function stubRouteRequests(responses = {}, signedInRole) {
	const requests = {
		'GET /v1/support-conversations': () =>
			Response.json({ items: [], page: 1, totalPages: 0 }),
		'GET /v1/maintenance': () => Response.json([]),
		'GET /v1/customer/orders/notifications': () => Response.json([]),
		'GET /v1/customer/delivery-agent-applications/notifications': () =>
			Response.json([]),
		...responses,
	}
	if (signedInRole) {
		localStorage.setItem(ACCESS_TOKEN_KEY, 'token')
		requests['GET /v1/users/me'] = () =>
			Response.json(userWithRole(signedInRole))
	}
	vi.stubGlobal('scrollTo', vi.fn())
	vi.stubGlobal('fetch', (url, options) => {
		const { pathname } = new URL(url, window.location.origin)
		const request = `${options?.method ?? 'GET'} ${pathname}`
		if (!Object.hasOwn(requests, request))
			throw new Error(`Unexpected request: ${request}`)
		return Promise.resolve(requests[request](options))
	})
}

export function renderRoutes(routes, entry) {
	const router = createMemoryRouter(routes, { initialEntries: [entry] })
	return renderWithProviders(<RouterProvider router={router} />)
}

export function renderWithProviders(children) {
	return render(
		<LanguageProvider>
			<HelmetProvider>
				<MaintenanceProvider>
					<AuthProvider>
						<NotificationProvider>
							<BasketProvider>{children}</BasketProvider>
						</NotificationProvider>
					</AuthProvider>
				</MaintenanceProvider>
			</HelmetProvider>
		</LanguageProvider>,
	)
}
