// The backend names a refused field by its path in the request. The forms call it by its own name.
const FORM_FIELDS = new Map([
	['street', 'street'],
	['deliveryAddress.street', 'street'],
	['postalCode', 'postalCode'],
	['deliveryAddress.postalCode', 'postalCode'],
	['country', 'country'],
])

// The address fields of the form that a 400 refuses, so each view can show its own message at them.
// Empty for any other error, which gets the general message.
export function getRefusedAddressFields(error) {
	const errors = error?.status === 400 ? error.data?.errors : null
	if (!Array.isArray(errors)) return []
	const fields = errors
		.map((brokenRule) => FORM_FIELDS.get(brokenRule?.field))
		.filter(Boolean)
	return [...new Set(fields)]
}
