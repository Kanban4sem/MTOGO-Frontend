import { MAX_BRACKETS } from '@/features/admin-commission-page/CommissionScales/validateCommissionScale.js'

// The form holds every amount as the text in its input, so an unfinished value isn't lost,
// and sends it as a JSON number.
function toText(amount) {
	return Number(amount).toFixed(2)
}

function toAmount(text) {
	return Number(String(text).trim())
}

// The default scale's minimum sales and each scale's first lower limit. The form can't change
// them, so the draft holds 0.00 whatever was stored, and the form always sends 0.00.
const ZERO_AMOUNT = toText(0)

// What the draft holds for a number input whose text the browser can't read as a number. The
// browser gives the form an empty value then, which would get the message for an empty field.
export const UNREADABLE_AMOUNT = 'unreadable'

export function toScaleDraft({ serviceFee, brackets }) {
	return {
		serviceFee: toText(serviceFee),
		brackets: brackets.map(({ lowerLimit, ratePercent }, index) => ({
			lowerLimit: index === 0 ? ZERO_AMOUNT : toText(lowerLimit),
			ratePercent: toText(ratePercent),
		})),
	}
}

export function toScaleRequest({ serviceFee, brackets }) {
	return {
		serviceFee: toAmount(serviceFee),
		brackets: brackets.map(({ lowerLimit, ratePercent }) => ({
			lowerLimit: toAmount(lowerLimit),
			ratePercent: toAmount(ratePercent),
		})),
	}
}

export function toTierDrafts(tiers) {
	return tiers.map(({ minimumSales, scale }, index) => ({
		minimumSales: index === 0 ? ZERO_AMOUNT : toText(minimumSales),
		scale: toScaleDraft(scale),
	}))
}

export function toTiersRequest(tiers) {
	return tiers.map(({ minimumSales, scale }) => ({
		minimumSales: toAmount(minimumSales),
		scale: toScaleRequest(scale),
	}))
}

export function changeBracket(scale, index, change) {
	return {
		...scale,
		brackets: scale.brackets.map((bracket, current) =>
			current === index ? { ...bracket, ...change } : bracket,
		),
	}
}

export function addBracket(scale) {
	if (scale.brackets.length >= MAX_BRACKETS) return scale
	return {
		...scale,
		brackets: [...scale.brackets, { lowerLimit: '', ratePercent: '' }],
	}
}

// The first bracket starts at 0.00 and can't be removed.
export function removeBracket(scale, index) {
	if (index === 0) return scale
	return {
		...scale,
		brackets: scale.brackets.filter((_, current) => current !== index),
	}
}

// The default scale is the first tier and can't be removed.
export function removeTier(tiers, index) {
	if (index === 0) return tiers
	return tiers.filter((_, current) => current !== index)
}

// Keeps the first broken rule of each field, keyed by the field.
export function errorsByField(errors) {
	const byField = {}
	for (const { field, rule } of errors) byField[field] ??= rule
	return byField
}
