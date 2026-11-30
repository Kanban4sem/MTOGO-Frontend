import { usePendingRemoval } from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.hooks.js'
import { removeBracket } from '@/features/admin-commission-page/CommissionScales/commissionDrafts.js'
import messages from '@/features/admin-commission-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'

// The message for a broken rule, which the validation names after its message key.
export function useFieldError(errors) {
	const t = useTranslations(messages)
	return (field) => (errors[field] ? t(errors[field]) : undefined)
}

// Removing a bracket asks first, and only changes the draft.
export function useBracketRemoval(scale, onChange) {
	return usePendingRemoval((index) => onChange(removeBracket(scale, index)))
}
