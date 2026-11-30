import { registerHooks } from 'node:module'

const sourceRoot = new URL('../../src/', import.meta.url)

// Lets node:test import modules from src/ the way Vite does: @/ is src/, and JSON needs its import attribute.
// Import the source modules dynamically after this one, so the hooks are registered before they resolve.
registerHooks({
	resolve(specifier, context, nextResolve) {
		const target = specifier.startsWith('@/')
			? new URL(specifier.slice(2), sourceRoot).href
			: specifier
		const resolution = nextResolve(target, context)
		if (resolution.url.endsWith('.json')) {
			return { ...resolution, importAttributes: { type: 'json' } }
		}
		return resolution
	},
})

export function importSource(path) {
	return import(new URL(path, sourceRoot).href)
}
