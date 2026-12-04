import { Helmet } from 'react-helmet-async'
import Button from '@/shared/components/Button/Button.jsx'
import OrderPagination from '@/shared/components/OrderPagination/OrderPagination.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import Select from '@/shared/components/Select/Select.jsx'
import StatusBadge from '@/shared/components/StatusBadge/StatusBadge.jsx'
import { getOrderStatusName, ORDER_STATUS } from '@/shared/data/orderStatus.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { formatPrice } from '@/shared/utils/formatPrice.js'
import { formatOrderDate } from '@/shared/utils/orderDate.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import { listOrderRestaurants } from '@/features/admin-orders-page/services/adminOrderService.js'
import { useAdminOrders } from '@/features/admin-orders-page/AdminOrders/AdminOrders.hooks.js'
import messages from '@/features/admin-orders-page/messages.json'
import styles from '@/features/admin-orders-page/AdminOrders/AdminOrders.module.css'

function OrderFilters({ restaurantId, status, changeFilters }) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const {
		data: restaurants = [],
		isLoading,
		error,
		reload,
	} = useRequest(listOrderRestaurants)
	const restaurantOptions = restaurants.map(({ id, name }) => ({
		value: String(id),
		label: name,
	}))
	if (
		restaurantId &&
		!restaurantOptions.some(({ value }) => value === restaurantId)
	) {
		restaurantOptions.unshift({
			value: restaurantId,
			label: t('restaurantWithId', { restaurantId }),
		})
	}

	return (
		<div>
			<div className={styles.filters}>
				<Select
					label={t('restaurant')}
					value={restaurantId}
					disabled={isLoading}
					options={[
						{ value: '', label: t('allRestaurants') },
						...restaurantOptions,
					]}
					onChange={(event) =>
						changeFilters({ restaurantId: event.target.value })
					}
				/>
				<Select
					label={t('status')}
					value={status}
					options={[
						{ value: '', label: t('allStatuses') },
						...Object.values(ORDER_STATUS).map((value) => ({
							value,
							label: getOrderStatusName(
								{ status: value },
								language,
							),
						})),
					]}
					onChange={(event) =>
						changeFilters({ status: event.target.value })
					}
				/>
			</div>
			{error && (
				<div className={styles.request}>
					<p role="status">
						{t('restaurantsFailed')}{' '}
						{getRequestErrorMessage(error, language)}
					</p>
					<Button
						label={t('retry')}
						variant="secondary"
						onClick={reload}
					/>
				</div>
			)}
		</div>
	)
}

function OrderList({ orders }) {
	const t = useTranslations(messages)
	const { language } = useLanguage()

	return (
		<ul className={styles.list} aria-label={t('title')}>
			{orders.map((order) => (
				<li key={order.id}>
					<dl className={styles.order}>
						<div>
							<dt>{t('orderId')}</dt>
							<dd className={styles.orderId}>#{order.id}</dd>
						</div>
						<div>
							<dt>{t('restaurant')}</dt>
							<dd>{order.restaurantName}</dd>
						</div>
						<div>
							<dt>{t('status')}</dt>
							<dd>
								<StatusBadge>
									{getOrderStatusName(order, language)}
								</StatusBadge>
							</dd>
						</div>
						<div>
							<dt>{t('placedAt')}</dt>
							<dd>
								<time dateTime={order.placedAt}>
									{formatOrderDate(order.placedAt, language)}
								</time>
							</dd>
						</div>
						<div>
							<dt>{t('total')}</dt>
							<dd>{formatPrice(order.total, language)}</dd>
						</div>
					</dl>
				</li>
			))}
		</ul>
	)
}

function OrderResults({
	orders,
	page,
	error,
	isLoading,
	reload,
	goToPage,
	restaurantId,
	status,
}) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	if (isLoading) return <RequestState title={t('loading')} isLoading />
	if (error) {
		return (
			<div className={styles.request}>
				<RequestState title={t('ordersFailed')}>
					{getRequestErrorMessage(error, language)}
				</RequestState>
				<Button
					label={t('retry')}
					variant="secondary"
					onClick={reload}
				/>
			</div>
		)
	}
	if (!orders.items.length) {
		return (
			<p role="status">
				{t(restaurantId || status ? 'noMatches' : 'noOrders')}
			</p>
		)
	}

	return (
		<>
			<OrderList orders={orders.items} />
			<OrderPagination
				pageNumber={page}
				pageCount={orders.totalPages}
				goToPage={goToPage}
			/>
		</>
	)
}

export default function AdminOrders() {
	const t = useTranslations(messages)
	const results = useAdminOrders()
	const { restaurantId, status, changeFilters } = results

	return (
		<section className={styles.page} aria-labelledby="admin-orders-title">
			<Helmet title={t('title')} />
			<h1 id="admin-orders-title">{t('title')}</h1>
			<OrderFilters
				restaurantId={restaurantId}
				status={status}
				changeFilters={changeFilters}
			/>
			<OrderResults {...results} />
		</section>
	)
}
