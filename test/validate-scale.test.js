import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'
import { describeErrors } from './support/validationResult.js'

const { validateScale } = await importSource(
	'features/admin-commission-page/CommissionScales/validateCommissionScale.js',
)
const { UNREADABLE_AMOUNT } = await importSource(
	'features/admin-commission-page/CommissionScales/commissionDrafts.js',
)

// The case's default scale, as the form holds it.
const VALID_BRACKETS = [
	['0.00', '6.00'],
	['100.00', '5.00'],
	['500.00', '4.00'],
	['1000.00', '3.00'],
]

function scale({ serviceFee = '5.00', brackets = VALID_BRACKETS } = {}) {
	return {
		serviceFee,
		brackets: brackets.map(([lowerLimit, ratePercent]) => ({
			lowerLimit,
			ratePercent,
		})),
	}
}

function withBracket(index, lowerLimit, ratePercent) {
	return VALID_BRACKETS.map((bracket, current) =>
		current === index
			? [lowerLimit ?? bracket[0], ratePercent ?? bracket[1]]
			: bracket,
	)
}

function bracketCount(count) {
	return Array.from({ length: count }, (_, index) => [
		(index * 100).toFixed(2),
		'5.00',
	])
}

const VALIDATE_SCALE = [
	['the default scale', scale(), 'ACCEPT'],
	[
		'service fee -0.01',
		scale({ serviceFee: '-0.01' }),
		'serviceFee:negative',
	],
	['service fee 0.00', scale({ serviceFee: '0.00' }), 'ACCEPT'],
	['service fee 1,000.00', scale({ serviceFee: '1000.00' }), 'ACCEPT'],
	[
		'service fee 1,000.01',
		scale({ serviceFee: '1000.01' }),
		'serviceFee:serviceFeeTooHigh',
	],
	['service fee empty', scale({ serviceFee: '' }), 'serviceFee:required'],
	[
		'service fee with 3 decimals',
		scale({ serviceFee: '5.001' }),
		'serviceFee:tooManyDecimals',
	],
	[
		'service fee not a number',
		scale({ serviceFee: 'abc' }),
		'serviceFee:notANumber',
	],
	[
		'service fee the browser cannot read',
		scale({ serviceFee: UNREADABLE_AMOUNT }),
		'serviceFee:notANumber',
	],
	[
		'rate -0.01',
		scale({ brackets: withBracket(3, null, '-0.01') }),
		'brackets.3.ratePercent:negative',
	],
	['rate 0.00', scale({ brackets: withBracket(3, null, '0.00') }), 'ACCEPT'],
	[
		'rate 100.00',
		scale({ brackets: withBracket(0, null, '100.00') }),
		'ACCEPT',
	],
	[
		'rate 100.01',
		scale({ brackets: withBracket(0, null, '100.01') }),
		'brackets.0.ratePercent:rateTooHigh',
	],
	[
		'rate with 3 decimals',
		scale({ brackets: withBracket(3, null, '2.999') }),
		'brackets.3.ratePercent:tooManyDecimals',
	],
	[
		'rate empty',
		scale({ brackets: withBracket(1, null, '') }),
		'brackets.1.ratePercent:required',
	],
	[
		'lower limit with 8 digits before the decimal point',
		scale({ brackets: withBracket(3, '99999999.99') }),
		'ACCEPT',
	],
	[
		'lower limit with 9 digits before the decimal point',
		scale({ brackets: withBracket(3, '100000000.00') }),
		'brackets.3.lowerLimit:lowerLimitTooLong',
	],
	[
		'lower limit with 2 decimals',
		scale({ brackets: withBracket(3, '1000.12') }),
		'ACCEPT',
	],
	[
		'lower limit with 3 decimals',
		scale({ brackets: withBracket(3, '1000.123') }),
		'brackets.3.lowerLimit:tooManyDecimals',
	],
	[
		'lower limit -0.01',
		scale({ brackets: withBracket(1, '-0.01') }),
		'brackets.1.lowerLimit:negative',
	],
	[
		'lower limit empty',
		scale({ brackets: withBracket(1, '') }),
		'brackets.1.lowerLimit:required',
	],
	[
		'first lower limit above 0.00',
		scale({ brackets: withBracket(0, '0.01') }),
		'brackets.0.lowerLimit:firstLowerLimitNotZero',
	],
	['1 bracket', scale({ brackets: bracketCount(1) }), 'ACCEPT'],
	['10 brackets', scale({ brackets: bracketCount(10) }), 'ACCEPT'],
	[
		'11 brackets',
		scale({ brackets: bracketCount(11) }),
		'brackets:tooManyBrackets',
	],
	['no brackets', scale({ brackets: [] }), 'brackets:tooFewBrackets'],
	[
		'lower limit equal to the one before',
		scale({ brackets: withBracket(2, '100.00') }),
		'brackets.2.lowerLimit:lowerLimitNotAscending',
	],
	[
		'lower limit 0.01 above the one before',
		scale({ brackets: withBracket(2, '100.01') }),
		'ACCEPT',
	],
	[
		'lower limit 0.01 below the one before',
		scale({ brackets: withBracket(2, '99.99') }),
		'brackets.2.lowerLimit:lowerLimitNotAscending',
	],
	[
		'rate 0.01 above the one before',
		scale({ brackets: withBracket(2, null, '5.01') }),
		'brackets.2.ratePercent:rateRises',
	],
	[
		'rate equal to the one before',
		scale({ brackets: withBracket(2, null, '5.00') }),
		'ACCEPT',
	],
	[
		'rate 0.01 below the one before',
		scale({ brackets: withBracket(2, null, '4.99') }),
		'ACCEPT',
	],
]

for (const [description, input, expected] of VALIDATE_SCALE) {
	test(`validate-scale: ${description} gives ${expected}`, () => {
		assert.equal(describeErrors(validateScale(input)), expected)
	})
}
