import messages from '@/features/admin-dashboard-page/messages.json'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'

// children is a function, so the figures are read only once they have loaded.
export default function FiguresRequest({ isLoading, error, children }) {
	const { language } = useLanguage()
	const t = useTranslations(messages)

	if (isLoading) return <RequestState title={t('loadingFigures')} isLoading />
	if (error) {
		return (
			<RequestState title={t('figuresFailed')}>
				{getRequestErrorMessage(error, language)}
			</RequestState>
		)
	}
	return children()
}
