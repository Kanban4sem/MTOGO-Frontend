import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	getCustomerOrder,
	getCustomerOrders,
} from '@/shared/services/customerOrderService.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import {
	ORDERS_PAGE_PARAMETER,
	getCustomerOrdersPath,
} from '@/shared/data/paths.js'
import { readPageNumber } from '@/shared/utils/orderPages.js'

export function useCustomerOrders(orderId) {
	const loadOrders = useCallback(
		(signal) =>
			orderId === undefined
				? getCustomerOrders(signal)
				: getCustomerOrder(orderId, signal),
		[orderId],
	)
	return useRequest(loadOrders)
}

// An order opened without the list's page in its address goes back to page 1.
export function useBackToOrdersPath() {
	const [searchParams] = useSearchParams()
	return getCustomerOrdersPath(
		readPageNumber(searchParams.get(ORDERS_PAGE_PARAMETER)),
	)
}
