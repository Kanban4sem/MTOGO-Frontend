import { useState } from 'react'
import { translate } from '@/shared/i18n/translate.js'
import messages from '@/features/admin-commission-page/messages.json'
import { usePendingRemoval } from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.hooks.js'
import { useCommissionForm } from '@/features/admin-commission-page/CommissionScales/CommissionScales.hooks.js'
import {
	toScaleDraft,
	toScaleRequest,
} from '@/features/admin-commission-page/CommissionScales/commissionDrafts.js'
import { validateScale } from '@/features/admin-commission-page/CommissionScales/validateCommissionScale.js'
import {
	removeRestaurantScale,
	saveRestaurantScale,
} from '@/features/admin-commission-page/services/commissionService.js'

function byRestaurantName(first, second) {
	return first.restaurantName.localeCompare(second.restaurantName)
}

export function useRestaurantScales(initialScales) {
	const [restaurantScales, setRestaurantScales] = useState(initialScales)
	const [isAdding, setIsAdding] = useState(false)

	function storeScale(saved) {
		setRestaurantScales((current) =>
			[
				...current.filter(
					({ restaurantId }) => restaurantId !== saved.restaurantId,
				),
				saved,
			].sort(byRestaurantName),
		)
	}

	function dropScale({ restaurantId }) {
		setRestaurantScales((current) =>
			current.filter((scale) => scale.restaurantId !== restaurantId),
		)
	}

	return {
		restaurantScales,
		isAdding,
		setIsAdding,
		storeScale,
		dropScale,
	}
}

async function saveScale(restaurantId, scale) {
	return saveRestaurantScale(restaurantId, toScaleRequest(scale))
}

function savedMessage(restaurant) {
	return (language) =>
		translate(messages, language, 'scaleSaved', { restaurant })
}

export function useRestaurantScaleForm(restaurantScale, onSaved, onRemoved) {
	const { restaurantId, restaurantName } = restaurantScale
	const form = useCommissionForm({
		initialDraft: toScaleDraft(restaurantScale.scale),
		validate: validateScale,
	})

	function save(event) {
		return form.submit(
			event,
			async (draft) => {
				const saved = await saveScale(restaurantId, draft)
				onSaved(saved)
				return toScaleDraft(saved.scale)
			},
			savedMessage(restaurantName),
		)
	}

	// Removing the scale asks first, and only Yes sends it.
	const removal = usePendingRemoval(() =>
		form.remove(
			() => removeRestaurantScale(restaurantId),
			() => onRemoved(restaurantScale),
		),
	)

	return {
		...form,
		save,
		removal,
	}
}

// A new own scale names its restaurant, and starts as a copy of the default scale.
function validateNewScale({ restaurantId, scale }) {
	const errors = restaurantId
		? []
		: [{ field: 'restaurantId', rule: 'restaurantRequired' }]
	for (const { field, rule } of validateScale(scale)) {
		errors.push({ field: `scale.${field}`, rule })
	}
	return errors
}

export function useNewRestaurantScaleForm(defaultScale, restaurants, onSaved) {
	const form = useCommissionForm({
		initialDraft: { restaurantId: '', scale: toScaleDraft(defaultScale) },
		validate: validateNewScale,
	})

	function save(event) {
		const restaurant = restaurants.find(
			({ id }) => String(id) === form.draft.restaurantId,
		)
		return form.submit(
			event,
			async (draft) => {
				const saved = await saveScale(draft.restaurantId, draft.scale)
				onSaved(saved)
				return draft
			},
			savedMessage(restaurant?.name),
		)
	}

	return { ...form, save }
}
