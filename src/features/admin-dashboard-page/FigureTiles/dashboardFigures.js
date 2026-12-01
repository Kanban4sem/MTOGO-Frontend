import { getOrderStatusName, ORDER_STATUS } from '@/shared/data/orderStatus.js'
import {
	formatCount,
	formatMinutes,
	formatOrdersPer24Hours,
	formatSales,
} from '@/features/admin-dashboard-page/FigureTiles/formatFigure.js'

export const SECTION = {
	ORDERS_AND_SALES: 'ordersAndSales',
	OPEN_ORDERS: 'openOrders',
	DELIVERY: 'delivery',
}

// The sections of a detail page, in the order they show, which follows an order's life.
// lifecycleLabelKey names the ordered list of the section's statuses or steps.
export const DETAIL_SECTIONS = [
	{
		key: SECTION.ORDERS_AND_SALES,
		titleKey: 'ordersAndSalesTitle',
		leadKey: 'ordersAndSalesLead',
	},
	{
		key: SECTION.OPEN_ORDERS,
		titleKey: 'openOrdersTitle',
		leadKey: 'openOrdersLead',
		lifecycleLabelKey: 'openOrdersPerStatus',
	},
	{
		key: SECTION.DELIVERY,
		titleKey: 'deliveryTitle',
		leadKey: 'deliveryLead',
		lifecycleLabelKey: 'averageTimePerStep',
	},
]

const OPEN_STATUSES = [
	ORDER_STATUS.PLACED,
	ORDER_STATUS.ACCEPTED,
	ORDER_STATUS.READY,
	ORDER_STATUS.PICKED_UP,
]

const STEPS = [
	{
		step: 'acceptance',
		labelKey: 'averageAcceptanceTime',
		lineKey: 'acceptanceTimeLine',
	},
	{
		step: 'preparation',
		labelKey: 'averagePreparationTime',
		lineKey: 'preparationTimeLine',
	},
	{
		step: 'pickup',
		labelKey: 'averagePickupTime',
		lineKey: 'pickupTimeLine',
	},
	{
		step: 'transit',
		labelKey: 'averageTransitTime',
		lineKey: 'transitTimeLine',
	},
]

// How to label, read and format every figure from GET /v1/admin/dashboard. The dashboard shows the
// definitions onDashboard in this order, and a detail page shows every definition in its section in
// this order. A definition inLifecycle is one of the open statuses or steps, listed in lifecycle order
// after the section's main figure.
export const FIGURE_DEFINITIONS = [
	{
		key: 'openOrders',
		labelKey: 'openOrders',
		section: SECTION.OPEN_ORDERS,
		onDashboard: true,
		read: (figures) => figures.openOrders,
		format: formatCount,
	},
	...OPEN_STATUSES.map((status) => ({
		key: status,
		status,
		section: SECTION.OPEN_ORDERS,
		inLifecycle: true,
		read: (figures) => figures.openOrdersByStatus?.[status],
		format: formatCount,
	})),
	{
		key: 'ordersPer24Hours',
		labelKey: 'ordersPer24Hours',
		section: SECTION.ORDERS_AND_SALES,
		onDashboard: true,
		read: (figures) => figures.ordersPer24Hours,
		format: formatOrdersPer24Hours,
	},
	{
		key: 'rejectedOrders',
		labelKey: 'rejectedOrders',
		section: SECTION.ORDERS_AND_SALES,
		onDashboard: true,
		read: (figures) => figures.rejectedOrders,
		format: formatCount,
	},
	{
		key: 'sales',
		labelKey: 'sales',
		section: SECTION.ORDERS_AND_SALES,
		onDashboard: true,
		read: (figures) => figures.sales,
		format: formatSales,
	},
	{
		key: 'averageDeliveryTime',
		labelKey: 'averageDeliveryTime',
		section: SECTION.DELIVERY,
		onDashboard: true,
		read: (figures) => figures.averageDeliveryTimeMinutes,
		format: formatMinutes,
	},
	...STEPS.map(({ step, labelKey, lineKey }) => ({
		key: step,
		labelKey,
		lineKey,
		section: SECTION.DELIVERY,
		inLifecycle: true,
		read: (figures) => figures.averageStepMinutes?.[step],
		format: formatMinutes,
	})),
]

export const DASHBOARD_DEFINITIONS = FIGURE_DEFINITIONS.filter(
	(definition) => definition.onDashboard,
)

export function getDefinitionsInSection(section) {
	return FIGURE_DEFINITIONS.filter(
		(definition) => definition.section === section,
	)
}

export function getFigureLabel(definition, t, language) {
	return definition.status
		? getOrderStatusName({ status: definition.status }, language)
		: t(definition.labelKey)
}
