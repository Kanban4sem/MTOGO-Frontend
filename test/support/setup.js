import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
	cleanup()
	// A test file in the Node environment has no localStorage.
	globalThis.localStorage?.clear()
	vi.unstubAllGlobals()
})
