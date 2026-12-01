import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import { getOrderStatusName } from '@/shared/data/orderStatus.js'
import { translate } from '@/shared/i18n/translate.js'
import messages from '@/features/restaurant-orders-page/messages.json'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	useNotification,
	useRequestErrorNotification,
} from '@/shared/hooks/useNotification.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { ORDERS_PAGE_PARAMETER } from '@/shared/data/paths.js'
import {
	getRestaurantOrders,
	updateRestaurantOrderStatus,
} from '@/features/restaurant-orders-page/services/restaurantOrderService.js'

export function useRestaurantOrders() {
	const {
		data: orders,
		isLoading,
		error,
		reload,
		updateData,
	} = useRequest(getRestaurantOrders)
	useRequestErrorNotification(error, (language) =>
		translate(messages, language, 'ordersFailed', {
			message: getRequestErrorMessage(error, language),
		}),
	)
	const [pendingOrderId, setPendingOrderId] = useState(null)
	const notify = useNotification()

	async function changeStatus(orderId, status) {
		setPendingOrderId(orderId)
		try {
			const order = await updateRestaurantOrderStatus(orderId, status)
			updateData((currentOrders) =>
				currentOrders.map((current) =>
					current.id === order.id ? order : current,
				),
			)
			notify(
				(language) =>
					translate(messages, language, 'orderStatus', {
						id: order.id,
						statusName: getOrderStatusName(order, language),
					}),
				'success',
			)
		} catch (error) {
			if (error.status === 404 || error.status === 409) {
				reload()
				notify(
					(language) => translate(messages, language, 'orderChanged'),
					'warning',
				)
			} else if (error.status !== 401) {
				notify(
					(language) => getRequestErrorMessage(error, language),
					'error',
				)
			}
		} finally {
			setPendingOrderId(null)
		}
	}

	return {
		orders,
		isLoading,
		error,
		pendingOrderId,
		changeStatus,
		refreshOrders: reload,
	}
}

const ORDER_STATUS_PARAMETER = 'status'

// The filter is kept in the address, so a refresh shows the same orders. A filter is one of the statuses
// in the list, so an unknown one, or one whose last order has moved on, shows every order.
// Choosing a filter replaces the history entry, so Back leaves the page rather than stepping through filters.
export function useOrderStatusFilter(statuses, isLoaded) {
	const [searchParams, setSearchParams] = useSearchParams()
	const statusParameter = searchParams.get(ORDER_STATUS_PARAMETER)
	const status = statuses.includes(statusParameter) ? statusParameter : null

	const setAddressStatus = useCallback(
		(nextStatus) =>
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current)
					if (nextStatus === null) next.delete(ORDER_STATUS_PARAMETER)
					else next.set(ORDER_STATUS_PARAMETER, nextStatus)
					next.delete(ORDERS_PAGE_PARAMETER)
					return next
				},
				{ replace: true },
			),
		[setSearchParams],
	)

	// Before the orders load there are no statuses, so the address is only corrected afterwards.
	useEffect(() => {
		if (isLoaded && statusParameter !== status) setAddressStatus(status)
	}, [isLoaded, statusParameter, status, setAddressStatus])

	return { status, selectStatus: setAddressStatus }
}
