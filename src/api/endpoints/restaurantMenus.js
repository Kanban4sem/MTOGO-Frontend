import { client } from '@/api/client.js'

function menusPath(restaurantId) {
	return `/restaurant-management/restaurants/${encodeURIComponent(restaurantId)}/menus`
}

function menuPath(restaurantId, menuId) {
	return `${menusPath(restaurantId)}/${encodeURIComponent(menuId)}`
}

function write(path, method, fields) {
	return client(path, { method, body: JSON.stringify(fields) })
}

export function getManagedMenus(restaurantId, options) {
	return client(menusPath(restaurantId), options)
}

export function saveManagedMenu(restaurantId, menuId, fields) {
	return menuId == null
		? write(menusPath(restaurantId), 'POST', fields)
		: write(menuPath(restaurantId, menuId), 'PUT', fields)
}

export function saveManagedMenuItem(restaurantId, menuId, itemId, fields) {
	const path = `${menuPath(restaurantId, menuId)}/items`
	return itemId == null
		? write(path, 'POST', fields)
		: write(`${path}/${encodeURIComponent(itemId)}`, 'PUT', fields)
}

export function updateManagedMenuItemAvailability(
	restaurantId,
	menuId,
	itemId,
	available,
) {
	return write(
		`${menuPath(restaurantId, menuId)}/items/${encodeURIComponent(itemId)}/availability`,
		'PUT',
		{ available },
	)
}
