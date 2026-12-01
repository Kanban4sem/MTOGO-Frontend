import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'

const { getAdminDashboardPath, getAdminMtogoPath, getAdminRestaurantViewPath } =
	await importSource('shared/data/paths.js')

const PATHS = {
	dashboard: getAdminDashboardPath,
	mtogo: getAdminMtogoPath,
	restaurant: (days) => getAdminRestaurantViewPath(42, days),
}

// The page, the period, and the address a link to that page with that period opens.
const ADMIN_DETAIL_PATH = [
	['dashboard', 1, '/admin?days=1'],
	['dashboard', 7, '/admin?days=7'],
	['dashboard', 30, '/admin?days=30'],
	['dashboard', 90, '/admin?days=90'],
	['dashboard', 182, '/admin?days=182'],
	['dashboard', 365, '/admin?days=365'],
	['mtogo', 1, '/admin/mtogo?days=1'],
	['mtogo', 7, '/admin/mtogo?days=7'],
	['mtogo', 30, '/admin/mtogo?days=30'],
	['mtogo', 90, '/admin/mtogo?days=90'],
	['mtogo', 182, '/admin/mtogo?days=182'],
	['mtogo', 365, '/admin/mtogo?days=365'],
	['restaurant', 1, '/admin/restaurants/42?days=1'],
	['restaurant', 7, '/admin/restaurants/42?days=7'],
	['restaurant', 30, '/admin/restaurants/42?days=30'],
	['restaurant', 90, '/admin/restaurants/42?days=90'],
	['restaurant', 182, '/admin/restaurants/42?days=182'],
	['restaurant', 365, '/admin/restaurants/42?days=365'],
]

for (const [page, days, expected] of ADMIN_DETAIL_PATH) {
	test(`admin-detail-path: ${page} for ${days} days is ${expected}`, () => {
		assert.equal(PATHS[page](days), expected)
	})
}
