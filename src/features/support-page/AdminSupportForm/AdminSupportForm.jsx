import { useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import Select from '@/shared/components/Select/Select.jsx'
import SupportMessageForm from '@/shared/components/SupportMessageForm/SupportMessageForm.jsx'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { postManagerConversation } from '@/shared/services/supportService.js'
import SupportRequest from '@/features/support-page/SupportRequest/SupportRequest.jsx'
import { listSupportRecipients } from '@/features/support-page/services/supportRecipientsService.js'
import messages from '@/features/support-page/messages.json'
import styles from '@/features/support-page/AdminSupportForm/AdminSupportForm.module.css'

export default function AdminSupportForm({ onSent, onCancel }) {
	const t = useTranslations(messages)
	const request = useRequest(listSupportRecipients)
	const [restaurantId, setRestaurantId] = useState('')
	const [managerId, setManagerId] = useState('')
	const [recipient, setRecipient] = useState(null)
	const restaurants = request.data ?? []
	const restaurant = restaurants.find(({ id }) => String(id) === restaurantId)
	const managers = restaurant?.managers ?? []
	const manager = managers.find(({ userId }) => String(userId) === managerId)

	if (recipient) {
		return (
			<div className={styles.form}>
				<p className={styles.recipient}>
					{t('recipient', {
						email: recipient.manager.email,
						restaurant: recipient.restaurant.name,
					})}
				</p>
				<SupportMessageForm
					newConversation
					label={t('newConversation')}
					notFoundMessage={t('recipientUnavailable')}
					onSend={(draft, signal) =>
						postManagerConversation(
							recipient.restaurant.id,
							recipient.manager.userId,
							draft,
							signal,
						)
					}
					onSent={onSent}
					cancelLabel={t('changeRecipient')}
					cancelVariant="primary"
					onCancel={() => {
						setRecipient(null)
						setManagerId('')
						request.reload()
					}}
				/>
			</div>
		)
	}

	return (
		<form
			aria-label={t('selectRecipient')}
			className={styles.form}
			onSubmit={(event) => {
				event.preventDefault()
				if (manager) setRecipient({ restaurant, manager })
			}}
		>
			<SupportRequest request={request} loading="loadingRecipients">
				{() => {
					if (!restaurants.length)
						return <p role="status">{t('noRecipients')}</p>
					return (
						<>
							<Select
								label={t('restaurant')}
								autoFocus
								value={restaurant ? restaurantId : ''}
								options={[
									{ value: '', label: t('selectRestaurant') },
									...restaurants.map(({ id, name }) => ({
										value: String(id),
										label: name,
									})),
								]}
								onChange={(event) => {
									setRestaurantId(event.target.value)
									setManagerId('')
								}}
							/>
							<Select
								label={t('restaurantManager')}
								disabled={!restaurant}
								value={managerId}
								options={[
									{ value: '', label: t('selectManager') },
									...managers.map(({ userId, email }) => ({
										value: String(userId),
										label: email,
									})),
								]}
								onChange={(event) =>
									setManagerId(event.target.value)
								}
							/>
						</>
					)
				}}
			</SupportRequest>
			<div className={styles.actions}>
				<Button
					label={t('cancel')}
					variant="secondary"
					onClick={onCancel}
				/>
				{restaurants.length > 0 && (
					<Button
						label={t('continue')}
						type="submit"
						disabled={!manager}
					/>
				)}
			</div>
		</form>
	)
}
