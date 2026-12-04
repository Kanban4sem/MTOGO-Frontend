import { useSyncExternalStore } from 'react'

const MOBILE_VIEWPORT = '(width < 48rem)'

function subscribe(onChange) {
	const viewport = window.matchMedia?.(MOBILE_VIEWPORT)
	viewport?.addEventListener('change', onChange)
	return () => viewport?.removeEventListener('change', onChange)
}

function isMobileViewport() {
	return window.matchMedia?.(MOBILE_VIEWPORT).matches ?? false
}

export function useMobileViewport() {
	return useSyncExternalStore(subscribe, isMobileViewport)
}
