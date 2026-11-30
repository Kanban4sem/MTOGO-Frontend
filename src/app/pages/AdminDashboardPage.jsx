import messages from '@/features/admin-dashboard-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { Helmet } from 'react-helmet-async'
import AdminDashboard from '@/features/admin-dashboard-page/AdminDashboard/AdminDashboard.jsx'

export default function AdminDashboardPage() {
	const t = useTranslations(messages)
	return (
		<>
			<Helmet title={t('dashboard')} />
			<AdminDashboard />
		</>
	)
}
