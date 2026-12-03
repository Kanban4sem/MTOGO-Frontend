import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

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
