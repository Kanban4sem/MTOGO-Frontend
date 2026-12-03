import assert from 'node:assert/strict'
import { test } from 'vitest'
import { getRefusedAddressFields } from '@/shared/utils/addressFieldErrors.js'

function refusal(...fields) {
	return {
		status: 400,
		data: {
			status: 400,
			errors: fields.map((field) => ({ field, message: 'refused' })),
		},
	}
}

// The error the client throws, and the form fields that get a message, or GENERAL for the general message.
const ADDRESS_FIELD_ERRORS = [
	['street', refusal('street'), 'street'],
	['deliveryAddress.street', refusal('deliveryAddress.street'), 'street'],
	['postalCode', refusal('postalCode'), 'postalCode'],
	[
		'deliveryAddress.postalCode',
		refusal('deliveryAddress.postalCode'),
		'postalCode',
	],
	['country', refusal('country'), 'country'],
	[
		'street and postalCode',
		refusal('postalCode', 'street'),
		'postalCode street',
	],
	['another field', refusal('city'), 'GENERAL'],
	['no errors', { status: 400, data: { status: 400 } }, 'GENERAL'],
	['a 409 naming street', { ...refusal('street'), status: 409 }, 'GENERAL'],
	['a network error', { isNetworkError: true }, 'GENERAL'],
]

for (const [description, error, expected] of ADDRESS_FIELD_ERRORS) {
	test(`address-field-errors: ${description} gives ${expected}`, () => {
		const fields = getRefusedAddressFields(error)

		assert.equal(fields.join(' ') || 'GENERAL', expected)
	})
}
