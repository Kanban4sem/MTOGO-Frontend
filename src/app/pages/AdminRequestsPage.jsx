import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import layoutMessages from '@/app/layouts/messages.json'
import messages from '@/features/admin-requests-page/messages.json'
import DeliveryAgentRequests from '@/features/admin-requests-page/DeliveryAgentRequests/DeliveryAgentRequests.jsx'
import SubNavBar from '@/shared/components/SubNavBar/SubNavBar.jsx'
import { useTranslations } from '@/shared/i18n/useTranslations.js'

export default function AdminRequestsPage() {
	const t = useTranslations(messages)
	const layoutText = useTranslations(layoutMessages)
	const title = layoutText('requests')
	const [category, setCategory] = useState('deliveryAgents')

	return (
		<>
			<Helmet title={title} />
			<h1>{title}</h1>
			<SubNavBar
				label={t('categories')}
				options={['deliveryAgents', 'restaurants'].map((value) => ({
					value,
					label: t(value),
				}))}
				selected={category}
				onSelect={setCategory}
			/>
			{category === 'deliveryAgents' ? (
				<DeliveryAgentRequests />
			) : (
				<p>{t('noRestaurantApplications')}</p>
			)}
		</>
	)
}
