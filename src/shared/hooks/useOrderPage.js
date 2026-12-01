import { useCallback, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ORDERS_PAGE_PARAMETER } from '@/shared/data/paths.js'
import {
	countOrderPages,
	getOrderPage,
	readPageNumber,
} from '@/shared/utils/orderPages.js'

// Page 1 is a list's default, so its address has no page.
function toPageParameter(pageNumber) {
	return pageNumber === 1 ? null : String(pageNumber)
}

// Call it only once the orders have loaded, or the address loses its page while the list is empty.
// Turning a page replaces the history entry, so Back leaves the list rather than stepping through pages.
export function useOrderPage(orders) {
	const [searchParams, setSearchParams] = useSearchParams()
	const pageParameter = searchParams.get(ORDERS_PAGE_PARAMETER)
	const pageCount = countOrderPages(orders)
	const pageNumber = readPageNumber(pageParameter, pageCount)
	const addressPage = toPageParameter(pageNumber)

	const setAddressPage = useCallback(
		(page) =>
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current)
					if (page === null) next.delete(ORDERS_PAGE_PARAMETER)
					else next.set(ORDERS_PAGE_PARAMETER, page)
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
