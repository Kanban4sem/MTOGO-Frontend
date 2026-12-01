import messages from '@/features/admin-dashboard-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import SubNavBar from '@/shared/components/SubNavBar/SubNavBar.jsx'
import { PERIODS } from '@/features/admin-dashboard-page/DashboardPeriod/dashboardPeriod.js'
import styles from '@/features/admin-dashboard-page/DashboardPeriod/DashboardPeriod.module.css'

export default function DashboardPeriod({ days, onSelect }) {
	const t = useTranslations(messages)

	return (
		<>
			<SubNavBar
				label={t('choosePeriod')}
				options={PERIODS.map((period) => ({
					value: period.days,
					label: t(period.labelKey),
				}))}
				selected={days}
				onSelect={onSelect}
			/>
			<p className={styles.note}>
				{days === 1 ? t('periodNoteOneDay') : t('periodNote', { days })}
			</p>
		</>
	)
}
