import { translate } from '@/shared/i18n/translate.js'
import messages from '@/shared/hooks/useLogout.messages.json'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useNotification } from '@/shared/hooks/useNotification.js'
import { withErrorReference } from '@/shared/utils/errorReference.js'

export function useLogout() {
	const { isLoggingOut, logout: endSession } = useAuth()
	const notify = useNotification()
	const navigate = useNavigate()

	async function logout() {
		if (isLoggingOut) return
		try {
			await endSession(() =>
				navigate('/', { replace: true, flushSync: true }),
			)
			notify(
				(language) => translate(messages, language, 'loggedOut'),
				'success',
			)
		} catch (error) {
			notify(
				(language) =>
					withErrorReference(
						translate(messages, language, 'logoutUnconfirmed'),
						error,
						language,
					),
				'warning',
			)
		}
	}

	return { isLoggingOut, logout }
}
