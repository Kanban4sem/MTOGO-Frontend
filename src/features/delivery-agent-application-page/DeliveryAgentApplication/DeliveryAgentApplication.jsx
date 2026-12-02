import { useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import Input from '@/shared/components/Input/Input.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import {
	getMyDeliveryAgentApplication,
	submitDeliveryAgentApplication,
} from '@/shared/services/deliveryAgentApplicationService.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import applicationMessages from '@/shared/data/deliveryAgentApplication.messages.json'
import messages from '@/features/delivery-agent-application-page/messages.json'
import styles from '@/features/delivery-agent-application-page/DeliveryAgentApplication/DeliveryAgentApplication.module.css'

function ApplicationContent() {
	const t = useTranslations(messages)
	const applicationText = useTranslations(applicationMessages)
	const { language } = useLanguage()
	const {
		data: application,
		error,
		isLoading,
		reload,
		updateData,
	} = useRequest(getMyDeliveryAgentApplication)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [submitError, setSubmitError] = useState(null)
	const status = application?.status

	async function submit(event) {
		event.preventDefault()
		if (isSubmitting) return
		const fields = new FormData(event.currentTarget)
		const title = fields.get('title').trim()
		const description = fields.get('description').trim()
		if (!title || !description) {
			setSubmitError({ status: 400 })
			return
		}
		setIsSubmitting(true)
		setSubmitError(null)
		try {
			const submitted = await submitDeliveryAgentApplication({
				title,
				description,
			})
			updateData(() => submitted)
		} catch (error) {
			setSubmitError(error)
			if (error.status === 409) reload()
		} finally {
			setIsSubmitting(false)
		}
	}

	if (isLoading) return <RequestState title={t('loading')} isLoading />
	if (error) {
		return (
			<>
				<RequestState title={getRequestErrorMessage(error, language)} />
				<Button
					className={styles.retry}
					label={applicationText('retry')}
					onClick={reload}
				/>
			</>
		)
	}

	return (
		<>
			{status === 'PENDING' && <p role="status">{t('received')}</p>}
			{status === 'APPROVED' && <p>{t('approved')}</p>}
			{status === 'REJECTED' && <p>{t('rejected')}</p>}
			{submitError && (
				<p role="alert">
					{submitError.status === 409
						? t('conflict')
						: getRequestErrorMessage(submitError, language)}
				</p>
			)}
			{(!status || status === 'REJECTED') && (
				<form
					className={styles.form}
					onSubmit={submit}
					aria-busy={isSubmitting}
				>
					<p>{t('intro')}</p>
					<Input
						label={applicationText('applicationTitle')}
						name="title"
						pattern={String.raw`.*\S.*`}
						maxLength={120}
						required
						disabled={isSubmitting}
					/>
					<label className={styles.description}>
						{applicationText('description')}
						<textarea
							name="description"
							rows={5}
							maxLength={2000}
							required
							readOnly={isSubmitting}
						/>
					</label>
					<Input
						label={applicationText('cv')}
						value="cv.png"
						disabled
					/>
					<Button
						label={isSubmitting ? t('sending') : t('submit')}
						type="submit"
						disabled={isSubmitting}
					/>
				</form>
			)}
		</>
	)
}

export default function DeliveryAgentApplication() {
	const t = useTranslations(messages)

	return (
		<section
			className={styles.application}
			aria-labelledby="application-title"
		>
			<h1 id="application-title">{t('title')}</h1>
			<ApplicationContent />
		</section>
	)
}
