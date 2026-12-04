import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import SupportMessageForm from '@/shared/components/SupportMessageForm/SupportMessageForm.jsx'
import { getSupportConversationPath } from '@/shared/data/paths.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { postManagerConversation } from '@/shared/services/supportService.js'
import DeactivateRestaurantForm from '@/features/admin-dashboard-page/RestaurantManagement/DeactivateRestaurantForm.jsx'
import messages from '@/features/admin-dashboard-page/RestaurantManagement/messages.json'
import styles from '@/features/admin-dashboard-page/RestaurantManagement/RestaurantManagement.module.css'

const ACTIVATION_LABEL = {
	ACTIVE: 'active',
	DEACTIVATED_BY_RESTAURANT: 'restaurantDeactivated',
	DEACTIVATED_BY_ADMIN: 'adminDeactivated',
}

function RestaurantManagers({ restaurantId, managers }) {
	const t = useTranslations(messages)
	const [contact, setContact] = useState(null)
	const navigate = useNavigate()

	return (
		<section
			className={styles.panel}
			aria-labelledby="restaurant-managers-title"
		>
			<h2 id="restaurant-managers-title">{t('managers')}</h2>
			{managers.length ? (
				<ul className={styles.managers}>
					{managers.map(({ userId, email, phoneNumber }) => (
						<li key={userId} className={styles.manager}>
							<div className={styles.contact}>
								<a href={`mailto:${email}`}>{email}</a>
								{phoneNumber ? (
									<a href={`tel:${phoneNumber}`}>
										{phoneNumber}
									</a>
								) : (
									<span>{t('phoneUnavailable')}</span>
								)}
							</div>
							{contact === userId ? (
								<SupportMessageForm
									newConversation
									label={t('contactManager', { email })}
									notFoundMessage={t('managerUnavailable')}
									onSend={(draft, signal) =>
										postManagerConversation(
											restaurantId,
											userId,
											draft,
											signal,
										)
									}
									onSent={({ id }) =>
										navigate(getSupportConversationPath(id))
									}
									onCancel={() => setContact(null)}
								/>
							) : (
								<Button
									label={t('contact')}
									aria-label={t('contactManager', { email })}
									disabled={contact !== null}
									onClick={() => setContact(userId)}
								/>
							)}
						</li>
					))}
				</ul>
			) : (
				<p>{t('noManagers')}</p>
			)}
		</section>
	)
}

export default function RestaurantManagement({ restaurant, onDeactivate }) {
	const t = useTranslations(messages)
	const { id, activation, managers = [] } = restaurant

	return (
		<div className={styles.management}>
			<RestaurantManagers restaurantId={id} managers={managers} />
			<section
				className={styles.panel}
				aria-labelledby="restaurant-activation-title"
			>
				<h2 id="restaurant-activation-title">{t('activation')}</h2>
				{ACTIVATION_LABEL[activation] && (
					<p>
						<StatusBadge>
							{t(ACTIVATION_LABEL[activation])}
						</StatusBadge>
					</p>
				)}
				<DeactivateRestaurantForm
					restaurantId={id}
					canDeactivate={
						activation === 'ACTIVE' ||
						activation === 'DEACTIVATED_BY_RESTAURANT'
					}
					onDeactivate={onDeactivate}
				/>
			</section>
		</div>
	)
}
