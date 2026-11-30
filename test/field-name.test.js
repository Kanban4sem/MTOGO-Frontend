import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'

const { fieldNameParts } = await importSource(
	'features/admin-commission-page/CommissionScales/fieldNameParts.js',
)

function joinParts(parts) {
	return parts
		.map(({ key, values }) => (values ? `${key}(${values.number})` : key))
		.join(' > ')
}

// The field's path in the validation, and the names the error pop-up shows for it.
const FIELD_NAME = [
	['tiers', 'salesTiers'],
	['tiers.0.minimumSales', 'defaultScale > minimumSales'],
	['tiers.1.minimumSales', 'salesTier(2) > minimumSales'],
	['tiers.4.scale.serviceFee', 'salesTier(5) > serviceFee'],
	['tiers.0.scale.brackets', 'defaultScale > commissionBrackets'],
	[
		'tiers.2.scale.brackets.0.lowerLimit',
		'salesTier(3) > bracket(1) > lowerLimit',
	],
	[
		'tiers.1.scale.brackets.9.ratePercent',
		'salesTier(2) > bracket(10) > ratePercent',
	],
	['serviceFee', 'serviceFee'],
	['brackets', 'commissionBrackets'],
	['brackets.3.ratePercent', 'bracket(4) > ratePercent'],
	['restaurantId', 'restaurant'],
	['scale.serviceFee', 'serviceFee'],
	['scale.brackets.1.lowerLimit', 'bracket(2) > lowerLimit'],
]

for (const [field, expected] of FIELD_NAME) {
	test(`field-name: ${field} gives ${expected}`, () => {
		assert.equal(joinParts(fieldNameParts(field)), expected)
	})
}
