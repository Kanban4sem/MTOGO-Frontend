// Addresses that more than one place links to, so a route change is made in one place.
export const LOGIN_PATH = '/login'
export const PROFILE_PATH = '/profile'
export const CHECKOUT_PATH = '/checkout'

export const RESTAURANTS_PATH = '/restaurants'
export const DELIVERY_AGENT_APPLICATION_PATH = '/become-a-delivery-agent'
export const APPLICATION_NOTIFICATION_ROUTE = '/notifications/:notificationId'
export const SUPPORT_PATH = '/support'
export const SUPPORT_CONVERSATION_ROUTE = `${SUPPORT_PATH}/:id`

export function getSupportConversationPath(id) {
	return `${SUPPORT_PATH}/${encodeURIComponent(id)}`
}

export function getApplicationNotificationPath(notificationId) {
	return `/notifications/${encodeURIComponent(notificationId)}`
}
export const RESTAURANT_MENU_ROUTE = '/restaurant/:restaurantId/menu'

export function getRestaurantMenuPath(restaurantId) {
	return `/restaurant/${restaurantId}/menu`
}

export const ORDER_CONFIRMATION_ROUTE = '/orders/:orderId'

export function getOrderConfirmationPath(orderId) {
	return `/orders/${orderId}`
}

export const CUSTOMER_ORDERS_PATH = `${PROFILE_PATH}/orders`
// An order list and the orders opened from it keep the list's page in the address, so Back and the back link return to that page.
export const ORDERS_PAGE_PARAMETER = 'page'

// Page 1 is the list's default, so its address has no page.
function withOrdersPage(path, pageNumber) {
	if (pageNumber <= 1) return path
	const query = new URLSearchParams({
		[ORDERS_PAGE_PARAMETER]: String(pageNumber),
	})
	return `${path}?${query}`
}

export function getCustomerOrdersPath(pageNumber) {
	return withOrdersPage(CUSTOMER_ORDERS_PATH, pageNumber)
}

export const CUSTOMER_SETTINGS_PATH = `${PROFILE_PATH}/settings`
export const RESTAURANT_DASHBOARD_PATH = '/restaurant/dashboard'
export const RESTAURANT_ORDERS_PATH = '/restaurant/orders'
export const RESTAURANT_MENU_MANAGEMENT_PATH = '/restaurant/menu'
export const RESTAURANT_PROFILE_PATH = '/restaurant/profile'
export const DASHBOARD_PATH = '/dashboard'
export const DASHBOARD_ORDERS_PATH = `${DASHBOARD_PATH}/orders`
// The admin's pages. /dashboard is the delivery agent's.
export const ADMIN_PATH = '/admin'
export const ADMIN_ORDERS_PATH = `${ADMIN_PATH}/orders`
export const ADMIN_COMMISSION_SCALES_PATH = `${ADMIN_PATH}/commission-scales`
export const ADMIN_REQUESTS_PATH = `${ADMIN_PATH}/requests`
export const ADMIN_MTOGO_PATH = `${ADMIN_PATH}/mtogo`
export const ADMIN_RESTAURANT_VIEW_ROUTE = `${ADMIN_PATH}/restaurants/:restaurantId`
// The dashboard and its detail pages keep the period in the address, so a link between them keeps it.
export const ADMIN_PERIOD_PARAMETER = 'days'

export function getAdminOrdersPath({ restaurantId, status, page = 1 }) {
	const query = new URLSearchParams()
	if (restaurantId) query.set('restaurantId', restaurantId)
	if (status) query.set('status', status)
	if (page > 1) query.set('page', page)
	return query.size ? `${ADMIN_ORDERS_PATH}?${query}` : ADMIN_ORDERS_PATH
}

function withPeriod(path, days) {
	const query = new URLSearchParams({
		[ADMIN_PERIOD_PARAMETER]: String(days),
	})
	return `${path}?${query}`
}

export function getAdminDashboardPath(days) {
	return withPeriod(ADMIN_PATH, days)
}

export function getAdminMtogoPath(days) {
	return withPeriod(ADMIN_MTOGO_PATH, days)
}

export function getAdminRestaurantViewPath(restaurantId, days) {
	return withPeriod(
		`${ADMIN_PATH}/restaurants/${encodeURIComponent(restaurantId)}`,
		days,
	)
}
export const CUSTOMER_ORDER_ROUTE = `${CUSTOMER_ORDERS_PATH}/:orderId`
export const ORDER_FEEDBACK_SECTION_ID = 'feedback'

export function getCustomerOrderPath(orderId, ordersPageNumber = 1) {
	return withOrdersPage(
		`${CUSTOMER_ORDERS_PATH}/${orderId}`,
		ordersPageNumber,
	)
}

export function getCustomerOrderFeedbackPath(orderId) {
	return `${getCustomerOrderPath(orderId)}#${ORDER_FEEDBACK_SECTION_ID}`
}
