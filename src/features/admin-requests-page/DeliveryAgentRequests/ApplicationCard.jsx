import { useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import {
	approveDeliveryAgentApplication,
	rejectDeliveryAgentApplication,
} from '@/shared/services/deliveryAgentApplicationService.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import applicationMessages from '@/shared/data/deliveryAgentApplication.messages.json'
import messages from '@/features/admin-requests-page/messages.json'
import styles from '@/features/admin-requests-page/DeliveryAgentRequests/DeliveryAgentRequests.module.css'

export default function ApplicationCard({
	application,
	onDecision,
	onConflict,
}) {
	const t = useTranslations(messages)
	const applicationText = useTranslations(applicationMessages)
	const { language } = useLanguage()
	const {
		id,
		firstName,
		lastName,
		email,
		phoneNumber,
		title,
		description,
		status,
		rejectionReason,
	} = application
	const [isRejecting, setIsRejecting] = useState(false)
	const [isSaving, setIsSaving] = useState(false)
	const [error, setError] = useState(null)
	const [missingReason, setMissingReason] = useState(false)

	async function saveDecision(decide) {
		if (isSaving) return
		setIsSaving(true)
		setError(null)
		try {
			onDecision(await decide())
			setIsRejecting(false)
		} catch (error) {
			if (error.status === 409) onConflict()
			else setError(error)
		} finally {
			setIsSaving(false)
		}
	}

	function submitRejection(event) {
		event.preventDefault()
		const reason = new FormData(event.currentTarget)
			.get('rejectionReason')
			.trim()
		setMissingReason(!reason)
		if (reason)
			void saveDecision(() => rejectDeliveryAgentApplication(id, reason))
	}

	return (
		<details className={styles.card}>
			<summary className={styles.summary}>
				<span className={styles.applicationTitle}>
					<strong>
						{firstName} {lastName}
					</strong>
					{title && <span>{title}</span>}
				</span>
				<StatusBadge>{applicationText(status)}</StatusBadge>
				<span className={styles.chevron} aria-hidden="true" />
			</summary>
			<div className={styles.details}>
				<dl>
					<dt>{t('email')}</dt>
					<dd>{email}</dd>
					{phoneNumber && (
						<>
							<dt>{applicationText('phoneNumber')}</dt>
							<dd>{phoneNumber}</dd>
						</>
					)}
					{description && (
						<>
							<dt>{applicationText('description')}</dt>
							<dd className={styles.reason}>{description}</dd>
							<dt>{applicationText('cv')}</dt>
							<dd>cv.png</dd>
						</>
					)}
					{rejectionReason && (
						<>
							<dt>{applicationText('rejectionReason')}</dt>
							<dd className={styles.reason}>{rejectionReason}</dd>
						</>
					)}
				</dl>
				{status === 'PENDING' && !isRejecting && (
					<div className={styles.actions}>
						<Button
							label={t('approve')}
							disabled={isSaving}
							onClick={() =>
								void saveDecision(() =>
									approveDeliveryAgentApplication(id),
								)
							}
						/>
						<Button
							label={t('reject')}
							variant="secondary"
							disabled={isSaving}
							onClick={() => {
								setError(null)
								setIsRejecting(true)
							}}
						/>
					</div>
				)}
				{status === 'PENDING' && isRejecting && (
					<form
						className={styles.rejectionForm}
						onSubmit={submitRejection}
						aria-busy={isSaving}
					>
						<label>
							{applicationText('rejectionReason')}
							<textarea
								name="rejectionReason"
								rows={3}
								required
								maxLength={1000}
								readOnly={isSaving}
								aria-invalid={missingReason || undefined}
								onChange={() => setMissingReason(false)}
							/>
						</label>
						{missingReason && (
							<p role="alert">{t('emptyReason')}</p>
						)}
						<div className={styles.actions}>
							<Button
								label={t('confirmRejection')}
								type="submit"
								disabled={isSaving}
							/>
							<Button
								label={t('cancel')}
								variant="secondary"
								disabled={isSaving}
								onClick={() => {
									setIsRejecting(false)
									setMissingReason(false)
									setError(null)
								}}
							/>
						</div>
					</form>
				)}
				{error && (
					<p role="alert">
						{getRequestErrorMessage(error, language)}
					</p>
				)}
			</div>
		</details>
	)
}
