import { Link } from 'react-router-dom'
import messages from '@/features/admin-dashboard-page/messages.json'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { getFigureLabel } from '@/features/admin-dashboard-page/FigureTiles/dashboardFigures.js'
import styles from '@/features/admin-dashboard-page/FigureTiles/FigureTiles.module.css'

export default function FigureTiles({
	definitions,
	figures,
	ordered = false,
	label,
	linkForFigure,
}) {
	const { language } = useLanguage()
	const t = useTranslations(messages)
	const List = ordered ? 'ol' : 'ul'

	return (
		<List className={styles.tiles} aria-label={label}>
			{definitions.map((definition) => {
				const heading = getFigureLabel(definition, t, language)
				return (
					<li key={definition.key} className={styles.tile}>
						<span className={styles.label}>
							{linkForFigure ? (
								<Link to={linkForFigure(definition)}>
									{heading}
								</Link>
							) : (
								heading
							)}
						</span>
						<span className={styles.value}>
							{definition.format(
								definition.read(figures),
								language,
							)}
						</span>
						{definition.lineKey && (
							<span className={styles.line}>
								{t(definition.lineKey)}
							</span>
						)}
					</li>
				)
			})}
		</List>
	)
}
