import { translate } from '@/shared/i18n/translate.js'
import messages from '@/features/admin-commission-page/messages.json'
import { useCommissionForm } from '@/features/admin-commission-page/CommissionScales/CommissionScales.hooks.js'
import { usePendingRemoval } from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.hooks.js'
import {
	removeTier,
	toTierDrafts,
	toTiersRequest,
} from '@/features/admin-commission-page/CommissionScales/commissionDrafts.js'
import {
	MAX_TIERS,
	validateTiers,
} from '@/features/admin-commission-page/CommissionScales/validateCommissionScale.js'
import { replaceSalesTiers } from '@/features/admin-commission-page/services/commissionService.js'

export function useSalesTiersForm(savedTiers, onSaved) {
	const form = useCommissionForm({
		initialDraft: toTierDrafts(savedTiers),
		validate: validateTiers,
	})
	const { draft: tiers, setDraft } = form

	function changeTier(index, change) {
		setDraft(
			tiers.map((tier, current) =>
				current === index ? { ...tier, ...change } : tier,
			),
		)
	}

	// A new tier starts with a copy of the scale of the tier before it, and no minimum.
	function addTier() {
		if (tiers.length >= MAX_TIERS) return
		const previous = tiers[tiers.length - 1]
		setDraft([
			...tiers,
			{ minimumSales: '', scale: structuredClone(previous.scale) },
		])
	}

	// Removing a tier asks first, and only changes the draft.
	const tierRemoval = usePendingRemoval((index) =>
		setDraft(removeTier(tiers, index)),
	)

	function saveTiers(event) {
		return form.submit(
			event,
			async (draft) => {
				const saved = await replaceSalesTiers(toTiersRequest(draft))
				onSaved(saved)
				return toTierDrafts(saved)
			},
			(language) => translate(messages, language, 'tiersSaved'),
		)
	}

	return {
		...form,
		tiers,
		changeTier,
		addTier,
		tierRemoval,
		saveTiers,
	}
}
