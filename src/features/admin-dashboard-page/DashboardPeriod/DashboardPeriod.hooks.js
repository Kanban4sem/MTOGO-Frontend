import { useSearchParams } from 'react-router-dom'
import { ADMIN_PERIOD_PARAMETER } from '@/shared/data/paths.js'
import { readPeriod } from '@/features/admin-dashboard-page/DashboardPeriod/dashboardPeriod.js'

// Choosing a period replaces the history entry, so Back leaves the page rather than stepping through periods.
export function useDashboardPeriod() {
	const [searchParams, setSearchParams] = useSearchParams()
	const days = readPeriod(searchParams.get(ADMIN_PERIOD_PARAMETER))

	function selectPeriod(nextDays) {
		setSearchParams(
			(current) => {
				const next = new URLSearchParams(current)
				next.set(ADMIN_PERIOD_PARAMETER, String(nextDays))
				return next
			},
			{ replace: true },
		)
	}

	return { days, selectPeriod }
}
