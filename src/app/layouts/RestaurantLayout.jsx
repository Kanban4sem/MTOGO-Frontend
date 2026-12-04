import messages from '@/app/layouts/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { Outlet } from 'react-router-dom'
import DashboardLayout from '@/app/layouts/DashboardLayout.jsx'
import ProtectedRoute from '@/app/routes/ProtectedRoute.jsx'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import {
	RESTAURANT_MENU_MANAGEMENT_PATH,
	RESTAURANT_DASHBOARD_PATH,
	RESTAURANT_PROFILE_PATH,
	SUPPORT_CONVERSATION_ROUTE,
	SUPPORT_PATH,
} from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'

export default function RestaurantLayout() {
	const t = useTranslations(messages)
	const links = [
		{ label: t('orders'), to: RESTAURANT_DASHBOARD_PATH },
		{ label: t('menu'), to: RESTAURANT_MENU_MANAGEMENT_PATH },
		{ label: t('settings'), to: RESTAURANT_PROFILE_PATH },
	]
	const administration = {
		label: t('administration'),
		links: [
			{ label: t('staff') },
			{
				label: t('support'),
				to: SUPPORT_PATH,
				currentOn: [SUPPORT_CONVERSATION_ROUTE],
			},
		],
	}
	return (
		<ProtectedRoute
			requiredRole={USER_ROLES.RESTAURANT}
			deniedLayout={HomeLayout}
		>
			<DashboardLayout
				label={t('restaurant')}
				links={links}
				section={administration}
			>
				<Outlet />
			</DashboardLayout>
		</ProtectedRoute>
	)
}
