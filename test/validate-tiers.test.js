import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'
import { describeErrors } from './support/validationResult.js'

const { validateTiers } = await importSource(
	'features/admin-commission-page/CommissionScales/validateCommissionScale.js',
)

const SCALE = {
	serviceFee: '5.00',
	brackets: [
		{ lowerLimit: '0.00', ratePercent: '6.00' },
		{ lowerLimit: '100.00', ratePercent: '5.00' },
	],
}

function tiers(...minimums) {
	return minimums.map((minimumSales) => ({ minimumSales, scale: SCALE }))
}

function tierCount(count) {
	return tiers(
		...Array.from({ length: count }, (_, index) =>
			(index * 10000).toFixed(2),
		),
	)
}

const VALIDATE_TIERS = [
	['two tiers', tiers('0.00', '50000.00'), 'ACCEPT'],
	['1 tier', tierCount(1), 'ACCEPT'],
	['5 tiers', tierCount(5), 'ACCEPT'],
	['6 tiers', tierCount(6), 'tiers:tooManyTiers'],
	['no tiers', [], 'tiers:tooFewTiers'],
	[
		'minimum equal to the one before',
		tiers('0.00', '50000.00', '50000.00'),
		'tiers.2.minimumSales:minimumSalesNotAscending',
	],
	[
		'minimum 0.01 above the one before',
		tiers('0.00', '50000.00', '50000.01'),
		'ACCEPT',
	],
	[
		'minimum 0.01 below the one before',
		tiers('0.00', '50000.00', '49999.99'),
		'tiers.2.minimumSales:minimumSalesNotAscending',
	],
	[
		'minimum with 10 digits before the decimal point',
		tiers('0.00', '9999999999.99'),
		'ACCEPT',
	],
	[
		'minimum with 11 digits before the decimal point',
		tiers('0.00', '10000000000.00'),
		'tiers.1.minimumSales:minimumSalesTooLong',
	],
	[
		'minimum with 3 decimals',
		tiers('0.00', '50000.001'),
		'tiers.1.minimumSales:tooManyDecimals',
	],
	['minimum empty', tiers('0.00', ''), 'tiers.1.minimumSales:required'],
	['minimum -0.01', tiers('0.00', '-0.01'), 'tiers.1.minimumSales:negative'],
	[
		'first minimum above 0.00',
		tiers('1.00', '50000.00'),
		'tiers.0.minimumSales:firstMinimumSalesNotZero',
	],
	[
		'one tier with an invalid scale',
		[
			{ minimumSales: '0.00', scale: SCALE },
			{ minimumSales: '50000.00', scale: { ...SCALE, serviceFee: '' } },
		],
		'tiers.1.scale.serviceFee:required',
	],
]

for (const [description, input, expected] of VALIDATE_TIERS) {
	test(`validate-tiers: ${description} gives ${expected}`, () => {
		assert.equal(describeErrors(validateTiers(input)), expected)
	})
}
