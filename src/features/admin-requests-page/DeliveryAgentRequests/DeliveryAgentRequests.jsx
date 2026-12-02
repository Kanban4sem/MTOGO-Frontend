import { useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { getDeliveryAgentApplications } from '@/shared/services/deliveryAgentApplicationService.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import applicationMessages from '@/shared/data/deliveryAgentApplication.messages.json'
import messages from '@/features/admin-requests-page/messages.json'
import ApplicationCard from '@/features/admin-requests-page/DeliveryAgentRequests/ApplicationCard.jsx'
import styles from '@/features/admin-requests-page/DeliveryAgentRequests/DeliveryAgentRequests.module.css'

export default function DeliveryAgentRequests() {
	const t = useTranslations(messages)
	const applicationText = useTranslations(applicationMessages)
	const { language } = useLanguage()
	const {
		data: applications,
		error,
		isLoading,
		reload,
		updateData,
	} = useRequest(getDeliveryAgentApplications)
	const [decisionChanged, setDecisionChanged] = useState(false)

	function updateApplication(updated) {
		setDecisionChanged(false)
		updateData((current) =>
			current.map((application) =>
				application.id === updated.id ? updated : application,
			),
		)
	}

	function refreshAfterConflict() {
		setDecisionChanged(true)
		reload()
	}

	if (isLoading) return <RequestState title={t('loading')} isLoading />
	if (error) {
		return (
			<>
				<RequestState title={getRequestErrorMessage(error, language)} />
				<Button label={applicationText('retry')} onClick={reload} />
			</>
		)
	}

	return (
		<div className={styles.requests}>
			{decisionChanged && <p role="status">{t('decisionChanged')}</p>}
			{applications.length === 0 && <p>{t('noApplications')}</p>}
			{applications.map((application) => (
				<ApplicationCard
					key={application.id}
					application={application}
					onDecision={updateApplication}
					onConflict={refreshAfterConflict}
				/>
			))}
		</div>
	)
}
