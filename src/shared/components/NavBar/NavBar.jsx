import { useLanguage } from '@/shared/i18n/useLanguage.js'
import messages from '@/shared/components/NavBar/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { Link, NavLink } from 'react-router-dom'
import MobileNavigation from '@/shared/components/MobileNavigation/MobileNavigation.jsx'
import { useMobileViewport } from '@/shared/hooks/useMobileViewport.js'
import BrandLink from '@/shared/components/BrandLink/BrandLink.jsx'
import Button from '@/shared/components/Button/Button.jsx'
import Dropdown from '@/shared/components/Dropdown/Dropdown.jsx'
import LanguageIndicator from '@/shared/components/LanguageIndicator/LanguageIndicator.jsx'
import NotificationDropdown from '@/shared/components/NotificationDropdown/NotificationDropdown.jsx'
import {
	ADMIN_PATH,
	CHECKOUT_PATH,
	CUSTOMER_ORDERS_PATH,
	CUSTOMER_SETTINGS_PATH,
	DASHBOARD_PATH,
	DELIVERY_AGENT_APPLICATION_PATH,
	LOGIN_PATH,
	PROFILE_PATH,
	RESTAURANTS_PATH,
	RESTAURANT_DASHBOARD_PATH,
} from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import { useBasket } from '@/shared/hooks/useBasket.js'
import { useMaintenance } from '@/shared/hooks/useMaintenance.js'
import { MAINTENANCE_FEATURES } from '@/shared/data/maintenanceFeatures.js'
import { formatItemCount } from '@/shared/utils/basketMessages.js'
import { useNavBar } from '@/shared/components/NavBar/NavBar.hooks.js'
import styles from '@/shared/components/NavBar/NavBar.module.css'

function NavBar() {
	const isMobile = useMobileViewport()
	const { language } = useLanguage()
	const t = useTranslations(messages)
	const {
		isAuthenticated,
		isCustomer,
		userId,
		role,
		isLoading,
		isLoggingOut,
		logout,
	} = useNavBar()
	const roleNavigation = {
		[USER_ROLES.CUSTOMER]: {
			label: t('yourProfile'),
			links: [
				{ label: t('profileOverview'), to: PROFILE_PATH },
				{ label: t('settings'), to: CUSTOMER_SETTINGS_PATH },
				{ label: t('myOrders'), to: CUSTOMER_ORDERS_PATH },
			],
		},
		[USER_ROLES.RESTAURANT]: {
			label: t('restaurant'),
			links: [{ label: t('dashboard'), to: RESTAURANT_DASHBOARD_PATH }],
		},
		[USER_ROLES.DELIVERY_AGENT]: {
			label: t('yourProfile'),
			links: [{ label: t('dashboard'), to: DASHBOARD_PATH }],
		},
		[USER_ROLES.ADMIN]: {
			label: t('yourProfile'),
			links: [{ label: t('dashboard'), to: ADMIN_PATH }],
		},
	}
	const navigation = roleNavigation[role]
	const { itemCount } = useBasket()
	const { pauses, isLoading: isMaintenanceLoading } = useMaintenance()
	const showBasket =
		!isLoading &&
		!isMaintenanceLoading &&
		!pauses[MAINTENANCE_FEATURES.ORDERING] &&
		(!isAuthenticated || isCustomer) &&
		itemCount > 0

	const notifications = isAuthenticated && !isLoading && (
		<NotificationDropdown
			key={`${role}-${userId}`}
			enabled={isCustomer}
			restaurantUserId={role === USER_ROLES.RESTAURANT ? userId : null}
		/>
	)

	const navigationEntries = (
		<>
			<ul className={styles.entries}>
				<li>
					<NavLink to={RESTAURANTS_PATH}>{t('restaurants')}</NavLink>
				</li>
				{!isLoading && (!isAuthenticated || isCustomer) && (
					<li>
						<NavLink to={DELIVERY_AGENT_APPLICATION_PATH}>
							{t('becomeDeliveryAgent')}
						</NavLink>
					</li>
				)}
			</ul>
			<div className={styles.actions}>
				{showBasket && (
					<Link
						className={styles.link}
						to={CHECKOUT_PATH}
						aria-label={t('basketWithCount', {
							count: formatItemCount(itemCount, language),
						})}
					>
						{t('basket')}
						<span className={styles.basketCount}>{itemCount}</span>
					</Link>
				)}
				{!isMobile && notifications}
				{isLoading ? (
					<span className={styles.loading} role="status">
						{t('checkingLoginStatus')}
					</span>
				) : isAuthenticated ? (
					<>
						<Button
							className={styles.logout}
							label={isLoggingOut ? t('loggingOut') : t('logout')}
							onClick={logout}
							disabled={isLoggingOut}
						/>
						{navigation ? (
							<Dropdown
								label={navigation.label}
								links={navigation.links}
								buttonClassName={styles.account}
							/>
						) : (
							<Link className={styles.account} to={PROFILE_PATH}>
								{t('yourProfile')}
							</Link>
						)}
					</>
				) : (
					<>
						<Link className={styles.link} to={LOGIN_PATH}>
							{t('login')}
						</Link>
						<Link
							className={isMobile ? styles.link : styles.account}
							to="/register"
						>
							{t('createUser')}
						</Link>
					</>
				)}
				{!isMobile && <LanguageIndicator />}
			</div>
		</>
	)

	return (
		<header className={styles.header}>
			<nav className={styles.nav} aria-label={t('mainNavigation')}>
				<BrandLink />
				{isMobile ? (
					<div className={styles.mobileActions}>
						{notifications}
						<MobileNavigation label={t('mainNavigation')}>
							<div className={styles.mobileEntries}>
								{navigationEntries}
							</div>
						</MobileNavigation>
					</div>
				) : (
					navigationEntries
				)}
			</nav>
		</header>
	)
}

export default NavBar
