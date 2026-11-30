import messages from '@/features/admin-commission-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import ConfirmDialog from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.jsx'

// Asks before a tier or a bracket is removed from the form. removal is a usePendingRemoval whose
// target is the row's index, and titleKey names the row with its number.
export default function RemoveRowDialog({ removal, titleKey }) {
	const t = useTranslations(messages)

	return (
		<ConfirmDialog
			isOpen={removal.isAsking}
			title={t(titleKey, { number: (removal.target ?? 0) + 1 })}
			cancelLabel={t('keepIt')}
			confirmLabel={t('confirmRemove')}
			onConfirm={removal.confirm}
			onCancel={removal.cancel}
		>
			<p>{t('removeRowText')}</p>
		</ConfirmDialog>
	)
}
