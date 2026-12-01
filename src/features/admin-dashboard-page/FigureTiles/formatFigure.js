import { LANGUAGES } from '@/shared/i18n/language.js'
import { formatPrice } from '@/shared/utils/formatPrice.js'

const NO_VALUE = '–'

function formattersFor(options) {
	return Object.fromEntries(
		LANGUAGES.map(({ code, locale }) => [
			code,
			new Intl.NumberFormat(locale, options),
		]),
	)
}

const counts = formattersFor({ maximumFractionDigits: 0 })
const ordersPer24Hours = formattersFor({
	minimumFractionDigits: 1,
	maximumFractionDigits: 1,
})
const minutes = formattersFor({
	style: 'unit',
	unit: 'minute',
	unitDisplay: 'short',
	maximumFractionDigits: 0,
})

function formatWith(formatters, value, language) {
	return value == null ? NO_VALUE : formatters[language].format(value)
}

export function formatCount(value, language) {
	return formatWith(counts, value, language)
}

export function formatOrdersPer24Hours(value, language) {
	return formatWith(ordersPer24Hours, value, language)
}

// An average time is null when no order counted towards it in the period.
export function formatMinutes(value, language) {
	return formatWith(minutes, value, language)
}

export function formatSales(value, language) {
	return value == null ? NO_VALUE : formatPrice(value, language)
}
