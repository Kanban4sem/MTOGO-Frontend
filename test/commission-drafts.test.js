import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'

const {
	addBracket,
	changeBracket,
	errorsByField,
	removeBracket,
	removeTier,
	toScaleDraft,
	toTierDrafts,
} = await importSource(
	'features/admin-commission-page/CommissionScales/commissionDrafts.js',
)

// A draft with its brackets written as "lowerLimit/ratePercent".
function draft(...brackets) {
	return {
		serviceFee: '5.00',
		brackets: brackets.map((bracket) => {
			const [lowerLimit, ratePercent] = bracket.split('/')
			return { lowerLimit, ratePercent }
		}),
	}
}

function describeBrackets({ brackets }) {
	return brackets
		.map(({ lowerLimit, ratePercent }) => `${lowerLimit}/${ratePercent}`)
		.join(' ')
}

const DRAFT = draft('0.00/6.00', '100.00/5.00', '500.00/4.00')

function brackets(count) {
	return draft(
		...Array.from(
			{ length: count },
			(_, index) => `${index * 100}.00/5.00`,
		),
	)
}

const CHANGE_DRAFT = [
	[
		'change the second lower limit',
		changeBracket(DRAFT, 1, { lowerLimit: '150' }),
		'0.00/6.00 150/5.00 500.00/4.00',
	],
	[
		'change the last rate',
		changeBracket(DRAFT, 2, { ratePercent: '3.5' }),
		'0.00/6.00 100.00/5.00 500.00/3.5',
	],
	[
		'remove the first bracket',
		removeBracket(DRAFT, 0),
		'0.00/6.00 100.00/5.00 500.00/4.00',
	],
	[
		'remove the second bracket',
		removeBracket(DRAFT, 1),
		'0.00/6.00 500.00/4.00',
	],
	[
		'remove the last bracket',
		removeBracket(DRAFT, 2),
		'0.00/6.00 100.00/5.00',
	],
	[
		'add a bracket to 9',
		addBracket(brackets(9)),
		`${describeBrackets(brackets(9))} /`,
	],
	[
		'add a bracket to 10',
		addBracket(brackets(10)),
		describeBrackets(brackets(10)),
	],
	[
		'load a scale',
		toScaleDraft({
			serviceFee: 5,
			brackets: [
				{ lowerLimit: 0, ratePercent: 6 },
				{ lowerLimit: 100, ratePercent: 5.5 },
			],
		}),
		'0.00/6.00 100.00/5.50',
	],
	[
		'load a scale whose first lower limit is not 0',
		toScaleDraft({
			serviceFee: 5,
			brackets: [
				{ lowerLimit: 25, ratePercent: 6 },
				{ lowerLimit: 100, ratePercent: 5 },
			],
		}),
		'0.00/6.00 100.00/5.00',
	],
]

for (const [description, changed, expected] of CHANGE_DRAFT) {
	test(`commission-drafts: ${description} gives ${expected}`, () => {
		assert.equal(describeBrackets(changed), expected)
	})
}

const SCALE = { serviceFee: 5, brackets: [{ lowerLimit: 0, ratePercent: 6 }] }

test('commission-drafts: loading tiers fixes the first minimum sales at 0.00', () => {
	const tiers = toTierDrafts([
		{ minimumSales: 10, scale: SCALE },
		{ minimumSales: 50000, scale: SCALE },
	])
	assert.deepEqual(
		tiers.map(({ minimumSales }) => minimumSales),
		['0.00', '50000.00'],
	)
})

const ERRORS_BY_FIELD = [
	['no errors', [], {}],
	[
		'one error per field',
		[
			{ field: 'serviceFee', rule: 'required' },
			{ field: 'brackets.1.lowerLimit', rule: 'lowerLimitNotAscending' },
		],
		{
			serviceFee: 'required',
			'brackets.1.lowerLimit': 'lowerLimitNotAscending',
		},
	],
	[
		'two errors at one field',
		[
			{ field: 'serviceFee', rule: 'negative' },
			{ field: 'serviceFee', rule: 'tooManyDecimals' },
		],
		{ serviceFee: 'negative' },
	],
]

for (const [description, errors, expected] of ERRORS_BY_FIELD) {
	test(`commission-drafts: errors by field with ${description}`, () => {
		assert.deepEqual(errorsByField(errors), expected)
	})
}

const TIERS = ['default', 'tier 2', 'tier 3']

const REMOVE_TIER = [
	['remove the default scale', 0, 'default, tier 2, tier 3'],
	['remove the second tier', 1, 'default, tier 3'],
	['remove the last tier', 2, 'default, tier 2'],
]

for (const [description, index, expected] of REMOVE_TIER) {
	test(`commission-drafts: ${description} gives ${expected}`, () => {
		assert.equal(removeTier(TIERS, index).join(', '), expected)
	})
}
