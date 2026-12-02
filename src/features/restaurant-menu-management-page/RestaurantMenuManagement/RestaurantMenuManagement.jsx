import { useState } from 'react'
import Button from '@/shared/components/Button/Button.jsx'
import RequestState from '@/shared/components/RequestState/RequestState.jsx'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { formatPrice } from '@/shared/utils/formatPrice.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'
import MenuForm from '@/features/restaurant-menu-management-page/MenuForm/MenuForm.jsx'
import messages from '@/features/restaurant-menu-management-page/messages.json'
import { useRestaurantMenuManagement } from '@/features/restaurant-menu-management-page/RestaurantMenuManagement/RestaurantMenuManagement.hooks.js'
import styles from '@/features/restaurant-menu-management-page/RestaurantMenuManagement/RestaurantMenuManagement.module.css'

function MenuItemRow({
	item,
	editing,
	pending,
	disabled,
	onEdit,
	onSave,
	onCancel,
	onAvailability,
}) {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const editLabel = t('editItem', { name: item.name })
	const availabilityAction = t(item.available ? 'hideItem' : 'restoreItem')
	const availabilityStatus = t(
		item.available ? 'itemAvailable' : 'itemUnavailable',
	)

	return (
		<li>
			<div className={styles.row}>
				<div className={styles.details}>
					<h3>{item.name}</h3>
					{item.description && <p>{item.description}</p>}
					<p>
						{formatPrice(item.price, language)} ·{' '}
						{availabilityStatus}
					</p>
				</div>
				{!editing && (
					<div className={styles.actions}>
						<Button
							label={t('edit')}
							aria-label={editLabel}
							variant="secondary"
							disabled={disabled}
							onClick={onEdit}
						/>
						<Button
							label={availabilityAction}
							aria-label={t('itemAction', {
								action: availabilityAction,
								name: item.name,
							})}
							variant="secondary"
							disabled={disabled}
							onClick={onAvailability}
						/>
					</div>
				)}
			</div>
			{editing && (
				<MenuForm
					item
					title={editLabel}
					entry={item}
					pending={pending}
					onSave={onSave}
					onCancel={onCancel}
				/>
			)}
		</li>
	)
}

export default function RestaurantMenuManagement() {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const [editor, setEditor] = useState(null)
	const {
		menu,
		isLoading,
		error,
		reload,
		pending,
		failure,
		clearFailure,
		saveMenu,
		saveItem,
		setAvailability,
	} = useRestaurantMenuManagement()

	function openEditor(next) {
		clearFailure()
		setEditor(next)
	}

	function closeEditor() {
		openEditor(null)
	}

	async function submitMenu(fields) {
		if (await saveMenu(fields)) setEditor(null)
	}

	async function submitItem(fields) {
		if (await saveItem(editor.item?.id, fields)) setEditor(null)
	}

	if (isLoading) return <RequestState title={t('loading')} isLoading />
	if (error) {
		return (
			<div className={styles.page}>
				<RequestState title={t('loadFailed')}>
					{getRequestErrorMessage(error, language)}
				</RequestState>
				<div>
					<Button label={t('retry')} onClick={reload} />
				</div>
			</div>
		)
	}

	const editItem = editor?.kind === 'item'
	const editMenu = editor?.kind === 'menu'
	const editing = editor !== null
	return (
		<section
			className={styles.page}
			aria-labelledby="restaurant-menu-title"
		>
			<h1 id="restaurant-menu-title">{t('title')}</h1>
			{failure && (
				<p className={styles.error} role="alert">
					{getRequestErrorMessage(failure, language)}
				</p>
			)}
			<section className={styles.card}>
				{menu ? (
					<div className={styles.row}>
						<div className={styles.details}>
							<h2>{menu.name}</h2>
							{menu.description && <p>{menu.description}</p>}
							<p>
								{t(menu.active ? 'menuActive' : 'menuInactive')}
							</p>
						</div>
						{!editMenu && (
							<Button
								label={t('editMenu')}
								variant="secondary"
								disabled={editing || pending}
								onClick={() => openEditor({ kind: 'menu' })}
							/>
						)}
					</div>
				) : (
					<p>{t('emptyMenu')}</p>
				)}
				{(!menu || editMenu) && (
					<MenuForm
						title={t(menu ? 'editMenu' : 'createMenu')}
						entry={menu}
						pending={pending}
						onSave={submitMenu}
						onCancel={menu ? closeEditor : undefined}
					/>
				)}
			</section>
			{menu && (
				<section
					className={styles.card}
					aria-labelledby="restaurant-menu-items-title"
				>
					<div className={styles.row}>
						<h2 id="restaurant-menu-items-title">{t('items')}</h2>
						{!(editItem && !editor.item) && (
							<Button
								label={t('addItem')}
								disabled={editing || pending}
								onClick={() => openEditor({ kind: 'item' })}
							/>
						)}
					</div>
					{editItem && !editor.item && (
						<MenuForm
							item
							title={t('addItem')}
							pending={pending}
							onSave={submitItem}
							onCancel={closeEditor}
						/>
					)}
					{menu.items.length ? (
						<ul className={styles.items}>
							{menu.items.map((item) => (
								<MenuItemRow
									key={item.id}
									item={item}
									editing={
										editItem && editor.item?.id === item.id
									}
									pending={pending}
									disabled={editing || pending}
									onEdit={() =>
										openEditor({ kind: 'item', item })
									}
									onSave={submitItem}
									onCancel={closeEditor}
									onAvailability={() =>
										void setAvailability(item)
									}
								/>
							))}
						</ul>
					) : (
						<p>{t('emptyItems')}</p>
					)}
				</section>
			)}
		</section>
	)
}
