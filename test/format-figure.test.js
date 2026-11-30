import assert from 'node:assert/strict'
import { test } from 'node:test'
import { importSource } from './support/sourceImports.js'

const { formatCount, formatMinutes, formatOrdersPer24Hours, formatSales } =
	await importSource(
		'features/admin-dashboard-page/AdminDashboard/formatFigure.js',
	)

const FORMATTERS = {
	count: formatCount,
	ordersPer24Hours: formatOrdersPer24Hours,
	sales: formatSales,
	minutes: formatMinutes,
}

// Intl separates a number from its unit with a no-break space, compared here as a plain space.
const FORMAT_FIGURE = [
	['count', 0, 'da', '0'],
	['count', 12, 'en', '12'],
	['count', 1234, 'da', '1.234'],
	['count', 1234, 'en', '1,234'],
	['count', null, 'da', '–'],
	['ordersPer24Hours', 0, 'da', '0,0'],
	['ordersPer24Hours', 34.6, 'da', '34,6'],
	['ordersPer24Hours', 34.6, 'en', '34.6'],
	['ordersPer24Hours', 1234, 'en', '1,234.0'],
	['ordersPer24Hours', null, 'en', '–'],
	['sales', 0, 'da', '0,00 kr.'],
	['sales', 18432.5, 'da', '18.432,50 kr.'],
	['sales', 18432.5, 'en', 'DKK 18,432.50'],
	['sales', null, 'da', '–'],
	['minutes', 0, 'da', '0 min.'],
	['minutes', 45, 'da', '45 min.'],
	['minutes', 45, 'en', '45 mins'],
	['minutes', 1, 'en', '1 min'],
	['minutes', null, 'da', '–'],
	['minutes', null, 'en', '–'],
]

for (const [type, value, language, expected] of FORMAT_FIGURE) {
	test(`format-figure: ${type} ${value} in ${language} is ${expected}`, () => {
		const formatted = FORMATTERS[type](value, language)
		assert.equal(formatted.replace(/\s/g, ' '), expected)
	})
}
