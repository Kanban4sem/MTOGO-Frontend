import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// jsdom exposes dialog elements without the browser's modal methods.
const dialog = globalThis.HTMLDialogElement?.prototype
if (dialog && !dialog.showModal) {
	dialog.showModal = function () {
		this.setAttribute('open', '')
	}
	dialog.close = function () {
		this.removeAttribute('open')
	}
}

// A developer's .env.local may hold the address register key, and the tests must not depend on it.
// A test that needs the key stubs it.
beforeEach(() => {
	vi.stubEnv('VITE_ADDRESS_REGISTER_PUB_KEY', '')
})

afterEach(() => {
	cleanup()
	// A test file in the Node environment has no localStorage.
	globalThis.localStorage?.clear()
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
})
