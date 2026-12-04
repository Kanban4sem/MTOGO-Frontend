import { useState } from 'react'
import { translate } from '@/shared/i18n/translate.js'
import messages from '@/features/restaurant-profile-page/messages.json'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useNotification } from '@/shared/hooks/useNotification.js'
import {
	getRestaurantProfile,
	saveOrderAcceptance,
	saveRestaurantActivation,
	saveRestaurantName,
} from '@/features/restaurant-profile-page/services/restaurantManagementService.js'

export function useRestaurantProfile() {
	const request = useRequest(getRestaurantProfile)
	const [pending, setPending] = useState(false)
	const [failure, setFailure] = useState(null)
	const notify = useNotification()

	async function update(save, successKey, value) {
		setPending(true)
		setFailure(null)
		try {
			const profile = await save(value)
			request.updateData(() => profile)
			notify(
				(language) => translate(messages, language, successKey),
				'success',
			)
			return profile
		} catch (error) {
			if (error.status === 409 && save === saveRestaurantActivation)
				request.reload()
			if (error.status !== 401) setFailure(error)
			return null
		} finally {
			setPending(false)
		}
	}

	return {
		...request,
		pending,
		failure,
		saveName: (name) => update(saveRestaurantName, 'nameSaved', name),
		saveOrderAcceptance: (acceptsOrders) =>
			update(saveOrderAcceptance, 'ordersSaved', acceptsOrders),
		saveActivation: (active) =>
			update(
				saveRestaurantActivation,
				active ? 'restaurantReactivated' : 'restaurantDeactivated',
				active,
			),
	}
}
