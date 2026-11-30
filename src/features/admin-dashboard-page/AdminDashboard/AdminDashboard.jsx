import messages from '@/features/admin-dashboard-page/messages.json'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import Button from '@/shared/components/Button/Button.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import SubNavBar from '@/shared/components/SubNavBar/SubNavBar.jsx'
import { getOrderStatusName, ORDER_STATUS } from '@/shared/data/orderStatus.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import { PERIODS } from '@/features/admin-dashboard-page/AdminDashboard/dashboardPeriod.js'
import {
	formatCount,
	formatMinutes,
	formatOrdersPer24Hours,
	formatSales,
} from '@/features/admin-dashboard-page/AdminDashboard/formatFigure.js'
import { useAdminDashboard } from '@/features/admin-dashboard-page/AdminDashboard/AdminDashboard.hooks.js'
import styles from '@/features/admin-dashboard-page/AdminDashboard/AdminDashboard.module.css'

const OPEN_STATUSES = [
	ORDER_STATUS.PLACED,
	ORDER_STATUS.ACCEPTED,
	ORDER_STATUS.READY,
	ORDER_STATUS.PICKED_UP,
]

// Every figure from GET /v1/admin/dashboard, in the order the tiles and the table columns show them.
const FIGURES = [
	{
		key: 'openOrders',
		labelKey: 'openOrders',
		read: (figures) => figures.openOrders,
		format: formatCount,
	},
	...OPEN_STATUSES.map((status) => ({
		key: status,
		labelKey: 'openInStatus',
		status,
		read: (figures) => figures.openOrdersByStatus?.[status],
		format: formatCount,
	})),
	{
		key: 'ordersPer24Hours',
		labelKey: 'ordersPer24Hours',
		read: (figures) => figures.ordersPer24Hours,
		format: formatOrdersPer24Hours,
	},
	{
		key: 'rejectedOrders',
		labelKey: 'rejectedOrders',
		read: (figures) => figures.rejectedOrders,
		format: formatCount,
	},
	{
		key: 'sales',
		labelKey: 'sales',
		read: (figures) => figures.sales,
		format: formatSales,
	},
	{
		key: 'averageDeliveryTime',
		labelKey: 'averageDeliveryTime',
		read: (figures) => figures.averageDeliveryTimeMinutes,
		format: formatMinutes,
	},
	...[
		['acceptance', 'averageAcceptanceTime'],
		['preparation', 'averagePreparationTime'],
		['pickup', 'averagePickupTime'],
		['transit', 'averageTransitTime'],
	].map(([step, labelKey]) => ({
		key: step,
		labelKey,
		read: (figures) => figures.averageStepMinutes?.[step],
		format: formatMinutes,
	})),
]

function useFigureLabel() {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	return ({ labelKey, status }) =>
		t(labelKey, {
			statusName: status && getOrderStatusName({ status }, language),
		})
}

function TotalFigures({ figures }) {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	const label = useFigureLabel()

	return (
		<section aria-labelledby="dashboard-total-title">
			<h2 id="dashboard-total-title">{t('allOfMtogo')}</h2>
			<dl className={styles.tiles}>
				{FIGURES.map((figure) => (
					<div key={figure.key} className={styles.tile}>
						<dt>{label(figure)}</dt>
						<dd>{figure.format(figure.read(figures), language)}</dd>
					</div>
				))}
			</dl>
		</section>
	)
}

function RestaurantFigures({ restaurants }) {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	const label = useFigureLabel()

	return (
		<section aria-labelledby="dashboard-restaurants-title">
			<h2 id="dashboard-restaurants-title">{t('restaurants')}</h2>
			{restaurants.length === 0 ? (
				<RequestState title={t('noRestaurants')} headingLevel="h3" />
			) : (
				<div
					className={styles.tableScroll}
					role="region"
					aria-labelledby="dashboard-restaurants-title"
					tabIndex={0}
				>
					<table className={styles.table}>
						<thead>
							<tr>
								<th scope="col">{t('restaurant')}</th>
								<th scope="col">{t('acceptsOrders')}</th>
								{FIGURES.map((figure) => (
									<th key={figure.key} scope="col">
										{label(figure)}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{restaurants.map((restaurant) => (
								<tr key={restaurant.id}>
									<th scope="row">{restaurant.name}</th>
									<td>
										<span
											className={styles.acceptance}
											data-accepts={
												restaurant.acceptsOrders
											}
										>
											{restaurant.acceptsOrders
												? t('yes')
												: t('no')}
										</span>
									</td>
									{FIGURES.map((figure) => (
										<td key={figure.key}>
											{figure.format(
												figure.read(restaurant),
												language,
											)}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</section>
	)
}

function DashboardFigures({ dashboard, isLoading, error }) {
	const { language } = useLanguage()
	const t = useTranslations(messages)

	if (isLoading) return <RequestState title={t('loadingFigures')} isLoading />
	if (error) {
		return (
			<RequestState title={t('figuresFailed')}>
				{getRequestErrorMessage(error, language)}
			</RequestState>
		)
	}
	return (
		<>
			<TotalFigures figures={dashboard.total} />
			<RestaurantFigures restaurants={dashboard.restaurants} />
		</>
	)
}

export default function AdminDashboard() {
	const t = useTranslations(messages)
	const { days, selectPeriod, dashboard, isLoading, error, reload } =
		useAdminDashboard()

	return (
		<section
			className={styles.page}
			aria-labelledby="admin-dashboard-title"
		>
			<header className={styles.heading}>
				<h1 id="admin-dashboard-title">{t('dashboard')}</h1>
				<Button
					label={t('refreshFigures')}
					variant="secondary"
					disabled={isLoading}
					onClick={reload}
				/>
			</header>
			<SubNavBar
				label={t('choosePeriod')}
				options={PERIODS.map((period) => ({
					value: period.days,
					label: t(period.labelKey),
				}))}
				selected={days}
				onSelect={selectPeriod}
			/>
			<p className={styles.note}>
				{days === 1 ? t('periodNoteOneDay') : t('periodNote', { days })}
			</p>
			<DashboardFigures
				dashboard={dashboard}
				isLoading={isLoading}
				error={error}
			/>
		</section>
	)
}
