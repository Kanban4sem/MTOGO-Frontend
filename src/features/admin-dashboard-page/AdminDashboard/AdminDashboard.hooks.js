import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useRequest } from '@/shared/hooks/useRequest.js'
import {
	PERIOD_PARAMETER,
	readPeriod,
} from '@/features/admin-dashboard-page/AdminDashboard/dashboardPeriod.js'
import { getAdminDashboard } from '@/features/admin-dashboard-page/services/adminDashboardService.js'

export function useAdminDashboard() {
	const [searchParams, setSearchParams] = useSearchParams()
	const days = readPeriod(searchParams.get(PERIOD_PARAMETER))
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

	function selectPeriod(nextDays) {
		setSearchParams(
			(current) => {
				const next = new URLSearchParams(current)
				next.set(PERIOD_PARAMETER, String(nextDays))
				return next
			},
			{ replace: true },
		)
	}

	return { days, selectPeriod, dashboard, isLoading, error, reload }
}
