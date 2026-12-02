import { Helmet } from 'react-helmet-async'
import messages from '@/app/layouts/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'

export default function AdminRequestsPage() {
	const t = useTranslations(messages)
	const title = t('requests')

	return (
		<>
			<Helmet title={title} />
			<h1>{title}</h1>
		</>
	)
}
