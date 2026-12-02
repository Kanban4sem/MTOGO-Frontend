import { render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { client } from '@/api/client.js'
import ProtectedRoute from '@/app/routes/ProtectedRoute.jsx'
import guardMessages from '@/app/routes/ProtectedRoute.messages.json'
import { AuthProvider } from '@/shared/context/AuthProvider.jsx'
import LanguageProvider from '@/shared/i18n/LanguageProvider.jsx'
import { ACCESS_TOKEN_KEY } from '@/shared/utils/authSession.js'
import { rowValue } from './support/tables.js'
import { userWithRole } from './support/users.js'

const GUARDED_ADDRESS = '/guarded?days=30'
const CHECKING_LOGIN = guardMessages.da.checkingLogin
const ACCESS_DENIED = guardMessages.da.accessDenied

// The session, the role the page requires, the signed-in user's role, and what the visitor sees.
const ROUTE_GUARD = [
	['R1', 'restore pending', undefined, undefined, 'checking login'],
	['R2', 'no token', undefined, undefined, 'login'],
	['R3', 'no token', 'CUSTOMER', undefined, 'login'],
	['R4', 'expired', 'CUSTOMER', 'CUSTOMER', 'login, session expired'],
	['R5', 'signed in', undefined, 'RESTAURANT', 'page'],
	['R6', 'signed in', 'CUSTOMER', 'CUSTOMER', 'page'],
	['R7', 'signed in', 'CUSTOMER', 'ADMIN', 'denied'],
	['R8', 'signed in', 'ADMIN', 'RESTAURANT', 'denied'],
]

function jsonResponse(status, body) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' },
	})
}

// Only the network is stubbed: the real AuthProvider restores the user from GET /v1/users/me.
function stubSession(session, userRole) {
	if (session === 'no token') return
	localStorage.setItem(ACCESS_TOKEN_KEY, 'token')
	vi.stubGlobal(
		'fetch',
		vi.fn((url) => {
			if (session === 'restore pending') return new Promise(() => {})
			if (url === '/v1/users/me') {
				return Promise.resolve(
					jsonResponse(200, userWithRole(userRole)),
				)
			}
			return Promise.resolve(
				jsonResponse(401, { status: 401, detail: 'Token expired' }),
			)
		}),
	)
}

function LoginStandIn() {
	const { state } = useLocation()
	return <output aria-label="login state">{JSON.stringify(state)}</output>
}

// When the session has expired, the page's own request gets the 401, as a real page's would.
function GuardedPage({ loadsWithExpiredSession }) {
	useEffect(() => {
		if (loadsWithExpiredSession) client('/orders').catch(() => {})
	}, [loadsWithExpiredSession])
	return <p>Guarded page</p>
}

function DeniedLayoutStandIn({ children }) {
	return <section aria-label="denied layout">{children}</section>
}

function renderGuardedPage(session, requiredRole) {
	render(
		<LanguageProvider>
			<AuthProvider>
				<MemoryRouter initialEntries={[GUARDED_ADDRESS]}>
					<Routes>
						<Route path="/login" element={<LoginStandIn />} />
						<Route
							path="/guarded"
							element={
								<ProtectedRoute
									requiredRole={requiredRole}
									deniedLayout={DeniedLayoutStandIn}
								>
									<GuardedPage
										loadsWithExpiredSession={
											session === 'expired'
										}
									/>
								</ProtectedRoute>
							}
						/>
					</Routes>
				</MemoryRouter>
			</AuthProvider>
		</LanguageProvider>,
	)
}

async function expectLogin(sessionExpired) {
	const loginState = await screen.findByRole('status', {
		name: 'login state',
	})
	expect(JSON.parse(loginState.textContent)).toEqual({
		returnTo: GUARDED_ADDRESS,
		sessionExpired,
	})
	expect(screen.queryByText('Guarded page')).not.toBeInTheDocument()
}

// What the visitor sees, checked after the guarded page is rendered.
const OUTCOMES = {
	'checking login': () => {
		expect(screen.getByText(CHECKING_LOGIN)).toBeInTheDocument()
		expect(screen.queryByText('Guarded page')).not.toBeInTheDocument()
		expect(
			screen.queryByRole('status', { name: 'login state' }),
		).not.toBeInTheDocument()
	},
	login: () => expectLogin(false),
	'login, session expired': () => expectLogin(true),
	page: async () => {
		expect(await screen.findByText('Guarded page')).toBeInTheDocument()
	},
	denied: async () => {
		const deniedLayout = await screen.findByRole('region', {
			name: 'denied layout',
		})
		expect(deniedLayout).toHaveTextContent(ACCESS_DENIED)
		expect(screen.queryByText('Guarded page')).not.toBeInTheDocument()
	},
}

for (const [rule, session, requiredRole, userRole, expected] of ROUTE_GUARD) {
	test(`route-guard: ${rule} ${session}, requires ${requiredRole ?? 'no role'}, user ${userRole ?? '-'} sees ${expected}`, async () => {
		stubSession(session, userRole)
		renderGuardedPage(session, requiredRole)

		await rowValue(OUTCOMES, expected)()
	})
}
