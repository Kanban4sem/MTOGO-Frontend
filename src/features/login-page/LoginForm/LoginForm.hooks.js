import { useState } from 'react'
import { matchPath, useLocation, useNavigate } from 'react-router-dom'
import {
	ADMIN_PATH,
	APPLICATION_NOTIFICATION_ROUTE,
	CHECKOUT_PATH,
	CUSTOMER_ORDER_ROUTE,
	CUSTOMER_ORDERS_PATH,
	CUSTOMER_SETTINGS_PATH,
	DASHBOARD_PATH,
	DELIVERY_AGENT_APPLICATION_PATH,
	ORDER_CONFIRMATION_ROUTE,
	PROFILE_PATH,
	RESTAURANT_DASHBOARD_PATH,
	SUPPORT_CONVERSATION_ROUTE,
	SUPPORT_PATH,
} from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useMaintenance } from '@/shared/hooks/useMaintenance.js'
import { useNotification } from '@/shared/hooks/useNotification.js'
import { getAuthErrorMessage } from '@/shared/utils/authErrors.js'

const LANDING_BY_ROLE = new Map([
	[USER_ROLES.ADMIN, ADMIN_PATH],
	[USER_ROLES.DELIVERY_AGENT, DASHBOARD_PATH],
	[USER_ROLES.RESTAURANT, RESTAURANT_DASHBOARD_PATH],
])

const CUSTOMER_RETURN_ROUTES = [
	APPLICATION_NOTIFICATION_ROUTE,
	CHECKOUT_PATH,
	CUSTOMER_ORDER_ROUTE,
	CUSTOMER_ORDERS_PATH,
	CUSTOMER_SETTINGS_PATH,
	ORDER_CONFIRMATION_ROUTE,
]

function getReturnAddress(returnTo, role, roleWasSelected) {
	const landing = LANDING_BY_ROLE.get(role) ?? '/'
	if (
		typeof returnTo !== 'string' ||
		!returnTo.startsWith('/') ||
		returnTo.startsWith('//') ||
		returnTo.includes('\\')
	) {
		return landing
	}

	const address = URL.parse(returnTo, window.location.origin)
	if (
		address?.origin !== window.location.origin ||
		address.pathname.startsWith('//')
	) {
		return landing
	}
	const { pathname, search, hash } = address
	const destination = `${pathname}${search}${hash}`
	if (
		!roleWasSelected ||
		matchPath(DELIVERY_AGENT_APPLICATION_PATH, pathname) ||
		matchPath(SUPPORT_PATH, pathname) ||
		matchPath(SUPPORT_CONVERSATION_ROUTE, pathname)
	) {
		return destination
	}
	const permittedRoutes =
		role === USER_ROLES.DELIVERY_AGENT
			? [PROFILE_PATH, `${DASHBOARD_PATH}/*`]
			: role === USER_ROLES.RESTAURANT
				? [PROFILE_PATH, '/restaurant/*']
				: [PROFILE_PATH, ...CUSTOMER_RETURN_ROUTES]
	return permittedRoutes.some((route) => matchPath(route, pathname))
		? destination
		: landing
}

export function useLogin() {
	const { login, loginAsRole } = useAuth()
	const { state: navigation } = useLocation()
	const navigate = useNavigate()
	const notify = useNotification()
	const { recordPause } = useMaintenance()
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [roleSelection, setRoleSelection] = useState(null)
	const [roleSelectionError, setRoleSelectionError] = useState(null)

	async function submitLogin(event) {
		event.preventDefault()
		if (isSubmitting) return
		const fields = new FormData(event.currentTarget)
		setIsSubmitting(true)
		setRoleSelectionError(null)
		try {
			const session = await login({
				email: fields.get('email').trim(),
				password: fields.get('password'),
			})
			if (!session) return
			if (session.roleSelectionToken) {
				setRoleSelection(session)
			} else {
				await navigate(
					getReturnAddress(navigation?.returnTo, session.user.role),
					{ replace: true },
				)
			}
		} catch (error) {
			if (!recordPause(error))
				notify(
					(language) => getAuthErrorMessage(error, language),
					'error',
				)
		} finally {
			setIsSubmitting(false)
		}
	}

	async function chooseRole(role) {
		if (!roleSelection.roles.includes(role) || isSubmitting) return
		setIsSubmitting(true)
		setRoleSelectionError(null)
		try {
			const session = await loginAsRole({
				role,
				roleSelectionToken: roleSelection.roleSelectionToken,
			})
			if (session) {
				await navigate(
					getReturnAddress(
						navigation?.returnTo,
						session.user.role,
						true,
					),
					{ replace: true },
				)
			}
		} catch (error) {
			if (error.status === 401) setRoleSelection(null)
			if (!recordPause(error)) setRoleSelectionError(error)
		} finally {
			setIsSubmitting(false)
		}
	}

	function cancelRoleSelection() {
		setRoleSelection(null)
		setRoleSelectionError(null)
	}

	return {
		isSubmitting,
		submitLogin,
		roleSelection,
		roleSelectionError,
		chooseRole,
		cancelRoleSelection,
		// Passed on to register and back, so the user still returns to where they came from.
		returnTo: navigation?.returnTo,
		sessionExpired: navigation?.sessionExpired === true,
		initialEmail: navigation?.email ?? '',
	}
}
