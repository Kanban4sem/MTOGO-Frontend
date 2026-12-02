import { getManagedRestaurant } from '@/api/endpoints/restaurants.js'
import { getManagedMenus } from '@/api/endpoints/restaurantMenus.js'

export async function getRestaurantMenu(signal) {
	const { id: restaurantId } = await getManagedRestaurant({ signal })
	const [menu] = await getManagedMenus(restaurantId, { signal })
	return { restaurantId, menu }
}
