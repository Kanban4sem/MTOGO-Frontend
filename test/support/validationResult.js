// The broken rules as "field:rule" separated by spaces, or ACCEPT when there are none,
// which is the expected value in the validation tables.
export function describeErrors(errors) {
	return errors.length
		? errors.map(({ field, rule }) => `${field}:${rule}`).join(' ')
		: 'ACCEPT'
}
