import { expect, test, vi } from 'vitest'
import { findAddressSuggestions } from '@/shared/services/addressSuggestionService.js'
import { ACCESS_TOKEN_KEY } from '@/shared/utils/authSession.js'
import { rowValue } from './support/tables.js'

const KEY = 'pub-key'
const SUGGESTION = {
	type: 'adgangsadresse',
	forslagstekst: 'Nørregade 10, 2791 Dragør',
	data: {
		vejnavn: 'Nørregade',
		husnr: '10',
		postnr: '2791',
		postnrnavn: 'Dragør',
	},
}
const FILLED = {
	text: 'Nørregade 10, 2791 Dragør',
	street: 'Nørregade 10',
	postalCode: '2791',
	city: 'Dragør',
}

const ANSWERS = {
	suggestions: () => Response.json([SUGGESTION]),
	'not a list': () => Response.json({ type: 'Error' }),
	401: () => Response.json({}, { status: 401 }),
	403: () => Response.json({ code: 'origin_not_allowed' }, { status: 403 }),
	429: () => Response.json({}, { status: 429 }),
	500: () => new Response('Server error', { status: 500 }),
	'network error': () => Promise.reject(new TypeError('Failed to fetch')),
}

// The key in the build, the register's answer, and the suggestions the customer gets.
const ADDRESS_REGISTER_REQUEST = [
	[KEY, 'suggestions', [FILLED]],
	[KEY, 'not a list', []],
	[KEY, 401, []],
	[KEY, 403, []],
	[KEY, 429, []],
	[KEY, 500, []],
	[KEY, 'network error', []],
	['', 'suggestions', []],
	['   ', 'suggestions', []],
]

for (const [key, answer, expected] of ADDRESS_REGISTER_REQUEST) {
	test(`address-register-request: key "${key}" and answer ${answer} gives ${expected.length} suggestions`, async () => {
		vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', key)
		const fetch = vi.fn(rowValue(ANSWERS, answer))
		vi.stubGlobal('fetch', fetch)

		const suggestions = await findAddressSuggestions('Nørregade 10')

		expect(suggestions).toEqual(expected)
		expect(fetch).toHaveBeenCalledTimes(key.trim() ? 1 : 0)
	})
}

test('address-register-request: one GET with the key and never the MTOGO access token', async () => {
	vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', KEY)
	localStorage.setItem(ACCESS_TOKEN_KEY, 'mtogo-token')
	const fetch = vi.fn(() => Response.json([]))
	vi.stubGlobal('fetch', fetch)
	const { signal } = new AbortController()

	await findAddressSuggestions('Nørregade 10', signal)

	expect(fetch).toHaveBeenCalledTimes(1)
	const [url, options] = fetch.mock.calls[0]
	const request = new URL(url)
	expect(request.origin + request.pathname).toBe(
		'https://api.danskadresseapi.dk/dawa/autocomplete',
	)
	expect(Object.fromEntries(request.searchParams)).toEqual({
		q: 'Nørregade 10',
		type: 'adresse',
		per_side: '5',
	})
	expect(options.method ?? 'GET').toBe('GET')
	expect(options.signal).toBe(signal)
	expect(options.headers).toEqual({ Authorization: `Bearer ${KEY}` })
	expect(JSON.stringify(options)).not.toContain('mtogo-token')
})

test('address-register-request: an abort reaches the caller', async () => {
	vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', KEY)
	vi.stubGlobal(
		'fetch',
		vi.fn(() => Promise.reject(new DOMException('Aborted', 'AbortError'))),
	)

	await expect(findAddressSuggestions('Nørregade 10')).rejects.toThrow(
		'Aborted',
	)
})
