import { translate } from '@/shared/i18n/translate.js'
import { getRefusedAddressFields } from '@/shared/utils/addressFieldErrors.js'
import messages from '@/shared/utils/validateDeliveryAddress.messages.json'

const MAX_TEXT_LENGTH = 100

// The backend's AddressFieldRules.STREET_PATTERN, matched against the whole street as Bean Validation does.
// Java's \s and . are narrower than JavaScript's, so they are spelt out to flag exactly what the backend refuses.
const JAVA_SPACE = '[ \\t\\n\\x0B\\f\\r]'
const JAVA_NOT_SPACE_OR_COMMA = '[^ \\t\\n\\x0B\\f\\r,]'
const JAVA_ANY = '[^\\n\\r\\u0085\\u2028\\u2029]'
const STREET_PATTERN = new RegExp(
	`^${JAVA_SPACE}*${JAVA_NOT_SPACE_OR_COMMA}[^,]*${JAVA_SPACE}[1-9]\\d{0,2}\\p{L}?${JAVA_SPACE}*(,${JAVA_ANY}*)?$`,
	'u',
)

const REFUSAL_KEYS = {
	street: 'addressNotFound',
	postalCode: 'postalCodeMismatch',
}

export function validateDeliveryAddress({ street, postalCode, city }) {
	const errors = {}
	if (!street) errors.street = 'missingStreet'
	else if (street.length > MAX_TEXT_LENGTH) errors.street = 'streetTooLong'
	else if (!STREET_PATTERN.test(street)) errors.street = 'missingHouseNumber'
	if (!/^\d{4}$/.test(postalCode)) errors.postalCode = 'invalidPostalCode'
	if (!city) errors.city = 'missingCity'
	else if (city.length > MAX_TEXT_LENGTH) errors.city = 'cityTooLong'
	return errors
}

// The message keys for the delivery address fields a 400 refuses, empty when it names none of them.
export function getDeliveryAddressRefusal(error) {
	return Object.fromEntries(
		getRefusedAddressFields(error)
			.filter((field) => Object.hasOwn(REFUSAL_KEYS, field))
			.map((field) => [field, REFUSAL_KEYS[field]]),
	)
}

export function formatAddressError(key, language) {
	return (
		key &&
		translate(messages, language, key, { maxLength: MAX_TEXT_LENGTH })
	)
}

export function formatAddressErrors(errors, language) {
	return Object.values(errors)
		.map((key) => formatAddressError(key, language))
		.join(' ')
}
