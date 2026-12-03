import { useEffect, useRef, useState } from 'react'
import { findAddressSuggestions } from '@/shared/services/addressSuggestionService.js'

const MIN_TEXT_LENGTH = 3
// Waiting for the customer to stop typing spends one lookup of the shared monthly quota per pause, not per key.
const TYPING_PAUSE_MS = 300

export function useAddressSuggestions(onPick) {
	const [suggestions, setSuggestions] = useState([])
	const [activeIndex, setActiveIndex] = useState(-1)
	const pendingLookup = useRef(null)
	const runningLookup = useRef(null)
	const isOpen = suggestions.length > 0

	function cancelLookup() {
		window.clearTimeout(pendingLookup.current)
		pendingLookup.current = null
		runningLookup.current?.abort()
		runningLookup.current = null
	}

	useEffect(() => cancelLookup, [])

	function close() {
		setSuggestions([])
		setActiveIndex(-1)
	}

	async function lookUp(text) {
		const controller = new AbortController()
		runningLookup.current = controller
		let found
		try {
			found = await findAddressSuggestions(text, controller.signal)
		} catch (error) {
			// Only an abort is thrown, when the customer typed on and the answer is outdated.
			if (error.name === 'AbortError') return
			throw error
		}
		if (controller.signal.aborted) return
		runningLookup.current = null
		setSuggestions(found)
		setActiveIndex(-1)
	}

	function changeText(value) {
		cancelLookup()
		const text = value.trim()
		if (text.length < MIN_TEXT_LENGTH) {
			close()
			return
		}
		pendingLookup.current = window.setTimeout(
			() => lookUp(text),
			TYPING_PAUSE_MS,
		)
	}

	function pick(suggestion) {
		cancelLookup()
		close()
		const { street, postalCode, city } = suggestion
		onPick({ street, postalCode, city })
	}

	function leave() {
		cancelLookup()
		close()
	}

	function moveThrough(event) {
		if (!isOpen) return
		const count = suggestions.length
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault()
				setActiveIndex((index) => (index + 1) % count)
				break
			case 'ArrowUp':
				event.preventDefault()
				setActiveIndex((index) => (index <= 0 ? count : index) - 1)
				break
			case 'Enter':
				// Without an active suggestion, Enter submits the form as usual.
				if (activeIndex < 0) return
				event.preventDefault()
				pick(suggestions[activeIndex])
				break
			case 'Escape':
				event.preventDefault()
				leave()
				break
		}
	}

	return {
		suggestions,
		activeIndex,
		isOpen,
		changeText,
		pick,
		leave,
		moveThrough,
	}
}
