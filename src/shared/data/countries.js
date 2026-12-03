// The only country MTOGO delivers in, as the backend stores it.
export const DENMARK = 'Denmark'

export function getCountryName(country, language) {
	if (country === DENMARK && language === 'da') return 'Danmark'
	return country
}
