// The backend's rules for a commission scale and the sales tiers, checked before saving.
// The backend refuses a broken rule with 400 and an English detail the form must not show,
// so each rule is repeated here to put a message in the user's language at the field.
export const MAX_BRACKETS = 10
export const MAX_TIERS = 5
export const MAX_SERVICE_FEE = 1000
export const MAX_RATE_PERCENT = 100

const MAX_DECIMALS = 2
const LOWER_LIMIT_DIGITS = 8
const MINIMUM_SALES_DIGITS = 10
const DECIMAL_NUMBER = /^-?\d+(?:\.\d+)?$/

function integerDigits(value) {
	return value
		.replace(/^-/, '')
		.split('.')[0]
		.replace(/^0+(?=\d)/, '').length
}

function decimals(value) {
	return value.split('.')[1]?.length ?? 0
}

// Returns the first rule the amount breaks, or null.
function checkAmount(value, { maximum, maximumRule, digits, digitsRule }) {
	const text = String(value ?? '').trim()
	if (text === '') return 'required'
	if (!DECIMAL_NUMBER.test(text)) return 'notANumber'
	if (Number(text) < 0) return 'negative'
	if (maximum !== undefined && Number(text) > maximum) return maximumRule
	if (decimals(text) > MAX_DECIMALS) return 'tooManyDecimals'
	if (digits !== undefined && integerDigits(text) > digits) return digitsRule
	return null
}

const SERVICE_FEE = {
	maximum: MAX_SERVICE_FEE,
	maximumRule: 'serviceFeeTooHigh',
}
const RATE_PERCENT = { maximum: MAX_RATE_PERCENT, maximumRule: 'rateTooHigh' }
const LOWER_LIMIT = {
	digits: LOWER_LIMIT_DIGITS,
	digitsRule: 'lowerLimitTooLong',
}
const MINIMUM_SALES = {
	digits: MINIMUM_SALES_DIGITS,
	digitsRule: 'minimumSalesTooLong',
}

// Checks a list where each value must be valid, the first must be 0.00 when firstRule is given,
// and each one after must compare correctly with the valid value before it.
function checkSequence(values, amount, { field, firstRule, follows }) {
	const errors = []
	let previous = null
	values.forEach((value, index) => {
		const rule = checkAmount(value, amount)
		if (rule) {
			errors.push({ field: field(index), rule })
			previous = null
			return
		}
		const number = Number(value)
		if (index === 0 && firstRule && number !== 0) {
			errors.push({ field: field(index), rule: firstRule })
		} else if (previous !== null && follows.check(previous, number)) {
			errors.push({ field: field(index), rule: follows.rule })
		}
		previous = number
	})
	return errors
}

// Returns every broken rule as { field, rule }, with at most one rule per field.
// The field is the path in the scale, such as "brackets.1.lowerLimit".
export function validateScale({ serviceFee, brackets }) {
	const errors = []
	const serviceFeeRule = checkAmount(serviceFee, SERVICE_FEE)
	if (serviceFeeRule)
		errors.push({ field: 'serviceFee', rule: serviceFeeRule })

	if (brackets.length === 0) {
		errors.push({ field: 'brackets', rule: 'tooFewBrackets' })
	} else if (brackets.length > MAX_BRACKETS) {
		errors.push({ field: 'brackets', rule: 'tooManyBrackets' })
	}

	const lowerLimitErrors = checkSequence(
		brackets.map(({ lowerLimit }) => lowerLimit),
		LOWER_LIMIT,
		{
			field: (index) => `brackets.${index}.lowerLimit`,
			firstRule: 'firstLowerLimitNotZero',
			follows: {
				check: (previous, current) => current <= previous,
				rule: 'lowerLimitNotAscending',
			},
		},
	)
	const rateErrors = checkSequence(
		brackets.map(({ ratePercent }) => ratePercent),
		RATE_PERCENT,
		{
			field: (index) => `brackets.${index}.ratePercent`,
			follows: {
				check: (previous, current) => current > previous,
				rule: 'rateRises',
			},
		},
	)

	brackets.forEach((_, index) => {
		for (const fieldErrors of [lowerLimitErrors, rateErrors]) {
			const error = fieldErrors.find(({ field }) =>
				field.startsWith(`brackets.${index}.`),
			)
			if (error) errors.push(error)
		}
	})
	return errors
}

export function validateTiers(tiers) {
	const errors = []
	if (tiers.length === 0) {
		errors.push({ field: 'tiers', rule: 'tooFewTiers' })
	} else if (tiers.length > MAX_TIERS) {
		errors.push({ field: 'tiers', rule: 'tooManyTiers' })
	}

	const minimumErrors = checkSequence(
		tiers.map(({ minimumSales }) => minimumSales),
		MINIMUM_SALES,
		{
			field: (index) => `tiers.${index}.minimumSales`,
			firstRule: 'firstMinimumSalesNotZero',
			follows: {
				check: (previous, current) => current <= previous,
				rule: 'minimumSalesNotAscending',
			},
		},
	)
	tiers.forEach(({ scale }, index) => {
		const minimumError = minimumErrors.find(
			({ field }) => field === `tiers.${index}.minimumSales`,
		)
		if (minimumError) errors.push(minimumError)
		for (const { field, rule } of validateScale(scale)) {
			errors.push({ field: `tiers.${index}.scale.${field}`, rule })
		}
	})
	return errors
}
