import messages from '@/features/admin-commission-page/messages.json'
import { useState } from 'react'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import SalesTiersForm from '@/features/admin-commission-page/SalesTiersForm/SalesTiersForm.jsx'
import RestaurantScales from '@/features/admin-commission-page/RestaurantScales/RestaurantScales.jsx'
import { useCommissionScalesRequest } from '@/features/admin-commission-page/CommissionScales/CommissionScales.hooks.js'
import styles from '@/features/admin-commission-page/CommissionScales/CommissionScales.module.css'

function CommissionScalesEditor({ scales }) {
	// The saved tiers, so a new own scale copies the default scale as it is saved, not as drafted.
	const [savedTiers, setSavedTiers] = useState(scales.tiers)

	return (
		<>
			<SalesTiersForm savedTiers={savedTiers} onSaved={setSavedTiers} />
			<RestaurantScales
				initialScales={scales.restaurants}
				allRestaurants={scales.allRestaurants}
				defaultScale={savedTiers[0].scale}
			/>
		</>
	)
}

export default function CommissionScales() {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	const {
		data: scales,
		isLoading,
		error,
		reload,
	} = useCommissionScalesRequest()

	return (
		<section
			className={styles.page}
			aria-labelledby="commission-scales-title"
		>
			<h1 id="commission-scales-title">{t('commissionScales')}</h1>
			{isLoading ? (
				<RequestState title={t('loadingScales')} isLoading />
			) : error ? (
				<RequestState title={t('scalesFailed')}>
					{getRequestErrorMessage(error, language)}{' '}
					<Button label={t('retry')} size="s" onClick={reload} />
				</RequestState>
			) : (
				<CommissionScalesEditor scales={scales} />
			)}
		</section>
	)
}
