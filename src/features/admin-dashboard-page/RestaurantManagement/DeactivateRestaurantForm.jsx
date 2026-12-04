import { useRef, useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import Input from '@/shared/components/Input/Input.jsx'
import { useSubmission } from '@/shared/hooks/useSubmission.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { formatOrderDate } from '@/shared/utils/orderDate.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import { postRestaurantDeactivation } from '@/features/admin-dashboard-page/services/adminDashboardService.js'
import messages from '@/features/admin-dashboard-page/RestaurantManagement/messages.json'
import styles from '@/features/admin-dashboard-page/RestaurantManagement/RestaurantManagement.module.css'

const MAX_REASONS = 10
const REASON_LIMIT = 1000
const INITIAL_REASONS = [{ id: 0, text: '' }]

export default function DeactivateRestaurantForm({
	restaurantId,
	canDeactivate,
	onDeactivate,
}) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const [editing, setEditing] = useState(false)
	const [reasons, setReasons] = useState(INITIAL_REASONS)
	const [receipt, setReceipt] = useState(null)
	const nextReasonId = useRef(1)
	const { submit, pending, error } = useSubmission()
	const ready = reasons.every(
		({ text }) => text.trim() && text.length <= REASON_LIMIT,
	)

	function deactivate(event) {
		event.preventDefault()
		if (!ready) return
		void submit(
			(signal) =>
				postRestaurantDeactivation(
					restaurantId,
					reasons.map(({ text }) => text.trim()),
					signal,
				),
			(saved) => {
				setReceipt(saved)
				onDeactivate()
			},
			(failure) => {
				if (failure.status === 409) onDeactivate()
			},
		)
	}

	if (receipt) {
		return (
			<div role="status" className={styles.receipt}>
				<p>
					{t('deactivationRecorded', {
						adminId: receipt.adminId,
						date: formatOrderDate(receipt.deactivatedAt, language),
					})}
				</p>
				<ol>
					{receipt.reasons.map((reason, index) => (
						<li key={index}>{reason}</li>
					))}
				</ol>
			</div>
		)
	}
	if (!canDeactivate)
		return error?.status === 409 ? (
			<p role="status">{t('alreadyDeactivated')}</p>
		) : null
	if (!editing) {
		return (
			<Button
				variant="danger"
				label={t('deactivate')}
				onClick={() => setEditing(true)}
			/>
		)
	}

	return (
		<form
			aria-label={t('deactivate')}
			className={styles.form}
			onSubmit={deactivate}
		>
			<p>{t('deactivationConsequences')}</p>
			{reasons.map(({ id, text }, index) => (
				<div className={styles.reason} key={id}>
					<Input
						label={t('reason', { number: index + 1 })}
						autoFocus={id === 0}
						multiline
						rows={2}
						required
						maxLength={REASON_LIMIT}
						disabled={pending}
						value={text}
						onChange={(event) =>
							setReasons(
								reasons.map((reason) =>
									reason.id === id
										? { id, text: event.target.value }
										: reason,
								),
							)
						}
					/>
					{reasons.length > 1 && (
						<Button
							variant="danger"
							label={t('removeReason')}
							aria-label={t('removeSpecificReason', {
								number: index + 1,
							})}
							disabled={pending}
							onClick={() =>
								setReasons(
									reasons.filter(
										(reason) => reason.id !== id,
									),
								)
							}
						/>
					)}
				</div>
			))}
			{reasons.length < MAX_REASONS && (
				<Button
					label={t('addReason')}
					disabled={pending}
					onClick={() =>
						setReasons([
							...reasons,
							{ id: nextReasonId.current++, text: '' },
						])
					}
				/>
			)}
			{error && (
				<p role="alert">{getRequestErrorMessage(error, language)}</p>
			)}
			<div className={styles.actions}>
				<Button
					variant="secondary"
					label={t('cancel')}
					disabled={pending}
					onClick={() => {
						setReasons(INITIAL_REASONS)
						setEditing(false)
					}}
				/>
				<Button
					type="submit"
					variant="danger"
					label={t(pending ? 'deactivating' : 'deactivate')}
					disabled={!ready || pending}
				/>
			</div>
		</form>
	)
}
