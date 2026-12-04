import { useEffect, useRef, useState } from 'react'

export function useSubmission() {
	const active = useRef(null)
	const [pending, setPending] = useState(false)
	const [error, setError] = useState(null)

	useEffect(() => () => active.current?.abort(), [])

	async function submit(save, onSuccess, onFailure) {
		if (active.current) return
		const controller = new AbortController()
		active.current = controller
		setPending(true)
		setError(null)
		try {
			const saved = await save(controller.signal)
			if (!controller.signal.aborted) onSuccess(saved)
		} catch (failure) {
			if (!controller.signal.aborted && failure.status !== 401) {
				setError(failure)
				onFailure?.(failure)
			}
		} finally {
			active.current = null
			if (!controller.signal.aborted) setPending(false)
		}
	}

	return { submit, pending, error }
}
