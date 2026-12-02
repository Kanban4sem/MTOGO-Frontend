import { useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useParams } from 'react-router-dom'
import ProtectedRoute from '@/app/routes/ProtectedRoute.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { DELIVERY_AGENT_APPLICATION_PATH } from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { getApplicationNotification } from '@/shared/services/applicationNotificationService.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import applicationMessages from '@/shared/data/deliveryAgentApplication.messages.json'
import messages from '@/app/pages/ApplicationNotificationPage.messages.json'

function ApplicationNotification() {
	const t = useTranslations(messages)
	const applicationText = useTranslations(applicationMessages)
	const { language } = useLanguage()
	const { notificationId } = useParams()
	const load = useCallback(
		(signal) => getApplicationNotification(notificationId, signal),
		[notificationId],
	)
	const { data: notification, error, isLoading } = useRequest(load)

	if (isLoading)
		return <RequestState title={t('loading')} headingLevel="h1" isLoading />
	if (error) {
		return (
			<RequestState
				title={getRequestErrorMessage(error, language)}
				headingLevel="h1"
			/>
		)
	}

	const isApproved = notification.status === 'APPROVED'
	const title = t(isApproved ? 'approvedTitle' : 'title')
	return (
		<article className="applicationNotificationPage">
			<Helmet title={title} />
			<h1>{title}</h1>
			{notification.applicationTitle && (
				<p>{notification.applicationTitle}</p>
			)}
			{isApproved ? (
				<p>{t('approvedInstructions')}</p>
			) : (
				<>
					<h2>{applicationText('rejectionReason')}</h2>
					<p className="applicationNotificationReason">
						{notification.rejectionReason}
					</p>
					<Link to={DELIVERY_AGENT_APPLICATION_PATH}>
						{t('applyAgain')}
					</Link>
				</>
			)}
		</article>
	)
}

export default function ApplicationNotificationPage() {
	return (
		<ProtectedRoute requiredRole={USER_ROLES.CUSTOMER}>
			<ApplicationNotification />
		</ProtectedRoute>
	)
}
