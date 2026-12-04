import { getAdminDashboard } from '@/api/endpoints/admin.js'

export { getAdminOrders } from '@/api/endpoints/admin.js'

export async function listOrderRestaurants(signal) {
	const { restaurants } = await getAdminDashboard(7, signal)
	return restaurants
}
