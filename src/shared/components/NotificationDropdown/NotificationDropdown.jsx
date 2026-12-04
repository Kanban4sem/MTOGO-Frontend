import { translate } from '@/shared/i18n/translate.js'
import { withErrorReference } from '@/shared/utils/errorReference.js'
import { getOrderStatusName } from '@/shared/data/orderStatus.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import messages from '@/shared/components/NotificationDropdown/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Dropdown from '@/shared/components/Dropdown/Dropdown.jsx'
import {
	useNotificationFeed,
	useUnreadNotificationBorder,
} from '@/shared/components/NotificationDropdown/NotificationDropdown.hooks.js'
import styles from '@/shared/components/NotificationDropdown/NotificationDropdown.module.css'
import { useNotificationMessage } from '@/shared/hooks/useNotification.js'
import { ORDER_STATUS } from '@/shared/data/orderStatus.js'
import {
	getApplicationNotificationPath,
	getCustomerOrderFeedbackPath,
	getSupportConversationPath,
} from '@/shared/data/paths.js'
import {
	markOrderNotificationAsRead,
	readOrderNotifications,
} from '@/shared/services/orderNotificationService.js'
import {
	markApplicationNotificationAsRead,
	readApplicationNotifications,
} from '@/shared/services/applicationNotificationService.js'
import { createSupportNotificationFeed } from '@/shared/services/supportNotificationService.js'

export default function NotificationDropdown({
	enabled,
	restaurantUserId = null,
}) {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	const [isOpen, setIsOpen] = useState(false)
	const orders = useNotificationFeed(
		enabled,
		isOpen,
		readOrderNotifications,
		markOrderNotificationAsRead,
	)
	const applications = useNotificationFeed(
		enabled,
		isOpen,
		readApplicationNotifications,
		markApplicationNotificationAsRead,
	)
	const supportFeed = useMemo(
		() => createSupportNotificationFeed(restaurantUserId),
		[restaurantUserId],
	)
	const support = useNotificationFeed(
		restaurantUserId !== null,
		isOpen,
		supportFeed.readNotifications,
		supportFeed.markRead,
	)
	const notifications = useMemo(
		() =>
			[
				...orders.notifications.map((notification) => ({
					...notification,
					kind: 'order',
				})),
				...applications.notifications.map((notification) => ({
					...notification,
					kind: 'application',
				})),
				...support.notifications.map((notification) => ({
					...notification,
					kind: 'support',
				})),
			].sort(
				(first, second) =>
					Date.parse(second.changedAt) - Date.parse(first.changedAt),
			),
		[
			orders.notifications,
			applications.notifications,
			support.notifications,
		],
	)
	const isLoading =
		orders.isLoading || applications.isLoading || support.isLoading
	const loadError =
		orders.loadError ?? applications.loadError ?? support.loadError
	const readError =
		orders.readError ?? applications.readError ?? support.readError
	const unreadCount = notifications.filter(({ read }) => !read).length
	const borderRef = useUnreadNotificationBorder(notifications, isOpen)
	useNotificationMessage(isOpen && loadError, (language) =>
		withErrorReference(
			translate(messages, language, 'notificationsFailed'),
			loadError,
			language,
		),
	)
	useNotificationMessage(isOpen && unreadCount > 0 && readError, (language) =>
		withErrorReference(
			translate(messages, language, 'markReadFailed'),
			readError,
			language,
		),
	)
	const label = unreadCount
		? t(
				unreadCount === 1
					? 'oneUnreadNotification'
					: 'unreadNotifications',
				{ unreadCount },
			)
		: t('notifications')

	return (
		<Dropdown
			label={
				<>
					{!isOpen && unreadCount > 0 && (
						<span
							ref={borderRef}
							className={styles.unreadBorder}
							aria-hidden="true"
						/>
					)}
					<svg
						aria-hidden="true"
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2 2 0 0 0 4 0" />
					</svg>
					{unreadCount > 0 && (
						<span className={styles.count} aria-hidden="true">
							{unreadCount}
						</span>
					)}
				</>
			}
			ariaLabel={label}
			className={styles.dropdown}
			buttonClassName={styles.button}
			listClassName={styles.notifications}
			openOnHover={false}
			onOpenChange={setIsOpen}
		>
			{isLoading && (
				<li className={styles.empty} role="status">
					{t('loadingNotifications')}
				</li>
			)}
			{!isLoading && !loadError && notifications.length === 0 && (
				<li className={styles.empty}>{t('noNotifications')}</li>
			)}
			{notifications.map(
				({
					id,
					kind,
					orderId,
					status,
					statusName,
					conversationId,
					subject,
				}) => {
					if (kind === 'support')
						return (
							<li
								className={styles.notification}
								key={`${kind}-${id}`}
							>
								<Link
									to={getSupportConversationPath(
										conversationId,
									)}
								>
									{t('supportReply', { subject })}
								</Link>
							</li>
						)
					return kind === 'application' ? (
						<li
							className={styles.notification}
							key={`${kind}-${id}`}
						>
							<span>
								{t(
									status === 'APPROVED'
										? 'applicationApproved'
										: 'applicationRejected',
								)}
							</span>
							<Link
								className={styles.feedback}
								to={getApplicationNotificationPath(id)}
							>
								{t('readMore')}
							</Link>
						</li>
					) : (
						<li
							className={styles.notification}
							key={`${kind}-${id}`}
						>
							<span>
								{t('notificationOrderStatus', {
									orderId,
									statusName: getOrderStatusName(
										{ status, statusName },
										language,
									),
								})}
							</span>
							{status === ORDER_STATUS.DELIVERED && (
								<Link
									className={styles.feedback}
									to={getCustomerOrderFeedbackPath(orderId)}
									aria-label={t('feedbackForOrder', {
										orderId,
									})}
								>
									{t('feedback')}
								</Link>
							)}
						</li>
					)
				},
			)}
		</Dropdown>
	)
}
