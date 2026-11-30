import messages from '@/features/admin-commission-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import ConfirmDialog from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.jsx'
import { fieldNameParts } from '@/features/admin-commission-page/CommissionScales/fieldNameParts.js'

// The pop-ups of a commission form's save: every broken rule with its field, or the question
// whether to save. dialogs is the saveDialogs of useCommissionForm. scaleName, such as the
// restaurant's name, starts each field's name when the paths don't name the scale themselves.
export default function SaveDialogs({
	dialogs,
	scaleName,
	saveTitle,
	saveText,
}) {
	const t = useTranslations(messages)
	const {
		brokenRules,
		isShowingErrors,
		isConfirmingSave,
		confirmSave,
		close,
	} = dialogs

	function nameOf(field) {
		const parts = fieldNameParts(field).map(({ key, values }) =>
			t(key, values),
		)
		return (scaleName ? [scaleName, ...parts] : parts).join(' › ')
	}

	return (
		<>
			<ConfirmDialog
				isOpen={isShowingErrors}
				title={t('invalidTitle')}
				cancelLabel={t('correctFields')}
				onCancel={close}
			>
				<p>{t('invalidText')}</p>
				<ul>
					{brokenRules.map(({ field, rule }) => (
						<li key={`${field} ${rule}`}>
							<strong>{nameOf(field)}</strong>: {t(rule)}
						</li>
					))}
				</ul>
			</ConfirmDialog>
			<ConfirmDialog
				isOpen={isConfirmingSave}
				title={saveTitle}
				cancelLabel={t('keepEditing')}
				confirmLabel={t('confirmSave')}
				onConfirm={confirmSave}
				onCancel={close}
			>
				<p>{saveText}</p>
			</ConfirmDialog>
		</>
	)
}
