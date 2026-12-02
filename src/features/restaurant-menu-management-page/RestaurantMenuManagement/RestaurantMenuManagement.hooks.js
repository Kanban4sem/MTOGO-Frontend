import { useRef, useState } from 'react'
import {
	saveManagedMenu,
	saveManagedMenuItem,
	updateManagedMenuItemAvailability,
} from '@/api/endpoints/restaurantMenus.js'
import { getRestaurantMenu } from '@/features/restaurant-menu-management-page/services/restaurantMenuManagementService.js'
import { useRequest } from '@/shared/hooks/useRequest.js'

export function useRestaurantMenuManagement() {
	const request = useRequest(getRestaurantMenu)
	const { restaurantId, menu } = request.data ?? {}
	const saving = useRef(false)
	const [pending, setPending] = useState(false)
	const [failure, setFailure] = useState(null)

	async function save(write, updateMenu) {
		if (saving.current) return false
		saving.current = true
		setPending(true)
		setFailure(null)
		try {
			const saved = await write()
			request.updateData((current) => ({
				...current,
				menu: updateMenu(current.menu, saved),
			}))
			return true
		} catch (error) {
			if (error.status !== 401) setFailure(error)
			return false
		} finally {
			saving.current = false
			setPending(false)
		}
	}

	function updateItem(current, saved) {
		return {
			...current,
			items: current.items.some(({ id }) => id === saved.id)
				? current.items.map((item) =>
						item.id === saved.id ? saved : item,
					)
				: [...current.items, saved],
		}
	}

	return {
		...request,
		menu,
		pending,
		failure,
		clearFailure: () => setFailure(null),
		saveMenu: (fields) =>
			save(
				() => saveManagedMenu(restaurantId, menu?.id, fields),
				(_, saved) => saved,
			),
		saveItem: (itemId, fields) =>
			save(
				() =>
					saveManagedMenuItem(restaurantId, menu.id, itemId, fields),
				updateItem,
			),
		setAvailability: (item) =>
			save(
				() =>
					updateManagedMenuItemAvailability(
						restaurantId,
						menu.id,
						item.id,
						!item.available,
					),
				updateItem,
			),
	}
}
