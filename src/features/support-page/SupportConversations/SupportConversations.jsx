import { useCallback, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button.jsx'
import Pagination from '@/shared/components/Pagination/Pagination.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import SupportMessageForm from '@/shared/components/SupportMessageForm/SupportMessageForm.jsx'
import { getSupportConversationPath } from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import {
	getSupportConversations,
	postSupportConversation,
} from '@/shared/services/supportService.js'
import { formatOrderDate } from '@/shared/utils/orderDate.js'
import AdminSupportForm from '@/features/support-page/AdminSupportForm/AdminSupportForm.jsx'
import SupportRequest from '@/features/support-page/SupportRequest/SupportRequest.jsx'
import messages from '@/features/support-page/messages.json'
import styles from '@/features/support-page/support.module.css'

export default function SupportConversations() {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const { user } = useAuth()
	const navigate = useNavigate()
	const [page, setPage] = useState(1)
	const [composing, setComposing] = useState(false)
	const load = useCallback(
		(signal) => getSupportConversations(page, signal),
		[page],
	)
	const request = useRequest(load)
	const isAdmin = user.role === USER_ROLES.ADMIN
	const canCompose = isAdmin || user.role === USER_ROLES.RESTAURANT

	function openConversation({ id }) {
		void navigate(getSupportConversationPath(id))
	}

	function cancelCompose() {
		setComposing(false)
	}

	return (
		<section className="supportPage" aria-labelledby="support-list-title">
			<Helmet title={t('conversations')} />
			<header className={styles.heading}>
				<h1 id="support-list-title">{t('conversations')}</h1>
				<div className={styles.headingActions}>
					<Button
						label={t('refresh')}
						disabled={request.isLoading}
						onClick={request.reload}
					/>
					{canCompose && !composing && (
						<Button
							label={t('newConversation')}
							onClick={() => setComposing(true)}
						/>
					)}
				</div>
			</header>
			{composing && (
				<div className={styles.panel}>
					{isAdmin ? (
						<AdminSupportForm
							onSent={openConversation}
							onCancel={cancelCompose}
						/>
					) : (
						<SupportMessageForm
							newConversation
							label={t('newConversation')}
							onSend={postSupportConversation}
							onSent={openConversation}
							onCancel={cancelCompose}
						/>
					)}
				</div>
			)}
			<SupportRequest request={request} loading="loadingConversations">
				{({ items, page, totalPages }) => (
					<>
						{items.length ? (
							<ul className={styles.list}>
								{items.map(
									({ id, subject, updatedAt, status }) => (
										<li key={id}>
											<Link
												className={styles.listItem}
												aria-label={subject}
												to={getSupportConversationPath(
													id,
												)}
											>
												<strong>{subject}</strong>
												<div
													className={`${styles.metadata} ${styles.listMetadata}`}
												>
													<StatusBadge>
														{t(
															status === 'OPEN'
																? 'open'
																: 'closed',
														)}
													</StatusBadge>
													<time dateTime={updatedAt}>
														{formatOrderDate(
															updatedAt,
															language,
														)}
													</time>
												</div>
											</Link>
										</li>
									),
								)}
							</ul>
						) : (
							<p>{t('emptyConversations')}</p>
						)}
						<Pagination
							label={t('conversationPages')}
							pageNumber={page}
							pageCount={totalPages}
							goToPage={setPage}
						/>
					</>
				)}
			</SupportRequest>
		</section>
	)
}
