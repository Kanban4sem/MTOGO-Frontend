import { useCallback, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import Button from '@/shared/components/Button/Button.jsx'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import { SUPPORT_PATH } from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useSubmission } from '@/shared/hooks/useSubmission.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import {
	getSupportConversation,
	putSupportClosure,
} from '@/shared/services/supportService.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import ConversationMessages from '@/features/support-page/SupportConversation/ConversationMessages.jsx'
import SupportRequest from '@/features/support-page/SupportRequest/SupportRequest.jsx'
import messages from '@/features/support-page/messages.json'
import styles from '@/features/support-page/support.module.css'

export default function SupportConversation({ id }) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const { user } = useAuth()
	const [confirming, setConfirming] = useState(false)
	const load = useCallback(
		(signal) => getSupportConversation(id, signal),
		[id],
	)
	const request = useRequest(load)
	const { submit, pending, error } = useSubmission()

	function closeConversation() {
		setConfirming(false)
		void submit((signal) => putSupportClosure(id, signal), request.reload)
	}

	function showClosedConversation() {
		request.updateData((conversation) => ({
			...conversation,
			status: 'CLOSED',
		}))
	}

	return (
		<section
			className="supportPage"
			aria-labelledby="support-conversation-title"
		>
			<Link className={styles.back} to={SUPPORT_PATH}>
				{t('conversations')}
			</Link>
			<header className={styles.heading}>
				<Helmet title={t('conversation')} />
				<h1 id="support-conversation-title">
					{request.data?.subject ?? t('conversation')}
				</h1>
				{request.data && (
					<StatusBadge>
						{t(request.data.status === 'OPEN' ? 'open' : 'closed')}
					</StatusBadge>
				)}
			</header>
			<SupportRequest
				request={request}
				loading="loadingConversation"
				missing
			>
				{(conversation) => {
					const canClose =
						conversation.status === 'OPEN' &&
						user.role === USER_ROLES.ADMIN
					return (
						<>
							{conversation.status === 'CLOSED' && (
								<p role="status">{t('closedForReplies')}</p>
							)}
							<ConversationMessages
								conversation={conversation}
								onRefresh={request.reload}
								onClosed={showClosedConversation}
								closeAction={
									canClose && (
										<Button
											variant="danger"
											label={t(
												pending ? 'closing' : 'close',
											)}
											disabled={pending}
											onClick={() => setConfirming(true)}
										/>
									)
								}
							/>
							{canClose && (
								<>
									{error && (
										<p role="alert">
											{getRequestErrorMessage(
												error,
												language,
											)}
										</p>
									)}
									<ConfirmDialog
										isOpen={confirming}
										title={t('close')}
										cancelLabel={t('cancel')}
										confirmLabel={t('close')}
										confirmVariant="danger"
										onCancel={() => setConfirming(false)}
										onConfirm={closeConversation}
									>
										<p>{t('closureConsequences')}</p>
									</ConfirmDialog>
								</>
							)}
						</>
					)
				}}
			</SupportRequest>
		</section>
	)
}
