import { expect, test, vi } from 'vitest'
import { findAddressSuggestions } from '@/shared/services/addressSuggestionService.js'

const DRAGØR = { vejnavn: 'Nørregade', postnr: '2791', postnrnavn: 'Dragør' }

// The register's suggestion, and the street, postal code and city it fills in, or SKIPPED.
const ADDRESS_SUGGESTION_FIELDS = [
	[
		'an adresse with floor and door',
		'adresse',
		{ husnr: '10', etage: '2', dør: 'th' },
		'Nørregade 10, 2. th',
	],
	[
		'an adresse with floor only',
		'adresse',
		{ husnr: '10', etage: 'st' },
		'Nørregade 10, st.',
	],
	[
		'an adresse with door only',
		'adresse',
		{ husnr: '10', dør: '3' },
		'Nørregade 10, 3',
	],
	[
		'an adgangsadresse without floor or door',
		'adgangsadresse',
		{ husnr: '10' },
		'Nørregade 10',
	],
	[
		'a house number with a letter',
		'adgangsadresse',
		{ husnr: '10B' },
		'Nørregade 10B',
	],
	['a suggestion without husnr', 'vejnavn', {}, 'SKIPPED'],
]

for (const [description, type, address, street] of ADDRESS_SUGGESTION_FIELDS) {
	test(`address-suggestion-fields: ${description} gives ${street}`, async () => {
		vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', 'pub-key')
		vi.stubGlobal('fetch', () =>
			Response.json([
				{
					type,
					forslagstekst: 'Forslag',
					data: { ...DRAGØR, ...address },
				},
			]),
		)

		const suggestions = await findAddressSuggestions('Nørregade')

		expect(suggestions).toEqual(
			street === 'SKIPPED'
				? []
				: [
						{
							text: 'Forslag',
							street,
							postalCode: '2791',
							city: 'Dragør',
						},
					],
		)
	})
}
