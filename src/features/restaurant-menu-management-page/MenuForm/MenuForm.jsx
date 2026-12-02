import { useId } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import Checkbox from '@/shared/components/Checkbox/Checkbox.jsx'
import Input from '@/shared/components/Input/Input.jsx'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import messages from '@/features/restaurant-menu-management-page/messages.json'
import styles from '@/features/restaurant-menu-management-page/MenuForm/MenuForm.module.css'

export default function MenuForm({
	title,
	entry,
	item = false,
	pending,
	onSave,
	onCancel,
}) {
	const t = useTranslations(messages)
	const titleId = useId()
	const visibility = item ? 'available' : 'active'
	const Heading = item || entry ? 'h3' : 'h2'

	function submit(event) {
		event.preventDefault()
		const form = new FormData(event.currentTarget)
		const fields = {
			name: form.get('name').trim(),
			description: form.get('description').trim(),
			[visibility]: form.has(visibility),
		}
		if (item) {
			fields.price = Number(form.get('price'))
			fields.imageUrl = form.get('imageUrl').trim()
		}
		void onSave(fields)
	}

	return (
		<form aria-labelledby={titleId} onSubmit={submit}>
			<Heading id={titleId}>{title}</Heading>
			<fieldset disabled={pending} className={styles.fields}>
				<Input
					label={t('name')}
					name="name"
					defaultValue={entry?.name}
					required
					maxLength={100}
					pattern=".*\S.*"
				/>
				<label className={styles.description}>
					{t('description')}
					<textarea
						name="description"
						defaultValue={entry?.description ?? ''}
						maxLength={500}
						rows={3}
					/>
				</label>
				{item && (
					<div className={styles.itemFields}>
						<Input
							label={t('price')}
							name="price"
							type="number"
							min="0"
							max="99999999.99"
							step="0.01"
							required
							defaultValue={entry?.price}
						/>
						<Input
							label={t('imageUrl')}
							name="imageUrl"
							required
							maxLength={500}
							pattern=".*\S.*"
							defaultValue={entry?.imageUrl}
						/>
					</div>
				)}
				<Checkbox
					label={t(visibility)}
					name={visibility}
					defaultChecked={entry?.[visibility] ?? true}
				/>
				<div className={styles.actions}>
					{onCancel && (
						<Button
							label={t('cancel')}
							variant="secondary"
							onClick={onCancel}
						/>
					)}
					<Button
						type="submit"
						label={
							pending
								? t('saving')
								: t(
										item
											? 'saveItem'
											: entry
												? 'saveMenu'
												: 'createMenu',
									)
						}
					/>
				</div>
			</fieldset>
		</form>
	)
}
