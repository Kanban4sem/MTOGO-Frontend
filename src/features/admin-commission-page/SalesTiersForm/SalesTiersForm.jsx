import messages from '@/features/admin-commission-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import AmountInput from '@/features/admin-commission-page/AmountInput/AmountInput.jsx'
import FormFooter from '@/features/admin-commission-page/FormFooter/FormFooter.jsx'
import RemoveRowDialog from '@/features/admin-commission-page/RemoveRowDialog/RemoveRowDialog.jsx'
import SaveDialogs from '@/features/admin-commission-page/SaveDialogs/SaveDialogs.jsx'
import ScaleFields from '@/features/admin-commission-page/ScaleFields/ScaleFields.jsx'
import { useFieldError } from '@/features/admin-commission-page/ScaleFields/ScaleFields.hooks.js'
import { MAX_TIERS } from '@/features/admin-commission-page/CommissionScales/validateCommissionScale.js'
import { useSalesTiersForm } from '@/features/admin-commission-page/SalesTiersForm/SalesTiersForm.hooks.js'
import text from '@/features/admin-commission-page/CommissionScales/commissionText.module.css'
import styles from '@/features/admin-commission-page/SalesTiersForm/SalesTiersForm.module.css'

export default function SalesTiersForm({ savedTiers, onSaved }) {
	const t = useTranslations(messages)
	const form = useSalesTiersForm(savedTiers, onSaved)
	const {
		tiers,
		errors,
		isInvalid,
		failure,
		hasChanges,
		isSaving,
		changeTier,
		addTier,
		tierRemoval,
		saveTiers,
		discard,
	} = form
	const fieldError = useFieldError(errors)
	const tiersError = fieldError('tiers')

	return (
		<form
			className={styles.form}
			onSubmit={saveTiers}
			noValidate
			aria-busy={isSaving}
			aria-labelledby="sales-tiers-title"
		>
			<h2 id="sales-tiers-title">{t('salesTiers')}</h2>
			<p className={text.description}>{t('salesTiersDescription')}</p>
			<fieldset className={styles.tiers} disabled={isSaving}>
				{tiers.map((tier, index) => {
					const isDefault = index === 0
					const number = index + 1
					return (
						<fieldset key={index} className={styles.tier}>
							<legend>
								{isDefault
									? t('defaultScale')
									: t('salesTier', { number })}
							</legend>
							{isDefault && (
								<p className={text.description}>
									{t('defaultScaleNote')}
								</p>
							)}
							<div className={styles.minimumSales}>
								<AmountInput
									label={t('minimumSales')}
									value={tier.minimumSales}
									disabled={isDefault}
									error={fieldError(
										`tiers.${index}.minimumSales`,
									)}
									onChange={(minimumSales) =>
										changeTier(index, { minimumSales })
									}
								/>
							</div>
							<ScaleFields
								scale={tier.scale}
								errors={errors}
								fieldPrefix={`tiers.${index}.scale.`}
								onChange={(scale) =>
									changeTier(index, { scale })
								}
							/>
							{!isDefault && (
								<Button
									className={styles.removeTier}
									size="s"
									variant="secondary"
									label={t('removeTier', { number })}
									onClick={() => tierRemoval.ask(index)}
								/>
							)}
						</fieldset>
					)
				})}
				{tiersError && <p className={text.error}>{tiersError}</p>}
				{tiers.length >= MAX_TIERS ? (
					<p className={text.description}>
						{t('maxTiers', { max: MAX_TIERS })}
					</p>
				) : (
					<Button
						className={styles.addTier}
						variant="secondary"
						label={t('addTier')}
						onClick={addTier}
					/>
				)}
			</fieldset>
			<FormFooter isInvalid={isInvalid} failure={failure}>
				<Button
					variant="secondary"
					label={t('discardChanges')}
					disabled={!hasChanges || isSaving}
					onClick={discard}
				/>
				<Button
					type="submit"
					label={isSaving ? t('saving') : t('saveTiers')}
					disabled={!hasChanges || isSaving}
				/>
			</FormFooter>
			<SaveDialogs
				dialogs={form.saveDialogs}
				saveTitle={t('confirmSaveTiersTitle')}
				saveText={t('confirmSaveTiersText')}
			/>
			<RemoveRowDialog removal={tierRemoval} titleKey="removeTierTitle" />
		</form>
	)
}
