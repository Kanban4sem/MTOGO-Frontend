import { client } from '@/api/client.js'

const conversations = '/support-conversations'

function conversationPath(id) {
	return `${conversations}/${encodeURIComponent(id)}`
}

export function getSupportConversations(page, signal) {
	return client(`${conversations}?page=${page}`, {
		signal,
		cache: 'no-store',
	})
}

export function postSupportConversation(draft, signal) {
	return client(conversations, {
		method: 'POST',
		body: JSON.stringify(draft),
		signal,
	})
}

export function getSupportConversation(id, signal) {
	return client(conversationPath(id), { signal, cache: 'no-store' })
}

export function getSupportMessages(id, page, signal, size) {
	const query = new URLSearchParams({ page })
	if (size) query.set('size', size)
	return client(`${conversationPath(id)}/messages?${query}`, {
		signal,
		cache: 'no-store',
	})
}

export function postSupportMessage(id, message, signal) {
	return client(`${conversationPath(id)}/messages`, {
		method: 'POST',
		body: JSON.stringify({ message }),
		signal,
	})
}

export function postManagerConversation(
	restaurantId,
	managerId,
	draft,
	signal,
) {
	return client(
		`/admin/restaurants/${encodeURIComponent(restaurantId)}/managers/${encodeURIComponent(managerId)}${conversations}`,
		{ method: 'POST', body: JSON.stringify(draft), signal },
	)
}

export function putSupportClosure(id, signal) {
	return client(`/admin${conversationPath(id)}/closure`, {
		method: 'PUT',
		signal,
	})
}
