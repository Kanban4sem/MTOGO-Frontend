import { useCallback, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	getCustomerOrder,
	getCustomerOrders,
} from '@/shared/services/customerOrderService.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import {
	CUSTOMER_ORDERS_PAGE_PARAMETER,
	getCustomerOrdersPath,
} from '@/shared/data/paths.js'
import {
	countOrderPages,
	getOrderPage,
	readPageNumber,
} from '@/features/customer-orders-page/CustomerOrders/orderPages.js'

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

// Page 1 is the list's default, so its address has no page.
function toPageParameter(pageNumber) {
	return pageNumber === 1 ? null : String(pageNumber)
}

// Turning a page replaces the history entry, so Back leaves the list rather than stepping through pages.
export function useOrderPage(orders) {
	const [searchParams, setSearchParams] = useSearchParams()
	const pageParameter = searchParams.get(CUSTOMER_ORDERS_PAGE_PARAMETER)
	const pageCount = countOrderPages(orders)
	const pageNumber = readPageNumber(pageParameter, pageCount)
	const addressPage = toPageParameter(pageNumber)

	const setAddressPage = useCallback(
		(page) =>
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current)
					if (page === null)
						next.delete(CUSTOMER_ORDERS_PAGE_PARAMETER)
					else next.set(CUSTOMER_ORDERS_PAGE_PARAMETER, page)
					return next
				},
				{ replace: true },
			),
		[setSearchParams],
	)

	// A hand-edited or stale page is corrected in the address, so the address names the page shown.
	useEffect(() => {
		if (pageParameter !== addressPage) setAddressPage(addressPage)
	}, [pageParameter, addressPage, setAddressPage])

	function goToPage(nextPageNumber) {
		setAddressPage(toPageParameter(nextPageNumber))
		window.scrollTo({ top: 0 })
	}

	return {
		pageOrders: getOrderPage(orders, pageNumber),
		pageNumber,
		pageCount,
		goToPage,
	}
}

// An order opened without the list's page in its address goes back to page 1.
export function useBackToOrdersPath() {
	const [searchParams] = useSearchParams()
	return getCustomerOrdersPath(
		readPageNumber(searchParams.get(CUSTOMER_ORDERS_PAGE_PARAMETER)),
	)
}
