import { useEffect, useId, useRef } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import styles from '@/features/admin-commission-page/ConfirmDialog/ConfirmDialog.module.css'

// A modal pop-up that asks before a change to the commission scales. Without onConfirm it only
// informs, and its one button closes it.
export default function ConfirmDialog({
	isOpen,
	title,
	children,
	cancelLabel,
	confirmLabel,
	onConfirm,
	onCancel,
}) {
	const dialogRef = useRef(null)
	const titleId = useId()

	useEffect(() => {
		const dialog = dialogRef.current
		if (isOpen && !dialog.open) dialog.showModal()
		if (!isOpen && dialog.open) dialog.close()
	}, [isOpen])

	function cancel(event) {
		event.preventDefault()
		onCancel()
	}

	return (
		<dialog
			ref={dialogRef}
			className={styles.dialog}
			aria-labelledby={titleId}
			onCancel={cancel}
		>
			<h2 id={titleId}>{title}</h2>
			{children}
			<div className={styles.actions}>
				<Button
					variant={onConfirm ? 'secondary' : 'primary'}
					label={cancelLabel}
					onClick={onCancel}
				/>
				{onConfirm && (
					<Button label={confirmLabel} onClick={onConfirm} />
				)}
			</div>
		</dialog>
	)
}
