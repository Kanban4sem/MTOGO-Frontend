import messages from '@/features/admin-dashboard-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import styles from '@/features/admin-dashboard-page/DashboardHeading/DashboardHeading.module.css'

export default function DashboardHeading({
	titleId,
	title,
	isLoading,
	onRefresh,
}) {
	const t = useTranslations(messages)

	return (
		<header className={styles.heading}>
			<h1 id={titleId}>{title}</h1>
			<Button
				label={t('refreshFigures')}
				variant="secondary"
				disabled={isLoading}
				onClick={onRefresh}
			/>
		</header>
	)
}
