import messages from '@/features/admin-commission-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { Helmet } from 'react-helmet-async'
import CommissionScales from '@/features/admin-commission-page/CommissionScales/CommissionScales.jsx'

export default function AdminCommissionPage() {
	const t = useTranslations(messages)
	return (
		<>
			<Helmet title={t('commissionScales')} />
			<CommissionScales />
		</>
	)
}
