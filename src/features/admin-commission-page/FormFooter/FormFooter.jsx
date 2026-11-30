import messages from '@/features/admin-commission-page/messages.json'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import styles from '@/features/admin-commission-page/FormFooter/FormFooter.module.css'

function useStatusMessage(isInvalid, failure) {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	if (failure?.refused) return t('scaleRefused')
	if (failure?.error) return getRequestErrorMessage(failure.error, language)
	if (isInvalid) return t('checkFields')
	return null
}

// The end of a commission form: why the form wasn't saved, if it wasn't, and the form's buttons.
export default function FormFooter({ isInvalid, failure, children }) {
	const message = useStatusMessage(isInvalid, failure)

	return (
		<>
			<p className={styles.status} role="alert">
				{message}
			</p>
			<div className={styles.actions}>{children}</div>
		</>
	)
}
