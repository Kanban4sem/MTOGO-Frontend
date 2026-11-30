import { getAdminDashboard } from '@/api/endpoints/admin.js'

export {
	getCommissionScales,
	putSalesTiers as replaceSalesTiers,
	putRestaurantCommissionScale as saveRestaurantScale,
	deleteRestaurantCommissionScale as removeRestaurantScale,
} from '@/api/endpoints/admin.js'

// Any restaurant can get its own scale, also one that doesn't accept orders. The dashboard is the
// only endpoint that lists every restaurant, since GET /v1/restaurants leaves those out. The
// shortest period keeps the figures it calculates on the way as cheap as possible.
const SHORTEST_PERIOD = 1

export async function listAllRestaurants(signal) {
	const { restaurants } = await getAdminDashboard(SHORTEST_PERIOD, signal)
	return restaurants.map(({ id, name, acceptsOrders }) => ({
		id,
		name,
		acceptsOrders,
	}))
}
