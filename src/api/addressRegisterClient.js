// The one module besides client.js that talks HTTP. client.js puts /v1 in front of every path and sends the MTOGO
// access token, which must never reach the address register (ADR-012 in MTOGO-Backend).
const AUTOCOMPLETE_URL = 'https://api.danskadresseapi.dk/dawa/autocomplete'
const SUGGESTION_COUNT = 5

// The pub key is written into the bundle at build time. It works only from the domains registered on it.
function readKey() {
	return import.meta.env.VITE_ADDRESS_REGISTER_PUB_KEY?.trim()
}

export function hasAddressRegisterKey() {
	return Boolean(readKey())
}

// The register answers with Danish field names. A suggestion without a house number isn't a whole address.
function toSuggestion(suggestion) {
	const address = suggestion?.data
	if (!address?.vejnavn || !address.husnr) return []
	const floorAndDoor = [address.etage && `${address.etage}.`, address['dør']]
		.filter(Boolean)
		.join(' ')
	return [
		{
			text: suggestion.forslagstekst,
			street: [`${address.vejnavn} ${address.husnr}`, floorAndDoor]
				.filter(Boolean)
				.join(', '),
			postalCode: address.postnr ?? '',
			city: address.postnrnavn ?? '',
		},
	]
}

// Suggestions are a help, not a requirement: every refusal or failure gives no suggestions, and only an abort throws.
export async function suggestAddresses(text, signal) {
	const key = readKey()
	if (!key) return []
	const url = new URL(AUTOCOMPLETE_URL)
	url.search = new URLSearchParams({
		q: text,
		type: 'adresse',
		per_side: String(SUGGESTION_COUNT),
	})
	let suggestions
	try {
		const response = await fetch(url, {
			signal,
			headers: { Authorization: `Bearer ${key}` },
		})
		if (!response.ok) return []
		suggestions = await response.json()
	} catch (error) {
		if (error.name === 'AbortError') throw error
		return []
	}
	return Array.isArray(suggestions) ? suggestions.flatMap(toSuggestion) : []
}
