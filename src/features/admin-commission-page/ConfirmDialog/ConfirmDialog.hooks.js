import { useState } from 'react'

// What a pop-up asks to remove, such as a row's index, until the admin answers. remove gets it on Yes.
export function usePendingRemoval(remove) {
	const [target, setTarget] = useState(null)

	return {
		target,
		isAsking: target !== null,
		ask: setTarget,
		confirm: () => {
			setTarget(null)
			return remove(target)
		},
		cancel: () => setTarget(null),
	}
}
