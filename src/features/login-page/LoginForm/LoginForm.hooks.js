import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
	ADMIN_PATH,
	DASHBOARD_PATH,
	RESTAURANT_ORDERS_PATH,
} from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useMaintenance } from '@/shared/hooks/useMaintenance.js'
import { useNotification } from '@/shared/hooks/useNotification.js'
import { getAuthErrorMessage } from '@/shared/utils/authErrors.js'

const LANDING_BY_ROLE = new Map([
	[USER_ROLES.ADMIN, ADMIN_PATH],
	[USER_ROLES.DELIVERY_AGENT, DASHBOARD_PATH],
	[USER_ROLES.RESTAURANT, RESTAURANT_ORDERS_PATH],
])

// Only paths inside the app, so a crafted link can't send the user to another site after login.
function getReturnAddress(returnTo, role) {
	return typeof returnTo === 'string' &&
		returnTo.startsWith('/') &&
		!returnTo.startsWith('//')
		? returnTo
		: (LANDING_BY_ROLE.get(role) ?? '/')
}

export function useLogin() {
	const { login } = useAuth()
	const { state: navigation } = useLocation()
	const navigate = useNavigate()
	const notify = useNotification()
	const { recordPause } = useMaintenance()
	const [isSubmitting, setIsSubmitting] = useState(false)

	async function submitLogin(event) {
		event.preventDefault()
		if (isSubmitting) return
		const fields = new FormData(event.currentTarget)
		setIsSubmitting(true)
		try {
			const user = await login({
				email: fields.get('email').trim(),
				password: fields.get('password'),
			})
			await navigate(getReturnAddress(navigation?.returnTo, user.role), {
				replace: true,
			})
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

	return {
		isSubmitting,
		submitLogin,
		// Passed on to register and back, so the user still returns to where they came from.
		returnTo: navigation?.returnTo,
		sessionExpired: navigation?.sessionExpired === true,
		initialEmail: navigation?.email ?? '',
	}
}
