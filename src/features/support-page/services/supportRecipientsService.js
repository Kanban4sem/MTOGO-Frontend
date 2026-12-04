import { getAdminDashboard } from '@/api/endpoints/admin.js'

export async function listSupportRecipients(signal) {
	const { restaurants } = await getAdminDashboard(1, signal)
	return restaurants.filter(({ managers }) => managers?.length > 0)
}

export async function getSupportRestaurantName(restaurantId, signal) {
	const { restaurants } = await getAdminDashboard(1, signal)
	return restaurants.find(({ id }) => id === restaurantId)?.name
}
