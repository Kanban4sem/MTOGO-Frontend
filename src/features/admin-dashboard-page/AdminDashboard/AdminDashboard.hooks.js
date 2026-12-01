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
	} = useRequest(loadDashboard)

	return { days, selectPeriod, dashboard, isLoading, error, reload }
}
