import { useState } from 'react'
import messages from '@/features/restaurant-profile-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import Checkbox from '@/shared/components/Checkbox/Checkbox.jsx'
import Input from '@/shared/components/Input/Input.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog.jsx'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useRestaurantProfile } from '@/features/restaurant-profile-page/RestaurantProfile/RestaurantProfile.hooks.js'
import styles from '@/features/restaurant-profile-page/RestaurantProfile/RestaurantProfile.module.css'

export default function RestaurantProfile() {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const [name, setName] = useState(null)
	const [confirmingDeactivation, setConfirmingDeactivation] = useState(false)
	const {
		data: restaurant,
		isLoading,
		error,
		reload,
		pending,
		failure,
		saveName,
		saveOrderAcceptance,
		saveActivation,
	} = useRestaurantProfile()

	if (isLoading) return <RequestState title={t('loading')} isLoading />
	if (error) {
		return (
			<section className={styles.page}>
				<RequestState title={t('loadFailed')}>
					{getRequestErrorMessage(error, language)}
				</RequestState>
				<Button label={t('retry')} onClick={reload} />
			</section>
		)
	}

	const draftName = name ?? restaurant.name
	const nameError = !draftName.trim()
		? t('nameRequired')
		: draftName.length > 100
			? t('nameTooLong')
			: null
	const isActive = restaurant.activation === 'ACTIVE'
	const isAdminDeactivated = restaurant.activation === 'DEACTIVATED_BY_ADMIN'

	async function submitName(event) {
		event.preventDefault()
		if (nameError || pending) return
		const saved = await saveName(draftName.trim())
		if (saved) setName(saved.name)
	}

	async function changeActivation(active) {
		setConfirmingDeactivation(false)
		await saveActivation(active)
	}

	return (
		<section
			className={styles.page}
			aria-labelledby="restaurant-settings-title"
		>
			<h1 id="restaurant-settings-title">{t('settings')}</h1>
			<form
				className={styles.card}
				aria-labelledby="restaurant-details-title"
				onSubmit={submitName}
			>
				<h2 id="restaurant-details-title">{t('restaurantDetails')}</h2>
				<Input
					label={t('restaurantName')}
					name="name"
					value={draftName}
					maxLength={100}
					required
					disabled={pending}
					error={nameError}
					showError
					onChange={(event) => setName(event.target.value)}
				/>
				<div className={styles.actions}>
					<Button
						type="submit"
						label={pending ? t('saving') : t('saveName')}
						disabled={
							pending ||
							!!nameError ||
							draftName === restaurant.name
						}
					/>
				</div>
			</form>
			<section
				className={styles.card}
				aria-labelledby="restaurant-availability-title"
			>
				<h2 id="restaurant-availability-title">{t('availability')}</h2>
				<Checkbox
					label={t('acceptsOrders')}
					checked={restaurant.acceptsOrders}
					disabled={pending}
					onChange={(event) =>
						void saveOrderAcceptance(event.target.checked)
					}
				/>
				<p>
					{t(
						isAdminDeactivated
							? 'adminDeactivated'
							: isActive
								? 'activeDescription'
								: 'restaurantDeactivatedDescription',
					)}
				</p>
				{isAdminDeactivated &&
					restaurant.deactivationReasons?.length > 0 && (
						<div className={styles.deactivationReasons}>
							<h3>{t('deactivationReasons')}</h3>
							<ol>
								{restaurant.deactivationReasons.map(
									(reason, index) => (
										<li key={index}>{reason}</li>
									),
								)}
							</ol>
						</div>
					)}
				{!isAdminDeactivated && (
					<div className={styles.actions}>
						<Button
							variant={isActive ? 'danger' : 'primary'}
							label={t(isActive ? 'deactivate' : 'reactivate')}
							disabled={pending}
							onClick={
								isActive
									? () => setConfirmingDeactivation(true)
									: () => void changeActivation(true)
							}
						/>
					</div>
				)}
			</section>
			{failure && (
				<p role="alert">
					{failure.status === 409
						? t('cannotReactivate')
						: getRequestErrorMessage(failure, language)}
				</p>
			)}
			<ConfirmDialog
				isOpen={confirmingDeactivation}
				title={t('confirmDeactivation')}
				cancelLabel={t('keepOpen')}
				confirmLabel={t('deactivate')}
				confirmVariant="danger"
				onCancel={() => setConfirmingDeactivation(false)}
				onConfirm={() => void changeActivation(false)}
			>
				<p>{t('deactivationConsequences')}</p>
			</ConfirmDialog>
		</section>
	)
}
