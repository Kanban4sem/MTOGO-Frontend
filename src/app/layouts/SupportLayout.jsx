import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import DeliveryAgentLayout from '@/app/layouts/DeliveryAgentLayout.jsx'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import RestaurantLayout from '@/app/layouts/RestaurantLayout.jsx'
import ProtectedRoute from '@/app/routes/ProtectedRoute.jsx'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useAuth } from '@/shared/hooks/useAuth.js'

const layouts = {
	[USER_ROLES.ADMIN]: AdminLayout,
	[USER_ROLES.RESTAURANT]: RestaurantLayout,
	[USER_ROLES.DELIVERY_AGENT]: DeliveryAgentLayout,
}

export default function SupportLayout() {
	const { user } = useAuth()
	const RoleLayout = layouts[user?.role]

	if (RoleLayout) return <RoleLayout />

	return (
		<ProtectedRoute>
			<HomeLayout />
		</ProtectedRoute>
	)
}
