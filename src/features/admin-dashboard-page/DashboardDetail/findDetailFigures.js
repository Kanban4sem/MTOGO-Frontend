// The figures a detail page shows: the total without a restaurant id, otherwise the restaurant with that id,
// or null when no restaurant has it. The id from the address is text and the backend's is a number,
// so they are compared as text, and an id such as "abc" simply matches nothing.
export function findDetailFigures(dashboard, restaurantId) {
	if (restaurantId === undefined) return dashboard.total
	return (
		dashboard.restaurants.find(
			(restaurant) => String(restaurant.id) === restaurantId,
		) ?? null
	)
}
