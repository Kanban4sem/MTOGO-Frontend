import { Helmet } from 'react-helmet-async'
import RestaurantMenuManagement from '@/features/restaurant-menu-management-page/RestaurantMenuManagement/RestaurantMenuManagement.jsx'
import messages from '@/features/restaurant-menu-management-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'

export default function RestaurantMenuManagementPage() {
	const t = useTranslations(messages)
	return (
		<>
			<Helmet title={t('title')} />
			<RestaurantMenuManagement />
		</>
	)
}
