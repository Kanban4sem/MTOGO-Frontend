import messages from '@/app/layouts/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { Outlet } from 'react-router-dom'
import DashboardLayout from '@/app/layouts/DashboardLayout.jsx'
import ProtectedRoute from '@/app/routes/ProtectedRoute.jsx'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import {
	ADMIN_COMMISSION_SCALES_PATH,
	ADMIN_MTOGO_PATH,
	ADMIN_ORDERS_PATH,
	ADMIN_PATH,
	ADMIN_REQUESTS_PATH,
	ADMIN_RESTAURANT_VIEW_ROUTE,
	SUPPORT_CONVERSATION_ROUTE,
	SUPPORT_PATH,
} from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'

export default function AdminLayout() {
	const t = useTranslations(messages)
	const links = [
		{
			label: t('dashboard'),
			to: ADMIN_PATH,
			currentOn: [ADMIN_MTOGO_PATH, ADMIN_RESTAURANT_VIEW_ROUTE],
		},
		{ label: t('orders'), to: ADMIN_ORDERS_PATH },
		{ label: t('commissionScales'), to: ADMIN_COMMISSION_SCALES_PATH },
		{
			label: t('support'),
			to: SUPPORT_PATH,
			currentOn: [SUPPORT_CONVERSATION_ROUTE],
		},
	]
	const requestsSection = {
		label: t('accessManagement'),
		links: [{ label: t('requests'), to: ADMIN_REQUESTS_PATH }],
	}
	return (
		<ProtectedRoute
			requiredRole={USER_ROLES.ADMIN}
			deniedLayout={HomeLayout}
		>
			<DashboardLayout
				label={t('admin')}
				links={links}
				section={requestsSection}
			>
				<Outlet />
			</DashboardLayout>
		</ProtectedRoute>
	)
}
