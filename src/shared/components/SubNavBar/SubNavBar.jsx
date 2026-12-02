import { Link, matchPath, useLocation } from 'react-router-dom'
import styles from '@/shared/components/SubNavBar/SubNavBar.module.css'

// A link is current on its own address, and on the route patterns in currentOn,
// such as pages below it that belong to it while a sibling below it doesn't.
function isCurrent(to, currentOn, pathname) {
	return [to, ...currentOn].some((pattern) => matchPath(pattern, pathname))
}

export function SubNavLinks({ label, links }) {
	const { pathname } = useLocation()

	return (
		<nav className={styles.links} aria-label={label}>
			{links.map(({ to, label, currentOn = [] }) =>
				to ? (
					<Link
						key={to}
						to={to}
						aria-current={
							isCurrent(to, currentOn, pathname)
								? 'page'
								: undefined
						}
					>
						{label}
					</Link>
				) : (
					<span key={label} aria-disabled="true">
						{label}
					</span>
				),
			)}
		</nav>
	)
}

export default function SubNavBar({ label, options, selected, onSelect }) {
	return (
		<div className={styles.options} role="group" aria-label={label}>
			{options.map(({ value, label }) => (
				<button
					key={value}
					type="button"
					aria-pressed={value === selected}
					onClick={() => onSelect(value)}
				>
					{label}
				</button>
			))}
		</div>
	)
}
