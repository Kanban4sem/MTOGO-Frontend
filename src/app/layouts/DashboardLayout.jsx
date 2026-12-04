import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import messages from '@/app/layouts/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import BrandLink from '@/shared/components/BrandLink/BrandLink.jsx'
import LanguageIndicator from '@/shared/components/LanguageIndicator/LanguageIndicator.jsx'
import MobileNavigation from '@/shared/components/MobileNavigation/MobileNavigation.jsx'
import { useMobileViewport } from '@/shared/hooks/useMobileViewport.js'
import Button from '@/shared/components/Button/Button.jsx'
import { SubNavLinks } from '@/shared/components/SubNavBar/SubNavBar.jsx'
import { useAuth } from '@/shared/hooks/useAuth.js'
import { useLogout } from '@/shared/hooks/useLogout.js'

export default function DashboardLayout({ label, links, section, children }) {
	const t = useTranslations(messages)
	const isMobile = useMobileViewport()
	const { user } = useAuth()
	const { isLoggingOut, logout } = useLogout()
	const { pathname } = useLocation()
	const content = useRef(null)
	const name = [user?.profile?.firstName, user?.profile?.lastName]
		.filter(Boolean)
		.join(' ')

	useLayoutEffect(() => {
		content.current.scrollTop = 0
	}, [pathname])

	const navigation = (
		<>
			{!isMobile && (
				<>
					<div className="dashboardIdentity">
						<p className="dashboardTitle">{label}</p>
						{name && <p className="dashboardName">{name}</p>}
					</div>
					<hr className="dashboardDivider" />
				</>
			)}
			<SubNavLinks
				label={t('sharedNavigation')}
				links={isMobile ? [...links, ...(section?.links ?? [])] : links}
			/>
			{!isMobile && section && (
				<>
					<hr className="dashboardDivider" />
					<div className="dashboardSection">
						<p>{section.label}</p>
						<SubNavLinks
							label={section.label}
							links={section.links}
						/>
					</div>
				</>
			)}
			{isMobile && <hr className="dashboardDivider" />}
			<div className="dashboardActions">
				{!isMobile && <LanguageIndicator opensUpward />}
				<Button
					label={isLoggingOut ? t('loggingOut') : t('logout')}
					variant="secondary"
					onClick={logout}
					disabled={isLoggingOut}
				/>
			</div>
		</>
	)

	return (
		<div className="dashboardLayout">
			{isMobile ? (
				<header className="dashboardMobileHeader">
					<BrandLink />
					<MobileNavigation label={label} title={name || label}>
						<div className="dashboardMobileNavigation">
							{navigation}
						</div>
					</MobileNavigation>
				</header>
			) : (
				<aside className="dashboardSidebar">
					<BrandLink />
					<hr className="dashboardDivider" />
					{navigation}
				</aside>
			)}
			<main className="dashboardContent" ref={content}>
				{children}
			</main>
		</div>
	)
}
