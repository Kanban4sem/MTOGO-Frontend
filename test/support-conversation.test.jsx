import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import AdminLayout from '@/app/layouts/AdminLayout.jsx'
import SupportLayout from '@/app/layouts/SupportLayout.jsx'
import AdminRestaurantViewPage from '@/app/pages/AdminRestaurantViewPage.jsx'
import SupportConversationPage from '@/app/pages/SupportConversationPage.jsx'
import SupportPage from '@/app/pages/SupportPage.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const DATE = '2026-12-04T12:00:00Z'
const CONVERSATION = {
	id: 21,
	userId: 1,
	restaurantId: 8,
	subject: 'Opfølgning',
	status: 'OPEN',
	updatedAt: DATE,
}
const FIRST_MESSAGE = {
	id: 5,
	sender: 'ADMIN',
	authorId: 3,
	message: 'Kan vi hjælpe?',
	sentAt: DATE,
}
const THREAD = '/v1/support-conversations/21'
const MESSAGE_PATH = `${THREAD}/messages`
const CONTACT_PATH = '/v1/admin/restaurants/8/managers/1/support-conversations'

function pageOf(items, totalPages = 1) {
	return { items, page: 1, totalPages }
}

function openSupport(path, role, responses = {}) {
	const requests = []
	const published = [FIRST_MESSAGE]
	let conversation = CONVERSATION
	stubRouteRequests(
		{
			'GET /v1/support-conversations': () =>
				Response.json(pageOf([CONVERSATION])),
			'POST /v1/support-conversations': ({ body }) => {
				const draft = JSON.parse(body)
				requests.push(draft)
				conversation = { ...CONVERSATION, subject: draft.subject }
				published.push({
					...FIRST_MESSAGE,
					id: 8,
					authorId: 1,
					sender: 'USER',
					message: draft.message,
				})
				return Response.json(conversation, { status: 201 })
			},
			[`GET ${THREAD}`]: () => Response.json(conversation),
			[`GET ${MESSAGE_PATH}`]: () => Response.json(pageOf(published)),
			[`POST ${MESSAGE_PATH}`]: ({ body }) => {
				const reply = JSON.parse(body)
				requests.push(reply)
				const sent = {
					id: 6,
					sender: 'USER',
					authorId: 1,
					sentAt: DATE,
					...reply,
				}
				published.push(sent)
				return Response.json(sent, { status: 201 })
			},
			'GET /v1/admin/dashboard': () =>
				Response.json({
					restaurants: [
						{
							id: 8,
							name: 'Test Pizza',
							acceptsOrders: false,
							activation: 'DEACTIVATED_BY_ADMIN',
							managers: [
								{
									userId: 1,
									email: 'manager@example.com',
									phoneNumber: null,
								},
							],
						},
					],
				}),
			[`POST ${CONTACT_PATH}`]: ({ body }) => {
				requests.push(JSON.parse(body))
				return Response.json(CONVERSATION, { status: 201 })
			},
			...responses,
		},
		role,
	)
	const fetch = vi.spyOn(globalThis, 'fetch')
	renderRoutes(
		[
			{
				element: <SupportLayout />,
				children: [
					{ path: '/support', element: <SupportPage /> },
					{
						path: '/support/:id',
						element: <SupportConversationPage />,
					},
				],
			},
			{
				path: '/admin',
				element: <AdminLayout />,
				children: [
					{
						path: 'restaurants/:restaurantId',
						element: <AdminRestaurantViewPage />,
					},
				],
			},
			{ path: '/login', element: <h1>Login</h1> },
		],
		path,
	)
	return { requests, fetch }
}

test('support-conversation: an admin contacts a specific manager even after deactivation', async () => {
	const { requests } = openSupport('/admin/restaurants/8', 'ADMIN')
	fireEvent.click(
		await screen.findByRole('button', {
			name: 'Skriv besked til manager@example.com',
		}),
	)
	const form = screen.getByRole('form', {
		name: 'Skriv besked til manager@example.com',
	})
	const subject = within(form).getByRole('textbox', { name: 'Emne' })
	const message = within(form).getByRole('textbox', { name: 'Besked' })
	const send = within(form).getByRole('button', { name: 'Send besked' })
	expect(subject).toHaveAttribute('maxlength', '120')
	expect(message).toHaveAttribute('maxlength', '4000')
	fireEvent.change(subject, { target: { value: ' Opfølgning ' } })
	fireEvent.change(message, { target: { value: '  ' } })
	expect(send).toBeDisabled()
	fireEvent.change(message, { target: { value: ' Kan vi hjælpe? ' } })
	fireEvent.click(send)
	expect(
		await screen.findByRole('heading', { name: 'Opfølgning' }),
	).toBeVisible()
	expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
	expect(requests).toEqual([
		{ subject: 'Opfølgning', message: 'Kan vi hjælpe?' },
	])
})

test('support-conversation: a manager finds their conversation and can reply in English', async () => {
	localStorage.setItem('mtogo:language', 'en')
	const { requests } = openSupport('/support', 'RESTAURANT')
	fireEvent.click(await screen.findByRole('link', { name: 'Opfølgning' }))
	expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
	expect(
		screen.queryByRole('button', { name: 'Close conversation' }),
	).toBeNull()
	const message = screen.getByRole('textbox', { name: 'Message' })
	fireEvent.change(message, {
		target: { value: '  Thanks for your message!  ' },
	})
	fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
	expect(await screen.findByText('You')).toBeVisible()
	const history = within(
		screen.getByRole('region', { name: 'Messages' }),
	).getByRole('list')
	expect(within(history).getByText('Thanks for your message!')).toBeVisible()
	expect(requests).toEqual([{ message: 'Thanks for your message!' }])
})

test('support-conversation: a restaurant manager can start a conversation with support', async () => {
	localStorage.setItem('mtogo:language', 'en')
	const { requests } = openSupport('/support', 'RESTAURANT')
	fireEvent.click(
		await screen.findByRole('button', { name: 'New conversation' }),
	)
	const draft = screen.getByRole('form', { name: 'New conversation' })
	const subject = within(draft).getByRole('textbox', { name: 'Subject' })
	const message = within(draft).getByRole('textbox', { name: 'Message' })
	const send = within(draft).getByRole('button', { name: 'Send message' })
	expect(subject).toHaveFocus()
	fireEvent.change(message, { target: { value: '  We need help.  ' } })
	expect(send).toBeDisabled()
	fireEvent.change(subject, { target: { value: '  Help with orders  ' } })
	fireEvent.click(send)
	expect(
		await screen.findByRole('heading', { name: 'Help with orders' }),
	).toBeVisible()
	expect(await screen.findByText('We need help.')).toBeVisible()
	expect(requests).toEqual([
		{ subject: 'Help with orders', message: 'We need help.' },
	])
})

test('support-conversation: an admin opens conversations from Support in the dashboard menu', async () => {
	openSupport('/admin/restaurants/8', 'ADMIN')
	fireEvent.click(
		await screen.findByRole('link', { name: 'Support', exact: true }),
	)
	expect(
		await screen.findByRole('heading', { name: 'Supportsamtaler' }),
	).toBeVisible()
	expect(screen.getByRole('button', { name: 'Ny samtale' })).toBeVisible()
	fireEvent.click(await screen.findByRole('link', { name: 'Opfølgning' }))
	expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
	expect(
		screen.getByRole('link', { name: 'Support', exact: true }),
	).toHaveAttribute('aria-current', 'page')
})

test('support-conversation: an admin can choose a restaurant and manager from Support', async () => {
	const requests = []
	openSupport('/support', 'ADMIN', {
		'GET /v1/admin/dashboard': () =>
			Response.json({
				restaurants: [
					{
						id: 8,
						name: 'Test Pizza',
						acceptsOrders: false,
						managers: [{ userId: 7, email: 'pizza@example.com' }],
					},
					{
						id: 9,
						name: 'Test Sushi',
						managers: [{ userId: 11, email: 'sushi@example.com' }],
					},
					{ id: 10, name: 'Uden kontakt', managers: [] },
				],
			}),
		'POST /v1/admin/restaurants/9/managers/11/support-conversations': ({
			body,
		}) => {
			requests.push(JSON.parse(body))
			return Response.json(CONVERSATION, { status: 201 })
		},
	})
	fireEvent.click(await screen.findByRole('button', { name: 'Ny samtale' }))
	const restaurant = await screen.findByRole('combobox', {
		name: 'Restaurant',
	})
	const manager = screen.getByRole('combobox', { name: 'Restaurantleder' })
	const next = screen.getByRole('button', { name: 'Fortsæt' })
	expect(next).toBeDisabled()
	expect(manager).toBeDisabled()
	expect(
		within(restaurant).queryByRole('option', { name: 'Uden kontakt' }),
	).toBeNull()
	fireEvent.change(restaurant, { target: { value: '8' } })
	fireEvent.change(manager, { target: { value: '7' } })
	expect(next).toBeEnabled()
	fireEvent.change(restaurant, { target: { value: '9' } })
	expect(manager).toHaveValue('')
	expect(next).toBeDisabled()
	fireEvent.change(manager, { target: { value: '11' } })
	fireEvent.click(next)
	expect(screen.getByText('Til sushi@example.com · Test Sushi')).toBeVisible()
	fireEvent.change(screen.getByRole('textbox', { name: 'Emne' }), {
		target: { value: 'Opfølgning' },
	})
	fireEvent.change(screen.getByRole('textbox', { name: 'Besked' }), {
		target: { value: 'Kan vi hjælpe?' },
	})
	fireEvent.click(screen.getByRole('button', { name: 'Send besked' }))
	expect(
		await screen.findByRole('heading', { name: 'Opfølgning' }),
	).toBeVisible()
	expect(requests).toEqual([
		{ subject: 'Opfølgning', message: 'Kan vi hjælpe?' },
	])
})

test('support-conversation: an admin sees an empty state when no manager can be contacted', async () => {
	openSupport('/support', 'ADMIN', {
		'GET /v1/admin/dashboard': () =>
			Response.json({
				restaurants: [{ id: 10, name: 'Uden kontakt', managers: [] }],
			}),
	})
	fireEvent.click(await screen.findByRole('button', { name: 'Ny samtale' }))
	expect(
		await screen.findByText('Ingen restaurantledere kan kontaktes.'),
	).toBeVisible()
	fireEvent.click(screen.getByRole('button', { name: 'Annullér' }))
	expect(screen.getByRole('button', { name: 'Ny samtale' })).toBeVisible()
})

test.each([
	['signed out', undefined, 200, 'Login'],
	['inaccessible', 'RESTAURANT', 404, 'Supportsamtalen blev ikke fundet'],
])(
	'support-conversation: %s never loads messages',
	async (_case, role, status, title) => {
		const { fetch } = openSupport('/support/21', role, {
			[`GET ${THREAD}`]: () => Response.json({ status }, { status }),
		})
		expect(
			await screen.findByRole('heading', { name: title }),
		).toBeVisible()
		expect(
			fetch.mock.calls.some(([url]) => url.startsWith(MESSAGE_PATH)),
		).toBe(false)
		expect(screen.queryByRole('textbox', { name: 'Besked' })).toBeNull()
	},
)

test.each([
	['already closed', false],
	['closed while composing', true],
])(
	'support-conversation: %s keeps the message history readable',
	async (_case, closesDuringReply) => {
		let status = closesDuringReply ? 'OPEN' : 'CLOSED'
		openSupport('/support/21', 'RESTAURANT', {
			[`GET ${THREAD}`]: () => Response.json({ ...CONVERSATION, status }),
			[`POST ${MESSAGE_PATH}`]: () => {
				status = 'CLOSED'
				return Response.json({ status: 409 }, { status: 409 })
			},
		})
		expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
		if (closesDuringReply) {
			fireEvent.change(screen.getByRole('textbox', { name: 'Besked' }), {
				target: { value: 'Tak!' },
			})
			fireEvent.click(screen.getByRole('button', { name: 'Send besked' }))
		}
		expect(
			await screen.findByText('Samtalen er lukket for nye beskeder.'),
		).toBeVisible()
		expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
		expect(screen.queryByRole('textbox', { name: 'Besked' })).toBeNull()
	},
)

test('support-conversation: shows latest messages first and can page back', async () => {
	let readCount = 0
	const { fetch } = openSupport('/support/21', 'RESTAURANT', {
		[`GET ${MESSAGE_PATH}`]: () => {
			readCount++
			return Response.json(
				readCount === 2
					? {
							items: [
								{
									...FIRST_MESSAGE,
									id: 6,
									message: 'Seneste besked',
								},
							],
							page: 2,
							totalPages: 2,
						}
					: pageOf([FIRST_MESSAGE], 2),
			)
		},
	})
	expect(await screen.findByText('Seneste besked')).toBeVisible()
	fireEvent.click(
		within(
			screen.getByRole('navigation', { name: 'Beskedsider' }),
		).getByRole('button', { name: 'Forrige' }),
	)
	expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
	expect(
		fetch.mock.calls
			.map(([url]) => url)
			.filter((url) => url.startsWith(MESSAGE_PATH)),
	).toEqual([
		`${MESSAGE_PATH}?page=1`,
		`${MESSAGE_PATH}?page=2`,
		`${MESSAGE_PATH}?page=1`,
	])
})

test('support-conversation: surfaces a failed reply and keeps the draft', async () => {
	openSupport('/support/21', 'RESTAURANT', {
		[`POST ${MESSAGE_PATH}`]: () =>
			Response.json(
				{ status: 500, errorId: 'SUPPORT-21' },
				{ status: 500 },
			),
	})
	await screen.findByText('Kan vi hjælpe?')
	const reply = screen.getByRole('textbox', { name: 'Besked' })
	fireEvent.change(reply, { target: { value: 'Tak!' } })
	fireEvent.click(screen.getByRole('button', { name: 'Send besked' }))
	expect(await screen.findByRole('alert')).toHaveTextContent(
		'Fejlreference: SUPPORT-21',
	)
	expect(reply).toHaveValue('Tak!')
	expect(screen.getByRole('button', { name: 'Send besked' })).toBeEnabled()
})

test('support-conversation: admin sees a localized error for a manager who is no longer available', async () => {
	openSupport('/admin/restaurants/8', 'ADMIN', {
		[`POST ${CONTACT_PATH}`]: () =>
			Response.json({ status: 404 }, { status: 404 }),
	})
	fireEvent.click(
		await screen.findByRole('button', {
			name: 'Skriv besked til manager@example.com',
		}),
	)
	fireEvent.change(screen.getByRole('textbox', { name: 'Emne' }), {
		target: { value: 'Opfølgning' },
	})
	fireEvent.change(screen.getByRole('textbox', { name: 'Besked' }), {
		target: { value: 'Hej!' },
	})
	fireEvent.click(screen.getByRole('button', { name: 'Send besked' }))
	expect(await screen.findByRole('alert')).toHaveTextContent(
		'Restaurantlederen kan ikke kontaktes.',
	)
	expect(screen.getByRole('textbox', { name: 'Besked' })).toHaveValue('Hej!')
})

test.each([
	[200, 'Du har ingen supportsamtaler endnu.'],
	[500, 'Support kunne ikke indlæses'],
])(
	'support-conversation: displays the support list response %i',
	async (status, text) => {
		openSupport('/support', 'RESTAURANT', {
			'GET /v1/support-conversations': () =>
				Response.json(pageOf([], 0), { status }),
		})
		expect(await screen.findByText(text)).toBeVisible()
		if (status === 500)
			expect(
				screen.getByRole('button', { name: 'Prøv igen' }),
			).toBeEnabled()
	},
)

test('support-conversation: admin confirms closing an open conversation', async () => {
	const conversation = { ...CONVERSATION }
	const close = vi.fn(() => {
		conversation.status = 'CLOSED'
		return Response.json(conversation)
	})
	openSupport('/support/21', 'ADMIN', {
		[`GET ${THREAD}`]: () => Response.json(conversation),
		'PUT /v1/admin/support-conversations/21/closure': close,
	})
	const button = await screen.findByRole('button', { name: 'Luk samtale' })
	fireEvent.click(button)
	let dialog = await screen.findByRole('dialog', { name: 'Luk samtale' })
	fireEvent.click(within(dialog).getByRole('button', { name: 'Annullér' }))
	expect(close).not.toHaveBeenCalled()
	fireEvent.click(button)
	dialog = await screen.findByRole('dialog', { name: 'Luk samtale' })
	fireEvent.click(within(dialog).getByRole('button', { name: 'Luk samtale' }))
	expect(
		await screen.findByText('Samtalen er lukket for nye beskeder.'),
	).toBeVisible()
	expect(await screen.findByText('Kan vi hjælpe?')).toBeVisible()
	expect(close).toHaveBeenCalledTimes(1)
})
