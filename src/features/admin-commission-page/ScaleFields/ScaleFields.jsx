import messages from '@/features/admin-commission-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import AmountInput from '@/features/admin-commission-page/AmountInput/AmountInput.jsx'
import {
	addBracket,
	changeBracket,
} from '@/features/admin-commission-page/CommissionScales/commissionDrafts.js'
import RemoveRowDialog from '@/features/admin-commission-page/RemoveRowDialog/RemoveRowDialog.jsx'
import {
	MAX_BRACKETS,
	MAX_RATE_PERCENT,
	MAX_SERVICE_FEE,
} from '@/features/admin-commission-page/CommissionScales/validateCommissionScale.js'
import {
	useBracketRemoval,
	useFieldError,
} from '@/features/admin-commission-page/ScaleFields/ScaleFields.hooks.js'
import text from '@/features/admin-commission-page/CommissionScales/commissionText.module.css'
import styles from '@/features/admin-commission-page/ScaleFields/ScaleFields.module.css'

// The fields of one commission scale, inside a tier's or a restaurant's form. errors are keyed
// by the field's path, which starts with fieldPrefix.
export default function ScaleFields({ scale, errors, fieldPrefix, onChange }) {
	const t = useTranslations(messages)
	const fieldError = useFieldError(errors)
	const atMaximum = scale.brackets.length >= MAX_BRACKETS
	const bracketsError = fieldError(`${fieldPrefix}brackets`)
	const bracketRemoval = useBracketRemoval(scale, onChange)

	return (
		<div className={styles.scale}>
			<div className={styles.serviceFee}>
				<AmountInput
					max={String(MAX_SERVICE_FEE)}
					label={t('serviceFee')}
					value={scale.serviceFee}
					error={fieldError(`${fieldPrefix}serviceFee`)}
					onChange={(serviceFee) =>
						onChange({ ...scale, serviceFee })
					}
				/>
			</div>
			<fieldset className={styles.brackets}>
				<legend>{t('commissionBrackets')}</legend>
				<p className={text.description}>{t('lowerLimitsNote')}</p>
				<ol className={styles.bracketList}>
					{scale.brackets.map((bracket, index) => {
						const number = index + 1
						const isFirst = index === 0
						const field = `${fieldPrefix}brackets.${index}.`
						return (
							<li key={index} className={styles.bracket}>
								<span className={styles.bracketName}>
									{t('bracket', { number })}
								</span>
								<AmountInput
									label={t('lowerLimit')}
									value={bracket.lowerLimit}
									disabled={isFirst}
									error={fieldError(`${field}lowerLimit`)}
									onChange={(lowerLimit) =>
										onChange(
											changeBracket(scale, index, {
												lowerLimit,
											}),
										)
									}
								/>
								<AmountInput
									max={String(MAX_RATE_PERCENT)}
									label={t('ratePercent')}
									value={bracket.ratePercent}
									error={fieldError(`${field}ratePercent`)}
									onChange={(ratePercent) =>
										onChange(
											changeBracket(scale, index, {
												ratePercent,
											}),
										)
									}
								/>
								{!isFirst && (
									<Button
										className={styles.removeBracket}
										size="s"
										variant="secondary"
										label="×"
										aria-label={t('removeBracket', {
											number,
										})}
										onClick={() =>
											bracketRemoval.ask(index)
										}
									/>
								)}
							</li>
						)
					})}
				</ol>
				{bracketsError && <p className={text.error}>{bracketsError}</p>}
				{atMaximum ? (
					<p className={text.description}>
						{t('maxBrackets', { max: MAX_BRACKETS })}
					</p>
				) : (
					<Button
						className={styles.addBracket}
						size="s"
						variant="secondary"
						label={t('addBracket')}
						onClick={() => onChange(addBracket(scale))}
					/>
				)}
			</fieldset>
			<RemoveRowDialog
				removal={bracketRemoval}
				titleKey="removeBracketTitle"
			/>
		</div>
	)
}
