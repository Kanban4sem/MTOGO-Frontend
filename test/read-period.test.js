import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'

const { readPeriod } = await importSource(
	'features/admin-dashboard-page/DashboardPeriod/dashboardPeriod.js',
)

// The days value in the address, and the period the dashboard shows.
const READ_PERIOD = [
	['1', 1],
	['7', 7],
	['30', 30],
	['90', 90],
	['182', 182],
	['365', 365],
	[null, 7],
	['', 7],
	['abc', 7],
	['7.5', 7],
	['0', 7],
	['366', 7],
	['2', 7],
	['364', 7],
	['-7', 7],
	[' 30', 7],
	['030', 7],
]

for (const [days, expected] of READ_PERIOD) {
	test(`read-period: ${JSON.stringify(days)} gives ${expected}`, () => {
		assert.equal(readPeriod(days), expected)
	})
}
