import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'

const { findDetailFigures } = await importSource(
	'features/admin-dashboard-page/DashboardDetail/findDetailFigures.js',
)

const TOTAL = { openOrders: 3 }
const PIZZA = { id: 1, name: 'Pizza' }
const SUSHI = { id: 12, name: 'Sushi' }

const DASHBOARDS = {
	restaurants: { total: TOTAL, restaurants: [PIZZA, SUSHI] },
	empty: { total: TOTAL, restaurants: [] },
}

const FIGURES = { total: TOTAL, pizza: PIZZA, sushi: SUSHI, none: null }

// The dashboard, the restaurant id from the address (undefined for all of MTOGO), and what the detail page shows.
const FIND_DETAIL_FIGURES = [
	['restaurants', undefined, 'total'],
	['empty', undefined, 'total'],
	['restaurants', '1', 'pizza'],
	['restaurants', '12', 'sushi'],
	['restaurants', '99', 'none'],
	['restaurants', '2', 'none'],
	['restaurants', '012', 'none'],
	['restaurants', 'abc', 'none'],
	['restaurants', '', 'none'],
	['empty', '1', 'none'],
]

for (const [dashboard, restaurantId, expected] of FIND_DETAIL_FIGURES) {
	test(`find-detail-figures: ${JSON.stringify(restaurantId)} in ${dashboard} gives ${expected}`, () => {
		assert.equal(
			findDetailFigures(DASHBOARDS[dashboard], restaurantId),
			FIGURES[expected],
		)
	})
}
