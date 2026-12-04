import { useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import Input from '@/shared/components/Input/Input.jsx'
import { useSubmission } from '@/shared/hooks/useSubmission.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import messages from '@/shared/components/SupportMessageForm/messages.json'
import styles from '@/shared/components/SupportMessageForm/SupportMessageForm.module.css'

const SUBJECT_LIMIT = 120
const MESSAGE_LIMIT = 4000

export default function SupportMessageForm({
	newConversation = false,
	label,
	onSend,
	onSent,
	onCancel,
	cancelLabel,
	cancelVariant = 'secondary',
	onFailure,
	notFoundMessage,
	secondaryAction,
}) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const [subject, setSubject] = useState('')
	const [message, setMessage] = useState('')
	const { submit, pending, error } = useSubmission()
	const ready =
		message.trim() &&
		message.length <= MESSAGE_LIMIT &&
		(!newConversation ||
			(subject.trim() && subject.length <= SUBJECT_LIMIT))

	function send(event) {
		event.preventDefault()
		if (!ready) return
		const draft = { subject: subject.trim(), message: message.trim() }
		void submit(
			(signal) => onSend(draft, signal),
			(saved) => {
				setMessage('')
				onSent(saved)
			},
			onFailure,
		)
	}

	return (
		<form className={styles.form} aria-label={label} onSubmit={send}>
			{newConversation && (
				<Input
					label={t('subject')}
					autoFocus
					required
					maxLength={SUBJECT_LIMIT}
					disabled={pending}
					value={subject}
					onChange={(event) => setSubject(event.target.value)}
				/>
			)}
			<Input
				label={t('message')}
				multiline
				rows={4}
				required
				maxLength={MESSAGE_LIMIT}
				disabled={pending}
				value={message}
				onChange={(event) => setMessage(event.target.value)}
			/>
			{error && (
				<p role="alert">
					{notFoundMessage && error.status === 404
						? notFoundMessage
						: getRequestErrorMessage(error, language)}
				</p>
			)}
			<div className={styles.actions}>
				{onCancel && (
					<Button
						label={cancelLabel ?? t('cancel')}
						variant={cancelVariant}
						disabled={pending}
						onClick={onCancel}
					/>
				)}
				{secondaryAction}
				<Button
					type="submit"
					label={t(pending ? 'sending' : 'send')}
					disabled={!ready || pending}
				/>
			</div>
		</form>
	)
}
