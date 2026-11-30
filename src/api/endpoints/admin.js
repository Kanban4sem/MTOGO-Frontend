import { client } from '@/api/client.js'

export function getAdminDashboard(days, signal) {
	return client(`/admin/dashboard?days=${encodeURIComponent(days)}`, {
		signal,
		cache: 'no-store',
	})
}

export function getCommissionScales(signal) {
	return client('/admin/commission-scales', { signal, cache: 'no-store' })
}

export function putSalesTiers(tiers) {
	return client('/admin/commission-scales/tiers', {
		method: 'PUT',
		body: JSON.stringify({ tiers }),
	})
}

export function putRestaurantCommissionScale(restaurantId, scale) {
	return client(
		`/admin/commission-scales/restaurants/${encodeURIComponent(restaurantId)}`,
		{ method: 'PUT', body: JSON.stringify(scale) },
	)
}

export function deleteRestaurantCommissionScale(restaurantId) {
	return client(
		`/admin/commission-scales/restaurants/${encodeURIComponent(restaurantId)}`,
		{ method: 'DELETE' },
	)
}
