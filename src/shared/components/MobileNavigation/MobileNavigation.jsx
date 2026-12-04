import { useId, useLayoutEffect, useRef } from 'react'
import LanguageIndicator from '@/shared/components/LanguageIndicator/LanguageIndicator.jsx'
import { useLocation } from 'react-router-dom'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import messages from '@/shared/components/MobileNavigation/messages.json'
import styles from '@/shared/components/MobileNavigation/MobileNavigation.module.css'

export default function MobileNavigation({ label, title, children }) {
	const t = useTranslations(messages)
	const dialog = useRef(null)
	const id = useId()
	const location = useLocation()

	useLayoutEffect(() => {
		if (dialog.current.open) dialog.current.close()
	}, [location])

	return (
		<>
			<button
				className={styles.toggle}
				type="button"
				aria-label={t('openMenu')}
				aria-haspopup="dialog"
				aria-controls={id}
				onClick={() => dialog.current.showModal()}
			>
				<span className={styles.hamburger} aria-hidden="true" />
			</button>
			<dialog
				data-mobile-navigation
				ref={dialog}
				id={id}
				className={styles.dialog}
				aria-label={label}
			>
				<div className={styles.panel}>
					<div className={styles.controls}>
						<button
							className={styles.toggle}
							type="button"
							aria-label={t('closeMenu')}
							onClick={() => dialog.current.close()}
						>
							<span className={styles.cross} aria-hidden="true" />
						</button>
						<LanguageIndicator />
						{title && <span className={styles.title}>{title}</span>}
					</div>
					<div
						className={styles.content}
						data-mobile-navigation-content
					>
						{children}
					</div>
				</div>
			</dialog>
		</>
	)
}
