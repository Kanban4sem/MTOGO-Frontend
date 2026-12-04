import {
	getSupportConversations,
	getSupportMessages,
} from '@/api/endpoints/support.js'

export function createSupportNotificationFeed(userId) {
	let latestByConversation = new Map()
	const markedRead = new Set()
	const readKey = (id) => `mtogo:support-read:${userId}:${id}`

	function isRead(id) {
		if (markedRead.has(id)) return true
		try {
			return localStorage.getItem(readKey(id)) === '1'
		} catch {
			return false
		}
	}

	async function markRead(id) {
		markedRead.add(id)
		try {
			localStorage.setItem(readKey(id), '1')
		} catch {
			// Keep the read state for this view when storage is unavailable.
		}
	}

	async function readNotifications(signal) {
		const { items } = await getSupportConversations(1, signal)
		const results = await Promise.all(
			items.map(async (conversation) => {
				const { id, updatedAt } = conversation
				const cached = latestByConversation.get(id)
				if (cached && cached.updatedAt === updatedAt)
					return [id, cached]

				const first = await getSupportMessages(id, 1, signal, 1)
				const latest =
					first.totalPages > 1
						? await getSupportMessages(
								id,
								first.totalPages,
								signal,
								1,
							)
						: first
				return [id, { updatedAt, message: latest.items[0] }]
			}),
		)
		latestByConversation = new Map(results)
		return items.flatMap(({ id, subject }) => {
			const message = latestByConversation.get(id)?.message
			if (message?.sender !== 'ADMIN') return []
			return [
				{
					id: message.id,
					conversationId: id,
					subject,
					changedAt: message.sentAt,
					read: isRead(message.id),
				},
			]
		})
	}

	return { readNotifications, markRead }
}
