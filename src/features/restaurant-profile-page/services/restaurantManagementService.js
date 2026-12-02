import {
	getManagedRestaurant,
	updateManagedRestaurantActivation,
	updateManagedRestaurantOrderAcceptance,
	updateManagedRestaurantProfile,
} from '@/api/endpoints/restaurants.js'

export function getRestaurantProfile(signal) {
	return getManagedRestaurant({ signal })
}

export function saveRestaurantName(name, signal) {
	return updateManagedRestaurantProfile({ name }, { signal })
}

export function saveOrderAcceptance(acceptsOrders, signal) {
	return updateManagedRestaurantOrderAcceptance({ acceptsOrders }, { signal })
}

export function saveRestaurantActivation(active, signal) {
	return updateManagedRestaurantActivation({ active }, { signal })
}
