import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import messages from '@/features/admin-dashboard-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import {
	getAdminDashboardPath,
	getAdminOrdersPath,
} from '@/shared/data/paths.js'
import DashboardHeading from '@/features/admin-dashboard-page/DashboardHeading/DashboardHeading.jsx'
import DashboardPeriod from '@/features/admin-dashboard-page/DashboardPeriod/DashboardPeriod.jsx'
import FiguresRequest from '@/features/admin-dashboard-page/FiguresRequest/FiguresRequest.jsx'
import RestaurantManagement from '@/features/admin-dashboard-page/RestaurantManagement/RestaurantManagement.jsx'
import FigureTiles from '@/features/admin-dashboard-page/FigureTiles/FigureTiles.jsx'
import {
	DETAIL_SECTIONS,
	getDefinitionsInSection,
	SECTION,
} from '@/features/admin-dashboard-page/FigureTiles/dashboardFigures.js'
import { useAdminDashboard } from '@/features/admin-dashboard-page/AdminDashboard/AdminDashboard.hooks.js'
import { findDetailFigures } from '@/features/admin-dashboard-page/DashboardDetail/findDetailFigures.js'
import styles from '@/features/admin-dashboard-page/DashboardDetail/DashboardDetail.module.css'

function DetailSection({ section, figures, restaurantId }) {
	const t = useTranslations(messages)
	const definitions = getDefinitionsInSection(section.key)
	const titleId = `dashboard-detail-${section.key}-title`
	const linkForStatus =
		restaurantId && section.key === SECTION.OPEN_ORDERS
			? ({ status }) => getAdminOrdersPath({ restaurantId, status })
			: undefined

	return (
		<section className={styles.section} aria-labelledby={titleId}>
			<h2 id={titleId}>{t(section.titleKey)}</h2>
			<p className={styles.lead}>{t(section.leadKey)}</p>
			<FigureTiles
				definitions={definitions.filter(
					(definition) => !definition.inLifecycle,
				)}
				figures={figures}
			/>
			{section.lifecycleLabelKey && (
				<FigureTiles
					definitions={definitions.filter(
						(definition) => definition.inLifecycle,
					)}
					figures={figures}
					ordered
					label={t(section.lifecycleLabelKey)}
					linkForFigure={linkForStatus}
				/>
			)}
		</section>
	)
}

function DetailFigures({ figures, days, restaurantId }) {
	const t = useTranslations(messages)

	if (figures === null) {
		return (
			<RequestState title={t('restaurantNotFound')} symbol="?">
				<Link to={getAdminDashboardPath(days)}>
					{t('backToDashboard')}
				</Link>
			</RequestState>
		)
	}
	return DETAIL_SECTIONS.map((section) => (
		<DetailSection
			key={section.key}
			section={section}
			figures={figures}
			restaurantId={restaurantId}
		/>
	))
}

function AcceptsOrders({ acceptsOrders }) {
	const t = useTranslations(messages)
	return (
		<p className={styles.acceptance}>
			{t('acceptsOrders')}{' '}
			<StatusBadge>{t(acceptsOrders ? 'yes' : 'no')}</StatusBadge>
		</p>
	)
}

// One component for both detail pages: a restaurant view, with the restaurant from the route,
// or the details for all of MTOGO. Both pick their figures from the whole dashboard.
export default function DashboardDetail({ forRestaurant = false }) {
	const t = useTranslations(messages)
	const { restaurantId } = useParams()
	const {
		days,
		selectPeriod,
		dashboard,
		isLoading,
		error,
		reload,
		markRestaurantDeactivated,
	} = useAdminDashboard()
	const figures =
		dashboard &&
		findDetailFigures(dashboard, forRestaurant ? restaurantId : undefined)
	const title = forRestaurant
		? (figures?.name ?? t('restaurantView'))
		: t('allOfMtogo')

	return (
		<section
			className={styles.page}
			aria-labelledby="dashboard-detail-title"
		>
			<Helmet title={title} />
			<Link className={styles.backLink} to={getAdminDashboardPath(days)}>
				{t('backToDashboard')}
			</Link>
			<DashboardHeading
				titleId="dashboard-detail-title"
				title={title}
				isLoading={isLoading}
				onRefresh={reload}
			/>
			{forRestaurant && figures && (
				<>
					<AcceptsOrders acceptsOrders={figures.acceptsOrders} />
					<Link
						className={styles.ordersLink}
						to={getAdminOrdersPath({ restaurantId })}
					>
						{t('viewRestaurantOrders')}
					</Link>
				</>
			)}
			<DashboardPeriod days={days} onSelect={selectPeriod} />
			{forRestaurant && figures && (
				<RestaurantManagement
					key={figures.id}
					restaurant={figures}
					onDeactivate={() => markRestaurantDeactivated(figures.id)}
				/>
			)}
			<FiguresRequest isLoading={isLoading} error={error}>
				{() => (
					<DetailFigures
						figures={figures}
						days={days}
						restaurantId={forRestaurant ? restaurantId : undefined}
					/>
				)}
			</FiguresRequest>
		</section>
	)
}
