import styles from '@/shared/components/Checkbox/Checkbox.module.css'

export default function Checkbox({ label, ...options }) {
	return (
		<label className={styles.label}>
			<input {...options} type="checkbox" />
			<span>{label}</span>
		</label>
	)
}
