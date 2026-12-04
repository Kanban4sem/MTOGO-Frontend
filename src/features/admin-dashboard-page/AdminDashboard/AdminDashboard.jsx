import { useId } from 'react'
import { useMobileViewport } from '@/shared/hooks/useMobileViewport.js'
import { Link } from 'react-router-dom'
import messages from '@/features/admin-dashboard-page/messages.json'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import {
	getAdminMtogoPath,
	getAdminRestaurantViewPath,
} from '@/shared/data/paths.js'
import DashboardPeriod from '@/features/admin-dashboard-page/DashboardPeriod/DashboardPeriod.jsx'
import DashboardHeading from '@/features/admin-dashboard-page/DashboardHeading/DashboardHeading.jsx'
import FiguresRequest from '@/features/admin-dashboard-page/FiguresRequest/FiguresRequest.jsx'
import FigureTiles from '@/features/admin-dashboard-page/FigureTiles/FigureTiles.jsx'
import {
	DASHBOARD_DEFINITIONS,
	getFigureLabel,
} from '@/features/admin-dashboard-page/FigureTiles/dashboardFigures.js'
import { useAdminDashboard } from '@/features/admin-dashboard-page/AdminDashboard/AdminDashboard.hooks.js'
import styles from '@/features/admin-dashboard-page/AdminDashboard/AdminDashboard.module.css'

function TotalFigures({ figures, days }) {
	const t = useTranslations(messages)

	return (
		<section aria-labelledby="dashboard-total-title">
			<h2 id="dashboard-total-title">{t('allOfMtogo')}</h2>
			<FigureTiles
				definitions={DASHBOARD_DEFINITIONS}
				figures={figures}
			/>
			<Link className={styles.detailsLink} to={getAdminMtogoPath(days)}>
				{t('showDetails')}
			</Link>
		</section>
	)
}

function RestaurantCard({ restaurant, days }) {
	const titleId = useId()
	const { language } = useLanguage()
	const t = useTranslations(messages)

	return (
		<article className={styles.restaurantCard} aria-labelledby={titleId}>
			<h3 id={titleId}>
				<Link to={getAdminRestaurantViewPath(restaurant.id, days)}>
					{restaurant.name}
				</Link>
			</h3>
			<dl>
				{DASHBOARD_DEFINITIONS.map((definition) => (
					<div key={definition.key}>
						<dt>{getFigureLabel(definition, t, language)}</dt>
						<dd>
							{definition.format(
								definition.read(restaurant),
								language,
							)}
						</dd>
					</div>
				))}
				<div>
					<dt>{t('acceptsOrders')}</dt>
					<dd>
						<StatusBadge>
							{t(restaurant.acceptsOrders ? 'yes' : 'no')}
						</StatusBadge>
					</dd>
				</div>
			</dl>
		</article>
	)
}

function RestaurantFigures({ restaurants, days }) {
	const isMobile = useMobileViewport()
	const { language } = useLanguage()
	const t = useTranslations(messages)

	return (
		<section aria-labelledby="dashboard-restaurants-title">
			<h2 id="dashboard-restaurants-title">{t('restaurants')}</h2>
			{restaurants.length === 0 ? (
				<RequestState title={t('noRestaurants')} headingLevel="h3" />
			) : isMobile ? (
				<div className={styles.restaurantCards}>
					{restaurants.map((restaurant) => (
						<RestaurantCard
							key={restaurant.id}
							restaurant={restaurant}
							days={days}
						/>
					))}
				</div>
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
								{DASHBOARD_DEFINITIONS.map((definition) => (
									<th key={definition.key} scope="col">
										{getFigureLabel(
											definition,
											t,
											language,
										)}
									</th>
								))}
								<th scope="col">{t('acceptsOrders')}</th>
							</tr>
						</thead>
						<tbody>
							{restaurants.map((restaurant) => (
								<tr key={restaurant.id}>
									<th scope="row">{restaurant.name}</th>
									{DASHBOARD_DEFINITIONS.map((definition) => (
										<td key={definition.key}>
											{definition.format(
												definition.read(restaurant),
												language,
											)}
										</td>
									))}
									<td>
										<StatusBadge>
											{t(
												restaurant.acceptsOrders
													? 'yes'
													: 'no',
											)}
										</StatusBadge>
										<Link
											className={styles.restaurantLink}
											aria-label={restaurant.name}
											to={getAdminRestaurantViewPath(
												restaurant.id,
												days,
											)}
										/>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</section>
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
			<DashboardHeading
				titleId="admin-dashboard-title"
				title={t('dashboard')}
				isLoading={isLoading}
				onRefresh={reload}
			/>
			<DashboardPeriod days={days} onSelect={selectPeriod} />
			<FiguresRequest isLoading={isLoading} error={error}>
				{() => (
					<>
						<TotalFigures figures={dashboard.total} days={days} />
						<RestaurantFigures
							restaurants={dashboard.restaurants}
							days={days}
						/>
					</>
				)}
			</FiguresRequest>
		</section>
	)
}
