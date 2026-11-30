const FIELD_KEYS = {
	minimumSales: 'minimumSales',
	serviceFee: 'serviceFee',
	lowerLimit: 'lowerLimit',
	ratePercent: 'ratePercent',
	restaurantId: 'restaurant',
}

// The message keys of each list in a path: the list itself, and one of its items by number.
const LISTS = {
	tiers: {
		list: 'salesTiers',
		item: (number) =>
			number === 1
				? { key: 'defaultScale' }
				: { key: 'salesTier', values: { number } },
	},
	brackets: {
		list: 'commissionBrackets',
		item: (number) => ({ key: 'bracket', values: { number } }),
	},
}

// The message keys that together name a field in the error pop-up, from the field's path in the
// validation, such as tiers.1.scale.brackets.2.ratePercent. A list's own path names the list.
export function fieldNameParts(field) {
	const segments = field.split('.')
	const parts = []
	for (let index = 0; index < segments.length; index++) {
		const segment = segments[index]
		const list = LISTS[segment]
		if (segment === 'scale') continue
		if (!list) {
			parts.push({ key: FIELD_KEYS[segment] })
		} else if (/^\d+$/.test(segments[index + 1] ?? '')) {
			index++
			parts.push(list.item(Number(segments[index]) + 1))
		} else {
			parts.push({ key: list.list })
		}
	}
	return parts
}
