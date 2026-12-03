import assert from 'node:assert/strict'
import { test } from 'vitest'
import { validateDeliveryAddress } from '@/shared/utils/validateDeliveryAddress.js'

const VALID = { street: 'Nørregade 10', postalCode: '2791', city: 'Dragør' }

function describeErrors(errors) {
	const entries = Object.entries(errors)
	return entries.length
		? entries.map(([field, rule]) => `${field}:${rule}`).join(' ')
		: 'ACCEPT'
}

// The address as the customer typed it after trimming, and the broken rules.
const VALIDATE_DELIVERY_ADDRESS = [
	['a valid address', {}, 'ACCEPT'],
	[
		'street without a number',
		{ street: 'Nørregade' },
		'street:missingHouseNumber',
	],
	['house number 0', { street: 'Nørregade 0' }, 'street:missingHouseNumber'],
	['house number 1', { street: 'Nørregade 1' }, 'ACCEPT'],
	['house number 2', { street: 'Nørregade 2' }, 'ACCEPT'],
	['house number 998', { street: 'Nørregade 998' }, 'ACCEPT'],
	['house number 999', { street: 'Nørregade 999' }, 'ACCEPT'],
	[
		'house number 1000',
		{ street: 'Nørregade 1000' },
		'street:missingHouseNumber',
	],
	['house number with a letter', { street: 'Nørregade 10B' }, 'ACCEPT'],
	[
		'floor and door after a comma',
		{ street: 'Nørregade 10, 2. th' },
		'ACCEPT',
	],
	[
		'number after a comma',
		{ street: 'Nørregade, 10' },
		'street:missingHouseNumber',
	],
	[
		'number before the street name',
		{ street: '10 Nørregade' },
		'street:missingHouseNumber',
	],
	[
		'street name of several words',
		{ street: 'H.C. Andersens Boulevard 27' },
		'ACCEPT',
	],
	[
		'no-break space before the number',
		{ street: 'Nørregade 10' },
		'street:missingHouseNumber',
	],
	['blank street', { street: '' }, 'street:missingStreet'],
	['street of 100 characters', { street: `${'a'.repeat(97)} 10` }, 'ACCEPT'],
	[
		'street of 101 characters',
		{ street: `${'a'.repeat(98)} 10` },
		'street:streetTooLong',
	],
	['blank city', { city: '' }, 'city:missingCity'],
	['city of 100 characters', { city: 'a'.repeat(100) }, 'ACCEPT'],
	['city of 101 characters', { city: 'a'.repeat(101) }, 'city:cityTooLong'],
	['postal code 123', { postalCode: '123' }, 'postalCode:invalidPostalCode'],
	['postal code 1234', { postalCode: '1234' }, 'ACCEPT'],
	[
		'postal code 12345',
		{ postalCode: '12345' },
		'postalCode:invalidPostalCode',
	],
	[
		'postal code 12a4',
		{ postalCode: '12a4' },
		'postalCode:invalidPostalCode',
	],
]

for (const [description, change, expected] of VALIDATE_DELIVERY_ADDRESS) {
	test(`validate-delivery-address: ${description} gives ${expected}`, () => {
		const errors = validateDeliveryAddress({ ...VALID, ...change })

		assert.equal(describeErrors(errors), expected)
	})
}
