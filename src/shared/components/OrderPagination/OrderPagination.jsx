import { useTranslations } from '@/shared/i18n/useTranslations.js'
import messages from '@/shared/components/OrderPagination/messages.json'
import Pagination from '@/shared/components/Pagination/Pagination.jsx'

export default function OrderPagination(props) {
	const t = useTranslations(messages)
	return <Pagination {...props} label={t('orderPages')} />
}
