import Button from '@/shared/components/Button/Button.jsx'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import messages from '@/shared/components/OrderPagination/messages.json'
import styles from '@/shared/components/OrderPagination/OrderPagination.module.css'

// A list that fits on one page has nothing to turn, so it shows no controls.
export default function OrderPagination({ pageNumber, pageCount, goToPage }) {
	const t = useTranslations(messages)
	if (pageCount <= 1) return null

	return (
		<nav className={styles.pagination} aria-label={t('orderPages')}>
			<Button
				label={t('previousPage')}
				variant="secondary"
				size="s"
				disabled={pageNumber === 1}
				onClick={() => goToPage(pageNumber - 1)}
			/>
			<span aria-live="polite">
				{t('pageOf', { pageNumber, pageCount })}
			</span>
			<Button
				label={t('nextPage')}
				variant="secondary"
				size="s"
				disabled={pageNumber === pageCount}
				onClick={() => goToPage(pageNumber + 1)}
			/>
		</nav>
	)
}
