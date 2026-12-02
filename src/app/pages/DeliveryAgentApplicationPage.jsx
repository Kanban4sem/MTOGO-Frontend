import { Helmet } from 'react-helmet-async'
import { Navigate } from 'react-router-dom'
import ProtectedRoute from '@/app/routes/ProtectedRoute.jsx'
import DeliveryAgentApplication from '@/features/delivery-agent-application-page/DeliveryAgentApplication/DeliveryAgentApplication.jsx'
import messages from '@/features/delivery-agent-application-page/messages.json'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useNotificationMessage } from '@/shared/hooks/useNotification.js'
import { translate } from '@/shared/i18n/translate.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'

function DeliveryAgentApplicationDenied() {
	useNotificationMessage(true, (language) =>
		translate(messages, language, 'roleCannotApply'),
	)
	return <Navigate to="/" replace />
}

export default function DeliveryAgentApplicationPage() {
	const t = useTranslations(messages)

	return (
		<ProtectedRoute
			requiredRole={USER_ROLES.CUSTOMER}
			deniedElement={<DeliveryAgentApplicationDenied />}
		>
			<Helmet title={t('title')} />
			<div className="deliveryAgentApplicationPage">
				<DeliveryAgentApplication />
			</div>
		</ProtectedRoute>
	)
}
