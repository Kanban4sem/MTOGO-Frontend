import { getApplicationNotifications } from '@/api/endpoints/deliveryAgentApplications.js'

export {
	getApplicationNotification,
	putApplicationNotificationRead as markApplicationNotificationAsRead,
} from '@/api/endpoints/deliveryAgentApplications.js'

export async function readApplicationNotifications(signal) {
	try {
		return await getApplicationNotifications(signal)
	} catch (error) {
		// During rollout an older backend serves order notifications but has no application feed.
		if (error.status === 404) return []
		throw error
	}
}
