import { useCallback } from 'react'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useDashboardPeriod } from '@/features/admin-dashboard-page/DashboardPeriod/DashboardPeriod.hooks.js'
import { getAdminDashboard } from '@/features/admin-dashboard-page/services/adminDashboardService.js'

export function useAdminDashboard() {
	const { days, selectPeriod } = useDashboardPeriod()
	const loadDashboard = useCallback(
		(signal) => getAdminDashboard(days, signal),
		[days],
	)
	const {
		data: dashboard,
		isLoading,
		error,
		reload,
		updateData,
	} = useRequest(loadDashboard)

	function markRestaurantDeactivated(restaurantId) {
		updateData((current) => ({
			...current,
			restaurants: current.restaurants.map((restaurant) =>
				restaurant.id === restaurantId
					? {
							...restaurant,
							activation: 'DEACTIVATED_BY_ADMIN',
							acceptsOrders: false,
						}
					: restaurant,
			),
		}))
	}

	return {
		days,
		selectPeriod,
		dashboard,
		isLoading,
		error,
		reload,
		markRestaurantDeactivated,
	}
}
