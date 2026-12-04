import Button from '@/shared/components/Button/Button.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import messages from '@/features/support-page/messages.json'

export default function SupportRequest({
	request,
	loading,
	missing,
	children,
}) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const { data, error, isLoading, reload } = request

	if (isLoading) return <RequestState title={t(loading)} isLoading />
	if (missing && [400, 404].includes(error?.status)) {
		return <RequestState title={t('notFound')} />
	}
	if (error) {
		return (
			<>
				<RequestState title={t('loadFailed')}>
					{getRequestErrorMessage(error, language)}
				</RequestState>
				<Button label={t('retry')} onClick={reload} />
			</>
		)
	}
	return children(data)
}
