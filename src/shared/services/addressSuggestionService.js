import {
	hasAddressRegisterKey,
	suggestAddresses,
} from '@/api/addressRegisterClient.js'

export function canSuggestAddresses() {
	return hasAddressRegisterKey()
}

export function findAddressSuggestions(text, signal) {
	return suggestAddresses(text, signal)
}
