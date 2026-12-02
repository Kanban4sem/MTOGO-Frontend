import {
	getCurrentUser,
	loginUser,
	logoutUser,
	registerUser,
	selectLoginRole,
	updateCurrentUser,
} from '@/api/endpoints/users.js'
import {
	ACCESS_TOKEN_KEY,
	clearAuthSession,
} from '@/shared/utils/authSession.js'

export function registerAccount(registration) {
	return registerUser(registration)
}

export function getSignedInUser(signal) {
	return getCurrentUser(signal)
}

export function updateCustomerProfile(profile, signal) {
	return updateCurrentUser(profile, signal)
}

export function login(credentials) {
	return loginUser(credentials)
}

export function loginAsRole(selection) {
	return selectLoginRole(selection)
}

export function saveAccessToken(accessToken) {
	localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
}

export async function logout() {
	try {
		await logoutUser()
	} catch (error) {
		if (error.status !== 401) throw error
	} finally {
		clearAuthSession()
	}
}
