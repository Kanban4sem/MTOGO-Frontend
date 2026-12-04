import { useCallback, useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import Pagination from '@/shared/components/Pagination/Pagination.jsx'
import SupportMessageForm from '@/shared/components/SupportMessageForm/SupportMessageForm.jsx'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import {
	getSupportMessages,
	postSupportMessage,
} from '@/shared/services/supportService.js'
import { formatOrderDate } from '@/shared/utils/orderDate.js'
import SupportRequest from '@/features/support-page/SupportRequest/SupportRequest.jsx'
import { getSupportRestaurantName } from '@/features/support-page/services/supportRecipientsService.js'
import messages from '@/features/support-page/messages.json'
import styles from '@/features/support-page/support.module.css'

export default function ConversationMessages({
	conversation,
	onRefresh,
	onClosed,
	closeAction,
}) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const { user } = useAuth()
	const { id, status, restaurantId } = conversation
	const loadRestaurantName = useCallback(
		(signal) =>
			user.role === USER_ROLES.ADMIN && restaurantId
				? getSupportRestaurantName(restaurantId, signal)
				: null,
		[user.role, restaurantId],
	)
	const { data: restaurantName } = useRequest(loadRestaurantName)
	const participantName =
		restaurantName ?? t(restaurantId ? 'restaurant' : 'participant')
	const [selectedPage, setSelectedPage] = useState(null)
	const load = useCallback(
		async (signal) => {
			const firstPage = await getSupportMessages(
				id,
				selectedPage ?? 1,
				signal,
			)
			if (selectedPage === null && firstPage.totalPages > 1) {
				return getSupportMessages(id, firstPage.totalPages, signal)
			}
			return firstPage
		},
		[id, selectedPage],
	)
	const request = useRequest(load)
	const canReply = status === 'OPEN' && !request.error

	function showLatest() {
		setSelectedPage(null)
		if (selectedPage === null) request.reload()
	}

	return (
		<section
			className={styles.messages}
			aria-labelledby="support-messages-title"
		>
			<header className={styles.heading}>
				<h2 id="support-messages-title">{t('messages')}</h2>
				<Button
					label={t('refresh')}
					disabled={request.isLoading}
					onClick={onRefresh}
				/>
			</header>
			<SupportRequest request={request} loading="loadingMessages" missing>
				{({ items, page, totalPages }) => (
					<>
						<ol className={styles.list}>
							{items.map((entry) => {
								const isOwnMessage = entry.authorId === user.id
								const senderName =
									entry.sender === 'ADMIN'
										? t('admin')
										: participantName
								return (
									<li
										key={entry.id}
										className={`${styles.message} ${isOwnMessage ? styles.ownMessage : ''}`}
									>
										<header className={styles.metadata}>
											<strong>
												{isOwnMessage
													? t('you')
													: senderName}
											</strong>
											<time dateTime={entry.sentAt}>
												{formatOrderDate(
													entry.sentAt,
													language,
												)}
											</time>
										</header>
										<p>{entry.message}</p>
									</li>
								)
							})}
						</ol>
						<Pagination
							label={t('messagePages')}
							pageNumber={page}
							pageCount={totalPages}
							goToPage={setSelectedPage}
						/>
					</>
				)}
			</SupportRequest>
			{canReply ? (
				<SupportMessageForm
					label={t('reply')}
					secondaryAction={closeAction}
					onSend={({ message }, signal) =>
						postSupportMessage(id, message, signal)
					}
					onSent={showLatest}
					onFailure={(failure) => {
						if (failure.status === 409) onClosed()
					}}
				/>
			) : (
				closeAction && <div>{closeAction}</div>
			)}
		</section>
	)
}
