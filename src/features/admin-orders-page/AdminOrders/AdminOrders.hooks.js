import { useCallback, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getAdminOrdersPath } from '@/shared/data/paths.js'
import { ORDER_STATUS } from '@/shared/data/orderStatus.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { getAdminOrders } from '@/features/admin-orders-page/services/adminOrderService.js'

const MAX_PAGE = 2_147_483_647
const MAX_RESTAURANT_ID = 9_223_372_036_854_775_807n

export function useAdminOrders() {
	const [query] = useSearchParams()
	const navigate = useNavigate()
	const requestedPage = query.get('page')
	const requestedRestaurant = query.get('restaurantId')
	const requestedStatus = query.get('status')
	const page =
		/^[1-9]\d{0,9}$/.test(requestedPage) &&
		Number(requestedPage) <= MAX_PAGE
			? Number(requestedPage)
			: 1
	const restaurantId =
		/^[1-9]\d{0,18}$/.test(requestedRestaurant) &&
		BigInt(requestedRestaurant) <= MAX_RESTAURANT_ID
			? requestedRestaurant
			: ''
	const status = Object.hasOwn(ORDER_STATUS, requestedStatus)
		? requestedStatus
		: ''

	const loadOrders = useCallback(
		(signal) => getAdminOrders({ page, restaurantId, status }, signal),
		[page, restaurantId, status],
	)
	const { data: orders, error, isLoading, reload } = useRequest(loadOrders)
	const lastPage = Math.max(1, orders?.totalPages ?? page)
	const correctedPath =
		page > lastPage
			? getAdminOrdersPath({ restaurantId, status, page: lastPage })
			: null

	useEffect(() => {
		if (correctedPath) void navigate(correctedPath, { replace: true })
	}, [correctedPath, navigate])

	function changeFilters(filters) {
		void navigate(getAdminOrdersPath({ restaurantId, status, ...filters }))
	}

	function goToPage(nextPage) {
		void navigate(
			getAdminOrdersPath({ restaurantId, status, page: nextPage }),
		)
	}

	return {
		orders,
		page,
		restaurantId,
		status,
		error,
		isLoading: isLoading || correctedPath !== null,
		reload,
		changeFilters,
		goToPage,
	}
}
