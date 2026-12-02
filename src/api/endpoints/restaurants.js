import { client } from '@/api/client.js'

export function getRestaurants(options = {}) {
	return client('/restaurants', options)
}

export function getRestaurantMenus(restaurantId, options = {}) {
	return client(
		`/restaurants/${encodeURIComponent(restaurantId)}/menus`,
		options,
	)
}

export function getManagedRestaurant(options = {}) {
	return client('/restaurant/profile', options)
}

export function updateManagedRestaurantProfile(profile, options = {}) {
	return client('/restaurant/profile', {
		...options,
		method: 'PUT',
		body: JSON.stringify(profile),
	})
}

export function updateManagedRestaurantOrderAcceptance(settings, options = {}) {
	return client('/restaurant/order-acceptance', {
		...options,
		method: 'PUT',
		body: JSON.stringify(settings),
	})
}

export function updateManagedRestaurantActivation(activation, options = {}) {
	return client('/restaurant/activation', {
		...options,
		method: 'PUT',
		body: JSON.stringify(activation),
	})
}
