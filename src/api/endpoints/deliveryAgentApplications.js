import { client } from '@/api/client.js'

const CUSTOMER_APPLICATIONS = '/customer/delivery-agent-applications'
const ADMIN_APPLICATIONS = '/admin/delivery-agent-applications'
const APPLICATION_NOTIFICATIONS = `${CUSTOMER_APPLICATIONS}/notifications`

export function getMyDeliveryAgentApplication(signal) {
	return client(`${CUSTOMER_APPLICATIONS}/latest`, { signal })
}

export function submitDeliveryAgentApplication(application) {
	return client(CUSTOMER_APPLICATIONS, {
		method: 'POST',
		body: JSON.stringify(application),
	})
}

export function getDeliveryAgentApplications(signal) {
	return client(ADMIN_APPLICATIONS, { signal })
}

export function approveDeliveryAgentApplication(id) {
	return client(`${ADMIN_APPLICATIONS}/${id}`, {
		method: 'PATCH',
		body: JSON.stringify({ decision: 'APPROVED' }),
	})
}

export function rejectDeliveryAgentApplication(id, rejectionReason) {
	return client(`${ADMIN_APPLICATIONS}/${id}/rejection`, {
		method: 'PUT',
		body: JSON.stringify({ rejectionReason }),
	})
}

export function getApplicationNotifications(signal) {
	return client(APPLICATION_NOTIFICATIONS, { signal })
}

export function getApplicationNotification(id, signal) {
	return client(`${APPLICATION_NOTIFICATIONS}/${encodeURIComponent(id)}`, {
		signal,
	})
}

export function putApplicationNotificationRead(id, signal) {
	return client(`${APPLICATION_NOTIFICATIONS}/${id}/read`, {
		method: 'PUT',
		signal,
	})
}
