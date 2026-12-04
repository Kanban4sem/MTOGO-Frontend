import messages from '@/app/routes/AppRoutes.messages.json'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import HomeLayout from '@/app/layouts/HomeLayout.jsx'
import DeliveryAgentLayout from '@/app/layouts/DeliveryAgentLayout.jsx'
import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import RestaurantLayout from '@/app/layouts/RestaurantLayout.jsx'
import SupportLayout from '@/app/layouts/SupportLayout.jsx'
import {
	createBrowserRouter,
	createRoutesFromElements,
	Navigate,
	Route,
	RouterProvider,
	useLocation,
} from 'react-router-dom'
import {
	ADMIN_COMMISSION_SCALES_PATH,
	ADMIN_MTOGO_PATH,
	ADMIN_ORDERS_PATH,
	ADMIN_PATH,
	ADMIN_REQUESTS_PATH,
	ADMIN_RESTAURANT_VIEW_ROUTE,
	APPLICATION_NOTIFICATION_ROUTE,
	CHECKOUT_PATH,
	CUSTOMER_ORDERS_PATH,
	CUSTOMER_ORDER_ROUTE,
	CUSTOMER_SETTINGS_PATH,
	DASHBOARD_ORDERS_PATH,
	DASHBOARD_PATH,
	DELIVERY_AGENT_APPLICATION_PATH,
	ORDER_CONFIRMATION_ROUTE,
	LOGIN_PATH,
	PROFILE_PATH,
	RESTAURANTS_PATH,
	RESTAURANT_DASHBOARD_PATH,
	RESTAURANT_MENU_MANAGEMENT_PATH,
	RESTAURANT_MENU_ROUTE,
	RESTAURANT_ORDERS_PATH,
	RESTAURANT_PROFILE_PATH,
	SUPPORT_CONVERSATION_ROUTE,
	SUPPORT_PATH,
} from '@/shared/data/paths.js'

function loadPage(importPage) {
	return async () => ({ Component: (await importPage()).default })
}

const loadLoginPage = loadPage(() => import('@/app/pages/LoginPage.jsx'))
const loadRegisterPage = loadPage(() => import('@/app/pages/RegisterPage.jsx'))
const loadProfilePage = loadPage(() => import('@/app/pages/ProfilePage.jsx'))
const loadHomePage = loadPage(() => import('@/app/pages/HomePage.jsx'))
const loadRestaurantsPage = loadPage(
	() => import('@/app/pages/RestaurantsPage.jsx'),
)
const loadRestaurantMenuPage = loadPage(
	() => import('@/app/pages/RestaurantMenuPage.jsx'),
)
const loadRestaurantMenuManagementPage = loadPage(
	() => import('@/app/pages/RestaurantMenuManagementPage.jsx'),
)
const loadCheckoutPage = loadPage(() => import('@/app/pages/CheckoutPage.jsx'))
const loadOrderConfirmationPage = loadPage(
	() => import('@/app/pages/OrderConfirmationPage.jsx'),
)
const loadCustomerOrdersPage = loadPage(
	() => import('@/app/pages/CustomerOrdersPage.jsx'),
)
const loadCustomerSettingsPage = loadPage(
	() => import('@/app/pages/CustomerSettingsPage.jsx'),
)
const loadDeliveryOrdersPage = loadPage(
	() => import('@/app/pages/DeliveryOrdersPage.jsx'),
)
const loadRestaurantProfilePage = loadPage(
	() => import('@/app/pages/RestaurantProfilePage.jsx'),
)
const loadRestaurantOrdersPage = loadPage(
	() => import('@/app/pages/RestaurantOrdersPage.jsx'),
)
const loadAdminDashboardPage = loadPage(
	() => import('@/app/pages/AdminDashboardPage.jsx'),
)
const loadAdminOrdersPage = loadPage(
	() => import('@/app/pages/AdminOrdersPage.jsx'),
)
const loadAdminMtogoPage = loadPage(
	() => import('@/app/pages/AdminMtogoPage.jsx'),
)
const loadAdminRestaurantViewPage = loadPage(
	() => import('@/app/pages/AdminRestaurantViewPage.jsx'),
)
const loadAdminCommissionPage = loadPage(
	() => import('@/app/pages/AdminCommissionPage.jsx'),
)
const loadAdminRequestsPage = loadPage(
	() => import('@/app/pages/AdminRequestsPage.jsx'),
)
const loadNotFoundPage = loadPage(() => import('@/app/pages/NotFoundPage.jsx'))
const loadDeliveryAgentApplicationPage = loadPage(
	() => import('@/app/pages/DeliveryAgentApplicationPage.jsx'),
)
const loadApplicationNotificationPage = loadPage(
	() => import('@/app/pages/ApplicationNotificationPage.jsx'),
)
const loadSupportPage = loadPage(() => import('@/app/pages/SupportPage.jsx'))
const loadSupportConversationPage = loadPage(
	() => import('@/app/pages/SupportConversationPage.jsx'),
)

async function loadAvailableDeliveryOrders() {
	const { default: DeliveryOrdersPage } =
		await import('@/app/pages/DeliveryOrdersPage.jsx')
	return { Component: () => <DeliveryOrdersPage available /> }
}

function AppLoading() {
	const t = useTranslations(messages)
	return <RequestState title={t('loadingPage')} isLoading />
}

function RestaurantDashboardRedirect() {
	const { search, hash } = useLocation()
	return (
		<Navigate
			to={{ pathname: RESTAURANT_DASHBOARD_PATH, search, hash }}
			replace
		/>
	)
}

const router = createBrowserRouter(
	createRoutesFromElements(
		<Route HydrateFallback={AppLoading}>
			<Route element={<SupportLayout />}>
				<Route path={SUPPORT_PATH} lazy={loadSupportPage} />
				<Route
					path={SUPPORT_CONVERSATION_ROUTE}
					lazy={loadSupportConversationPage}
				/>
			</Route>
			<Route path={DASHBOARD_PATH} element={<DeliveryAgentLayout />}>
				<Route index lazy={loadAvailableDeliveryOrders} />
				<Route
					path={DASHBOARD_ORDERS_PATH}
					lazy={loadDeliveryOrdersPage}
				/>
			</Route>
			<Route path={ADMIN_PATH} element={<AdminLayout />}>
				<Route index lazy={loadAdminDashboardPage} />
				<Route path={ADMIN_ORDERS_PATH} lazy={loadAdminOrdersPage} />
				<Route
					path={ADMIN_REQUESTS_PATH}
					lazy={loadAdminRequestsPage}
				/>
				<Route path={ADMIN_MTOGO_PATH} lazy={loadAdminMtogoPage} />
				<Route
					path={ADMIN_RESTAURANT_VIEW_ROUTE}
					lazy={loadAdminRestaurantViewPage}
				/>
				<Route
					path={ADMIN_COMMISSION_SCALES_PATH}
					lazy={loadAdminCommissionPage}
				/>
			</Route>
			<Route path="/restaurant" element={<RestaurantLayout />}>
				<Route index element={<RestaurantDashboardRedirect />} />
				<Route
					path={RESTAURANT_DASHBOARD_PATH}
					lazy={loadRestaurantOrdersPage}
				/>
				<Route
					path={RESTAURANT_ORDERS_PATH}
					element={<RestaurantDashboardRedirect />}
				/>
				<Route
					path={RESTAURANT_PROFILE_PATH}
					lazy={loadRestaurantProfilePage}
				/>
				<Route
					path={RESTAURANT_MENU_MANAGEMENT_PATH}
					lazy={loadRestaurantMenuManagementPage}
				/>
			</Route>
			<Route element={<HomeLayout />}>
				<Route path="/" lazy={loadHomePage} />
				<Route
					path={DELIVERY_AGENT_APPLICATION_PATH}
					lazy={loadDeliveryAgentApplicationPage}
				/>
				<Route
					path={APPLICATION_NOTIFICATION_ROUTE}
					lazy={loadApplicationNotificationPage}
				/>
				<Route path={RESTAURANTS_PATH} lazy={loadRestaurantsPage} />
				<Route path={PROFILE_PATH} lazy={loadProfilePage} />
				<Route
					path={CUSTOMER_SETTINGS_PATH}
					lazy={loadCustomerSettingsPage}
				/>
				<Route
					path={CUSTOMER_ORDERS_PATH}
					lazy={loadCustomerOrdersPage}
				/>
				<Route
					path={CUSTOMER_ORDER_ROUTE}
					lazy={loadCustomerOrdersPage}
				/>
				<Route
					path={RESTAURANT_MENU_ROUTE}
					lazy={loadRestaurantMenuPage}
				/>
				<Route path={CHECKOUT_PATH} lazy={loadCheckoutPage} />
				<Route
					path={ORDER_CONFIRMATION_ROUTE}
					lazy={loadOrderConfirmationPage}
				/>
				<Route path="*" lazy={loadNotFoundPage} />
			</Route>
			<Route path={LOGIN_PATH} lazy={loadLoginPage} />
			<Route path="/register" lazy={loadRegisterPage} />
		</Route>,
	),
)

function AppRoutes() {
	return <RouterProvider router={router} />
}

export default AppRoutes
