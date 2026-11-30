import messages from '@/features/admin-commission-page/messages.json'
import { translate } from '@/shared/i18n/translate.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import Select from '@/shared/components/Select/Select.jsx'
import { useNotification } from '@/shared/hooks/useNotification.js'
import FormFooter from '@/features/admin-commission-page/FormFooter/FormFooter.jsx'
import ScaleFields from '@/features/admin-commission-page/ScaleFields/ScaleFields.jsx'
import { useFieldError } from '@/features/admin-commission-page/ScaleFields/ScaleFields.hooks.js'
import ConfirmDialog from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.jsx'
import SaveDialogs from '@/features/admin-commission-page/SaveDialogs/SaveDialogs.jsx'
import {
	useNewRestaurantScaleForm,
	useRestaurantScaleForm,
	useRestaurantScales,
} from '@/features/admin-commission-page/RestaurantScales/RestaurantScales.hooks.js'
import text from '@/features/admin-commission-page/CommissionScales/commissionText.module.css'
import styles from '@/features/admin-commission-page/RestaurantScales/RestaurantScales.module.css'

function RestaurantScaleForm({ restaurantScale, onSaved, onRemoved }) {
	const t = useTranslations(messages)
	const form = useRestaurantScaleForm(restaurantScale, onSaved, onRemoved)
	const {
		draft,
		setDraft,
		errors,
		isInvalid,
		failure,
		hasChanges,
		isSaving,
		isRemoving,
		isBusy,
		save,
		discard,
		removal,
	} = form
	const titleId = `restaurant-scale-${restaurantScale.restaurantId}`
	const restaurant = restaurantScale.restaurantName

	return (
		<form
			className={styles.card}
			onSubmit={save}
			noValidate
			aria-busy={isBusy}
			aria-labelledby={titleId}
		>
			<h3 id={titleId}>{restaurantScale.restaurantName}</h3>
			<fieldset className={styles.fields} disabled={isBusy}>
				<ScaleFields
					scale={draft}
					errors={errors}
					fieldPrefix=""
					onChange={setDraft}
				/>
			</fieldset>
			<FormFooter isInvalid={isInvalid} failure={failure}>
				<Button
					className={styles.remove}
					variant="secondary"
					label={isRemoving ? t('removing') : t('removeScale')}
					disabled={isBusy}
					onClick={() => removal.ask(restaurantScale)}
				/>
				<Button
					variant="secondary"
					label={t('discardChanges')}
					disabled={!hasChanges || isBusy}
					onClick={discard}
				/>
				<Button
					type="submit"
					label={isSaving ? t('saving') : t('saveScale')}
					disabled={!hasChanges || isBusy}
				/>
			</FormFooter>
			<SaveDialogs
				dialogs={form.saveDialogs}
				scaleName={restaurant}
				saveTitle={t('confirmSaveScaleTitle', { restaurant })}
				saveText={t('confirmSaveScaleText', { restaurant })}
			/>
			<ConfirmDialog
				isOpen={removal.isAsking}
				title={t('removeTitle', { restaurant })}
				cancelLabel={t('keepIt')}
				confirmLabel={t('confirmRemove')}
				onConfirm={removal.confirm}
				onCancel={removal.cancel}
			>
				<p>{t('removeText', { restaurant })}</p>
			</ConfirmDialog>
		</form>
	)
}

function NewRestaurantScaleForm({
	defaultScale,
	restaurants,
	onSaved,
	onCancel,
}) {
	const t = useTranslations(messages)
	const form = useNewRestaurantScaleForm(defaultScale, restaurants, onSaved)
	const { draft, setDraft, errors, isInvalid, failure, isSaving, save } = form
	const restaurant = restaurants.find(
		({ id }) => String(id) === draft.restaurantId,
	)?.name
	const fieldError = useFieldError(errors)
	const restaurantError = fieldError('restaurantId')

	return (
		<form
			className={styles.card}
			onSubmit={save}
			noValidate
			aria-busy={isSaving}
			aria-labelledby="new-restaurant-scale-title"
		>
			<h3 id="new-restaurant-scale-title">{t('newOwnScale')}</h3>
			<fieldset className={styles.fields} disabled={isSaving}>
				<div className={styles.restaurant}>
					<Select
						id="new-restaurant-scale-restaurant"
						label={t('restaurant')}
						value={draft.restaurantId}
						options={[
							{ value: '', label: t('chooseRestaurant') },
							...restaurants.map(
								({ id, name, acceptsOrders }) => ({
									value: String(id),
									label: acceptsOrders
										? name
										: t('acceptsNoOrders', { name }),
								}),
							),
						]}
						onChange={(event) =>
							setDraft({
								...draft,
								restaurantId: event.target.value,
							})
						}
						{...(restaurantError && {
							'aria-invalid': true,
							'aria-describedby': 'new-restaurant-scale-error',
						})}
					/>
					{restaurantError && (
						<p
							id="new-restaurant-scale-error"
							className={text.error}
						>
							{restaurantError}
						</p>
					)}
				</div>
				<ScaleFields
					scale={draft.scale}
					errors={errors}
					fieldPrefix="scale."
					onChange={(scale) => setDraft({ ...draft, scale })}
				/>
			</fieldset>
			<FormFooter isInvalid={isInvalid} failure={failure}>
				<Button
					variant="secondary"
					label={t('cancel')}
					disabled={isSaving}
					onClick={onCancel}
				/>
				<Button
					type="submit"
					label={isSaving ? t('saving') : t('saveScale')}
					disabled={isSaving}
				/>
			</FormFooter>
			<SaveDialogs
				dialogs={form.saveDialogs}
				scaleName={restaurant ?? t('newOwnScale')}
				saveTitle={t('confirmSaveScaleTitle', { restaurant })}
				saveText={t('confirmSaveScaleText', { restaurant })}
			/>
		</form>
	)
}

export default function RestaurantScales({
	initialScales,
	allRestaurants,
	defaultScale,
}) {
	const t = useTranslations(messages)
	const notify = useNotification()
	const { restaurantScales, isAdding, setIsAdding, storeScale, dropScale } =
		useRestaurantScales(initialScales)
	const withoutScale = allRestaurants.filter(
		({ id }) =>
			!restaurantScales.some(({ restaurantId }) => restaurantId === id),
	)

	function addScale(saved) {
		storeScale(saved)
		setIsAdding(false)
	}

	function removeScale(restaurantScale) {
		dropScale(restaurantScale)
		notify(
			(language) =>
				translate(messages, language, 'scaleRemoved', {
					restaurant: restaurantScale.restaurantName,
				}),
			'success',
		)
	}

	return (
		<section
			className={styles.section}
			aria-labelledby="restaurant-scales-title"
		>
			<h2 id="restaurant-scales-title">{t('restaurantScales')}</h2>
			<p className={text.description}>
				{t('restaurantScalesDescription')}
			</p>
			{restaurantScales.length === 0 && !isAdding && (
				<p className={text.description}>{t('noRestaurantScales')}</p>
			)}
			{restaurantScales.map((restaurantScale) => (
				<RestaurantScaleForm
					key={restaurantScale.restaurantId}
					restaurantScale={restaurantScale}
					onSaved={storeScale}
					onRemoved={removeScale}
				/>
			))}
			{isAdding ? (
				<NewRestaurantScaleForm
					defaultScale={defaultScale}
					restaurants={withoutScale}
					onSaved={addScale}
					onCancel={() => setIsAdding(false)}
				/>
			) : withoutScale.length === 0 ? (
				<p className={text.description}>
					{t('everyRestaurantHasScale')}
				</p>
			) : (
				<Button
					className={styles.add}
					variant="secondary"
					label={t('giveOwnScale')}
					onClick={() => setIsAdding(true)}
				/>
			)}
		</section>
	)
}
