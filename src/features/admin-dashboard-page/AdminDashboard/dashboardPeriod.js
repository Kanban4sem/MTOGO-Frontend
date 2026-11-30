// The periods the admin can pick, in days. The backend takes any whole number from 1 to 365,
// but the dashboard only offers these, so a link always shows one of them.
export const PERIODS = [
	{ days: 1, labelKey: 'day' },
	{ days: 7, labelKey: 'week' },
	{ days: 30, labelKey: 'month' },
	{ days: 90, labelKey: 'quarter' },
	{ days: 182, labelKey: 'halfYear' },
	{ days: 365, labelKey: 'year' },
]

export const DEFAULT_PERIOD = 7

export const PERIOD_PARAMETER = 'days'

export function readPeriod(days) {
	const period = PERIODS.find((option) => String(option.days) === days)
	return period?.days ?? DEFAULT_PERIOD
}
