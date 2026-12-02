import styles from '@/shared/components/StatusBadge/StatusBadge.module.css'

export default function StatusBadge({ children }) {
	return <span className={styles.badge}>{children}</span>
}
