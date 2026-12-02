// A row names its outcome or setup by a key in a table of functions, so a misspelt key fails with
// the key instead of "not a function".
export function rowValue(table, key) {
	if (!Object.hasOwn(table, key)) throw new Error(`Unknown row value: ${key}`)
	return table[key]
}
