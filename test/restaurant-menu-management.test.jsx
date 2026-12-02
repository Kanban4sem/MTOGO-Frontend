import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import RestaurantLayout from '@/app/layouts/RestaurantLayout.jsx'
import { renderRoutes, stubRouteRequests } from './support/renderRoutes.jsx'

const menusPath = '/v1/restaurant-management/restaurants/8/menus'
const croissant = {
	id: 19,
	name: 'Croissant',
	description: 'Med smør',
	price: 25,
	imageUrl: '/images/croissant.jpg',
	available: true,
}
const bakeryMenu = {
	id: 12,
	restaurantId: 8,
	name: 'MTOGO Bakery',
	description: null,
	active: true,
	items: [croissant],
}

async function openMenu(responses, role = 'RESTAURANT') {
	stubRouteRequests(responses, role)
	const { default: RestaurantMenuManagementPage } =
		await import('@/app/pages/RestaurantMenuManagementPage.jsx')
	renderRoutes(
		[
			{
				path: '/restaurant',
				element: <RestaurantLayout />,
				children: [
					{ path: 'menu', element: <RestaurantMenuManagementPage /> },
				],
			},
		],
		'/restaurant/menu',
	)
}

const ownProfile = {
	'GET /v1/restaurant/profile': () => Response.json({ id: 8 }),
}

function fill(form, fields) {
	for (const [label, value] of Object.entries(fields)) {
		fireEvent.change(within(form).getByLabelText(label), {
			target: { value },
		})
	}
}

test.each([
	{ name: 'loads the existing seeded menu', menus: [bakeryMenu] },
	{ name: 'only offers creation when the restaurant has no menu', menus: [] },
])('restaurant-menu-management: $name', async ({ menus }) => {
	await openMenu({
		...ownProfile,
		[`GET ${menusPath}`]: () => Response.json(menus),
		[`POST ${menusPath}`]: ({ body }) => {
			expect(JSON.parse(body)).toEqual({
				name: 'Morgenmenu',
				description: '',
				active: true,
			})
			return Response.json(
				{ ...bakeryMenu, ...JSON.parse(body), items: [] },
				{ status: 201 },
			)
		},
	})
	if (menus.length) {
		expect(
			await screen.findByRole('heading', { name: 'MTOGO Bakery' }),
		).toBeVisible()
		expect(screen.getByRole('heading', { name: 'Croissant' })).toBeVisible()
		expect(screen.getByText('Status: Aktiv')).toBeVisible()
		expect(screen.queryByRole('button', { name: 'Opret menu' })).toBeNull()
		return
	}
	const form = await screen.findByRole('form', { name: 'Opret menu' })
	fill(form, { Navn: 'Morgenmenu' })
	fireEvent.click(within(form).getByRole('button', { name: 'Opret menu' }))
	expect(
		await screen.findByRole('heading', { name: 'Morgenmenu' }),
	).toBeVisible()
	expect(
		screen.getByRole('button', { name: 'Tilføj til menu' }),
	).toBeVisible()
})

test('restaurant-menu-management: retains menu edits after a rejected save and can retry', async () => {
	let attempts = 0
	await openMenu({
		...ownProfile,
		[`GET ${menusPath}`]: () => Response.json([bakeryMenu]),
		[`PUT ${menusPath}/12`]: ({ body }) => {
			const fields = JSON.parse(body)
			expect(fields).toEqual({
				name: 'Bagerens menu',
				description: '',
				active: false,
			})
			attempts += 1
			if (attempts === 1) return Response.json({}, { status: 400 })
			return Response.json({ ...bakeryMenu, ...fields })
		},
	})
	fireEvent.click(await screen.findByRole('button', { name: 'Redigér menu' }))
	const form = screen.getByRole('form', { name: 'Redigér menu' })
	fill(form, { Navn: 'Bagerens menu' })
	fireEvent.click(within(form).getByRole('checkbox', { name: 'Aktiv' }))
	fireEvent.click(within(form).getByRole('button', { name: 'Gem menu' }))
	expect(await screen.findByRole('alert')).toHaveTextContent(
		'Oplysningerne blev afvist',
	)
	expect(within(form).getByLabelText('Navn')).toHaveValue('Bagerens menu')
	expect(screen.getByRole('heading', { name: 'MTOGO Bakery' })).toBeVisible()
	fireEvent.click(within(form).getByRole('button', { name: 'Gem menu' }))
	expect(
		await screen.findByRole('heading', { name: 'Bagerens menu' }),
	).toBeVisible()
	expect(screen.getByText('Status: Inaktiv')).toBeVisible()
	expect(screen.getByRole('heading', { name: 'Croissant' })).toBeVisible()
})

test.each([
	{
		name: 'adds a menu item',
		button: 'Tilføj til menu',
		endpoint: `POST ${menusPath}/12/items`,
		itemId: 20,
	},
	{
		name: 'edits a menu item',
		button: 'Redigér Croissant',
		endpoint: `PUT ${menusPath}/12/items/19`,
		itemId: 19,
	},
])(
	'restaurant-menu-management: $name',
	async ({ button, endpoint, itemId }) => {
		await openMenu({
			...ownProfile,
			[`GET ${menusPath}`]: () => Response.json([bakeryMenu]),
			[endpoint]: ({ body }) => {
				const fields = JSON.parse(body)
				expect(fields).toEqual({
					name: 'Pain au chocolat',
					description: 'Med chokolade\nBagt i dag',
					price: 29.5,
					imageUrl: '/images/pastry.jpg',
					available: true,
				})
				return Response.json({ id: itemId, ...fields })
			},
		})
		fireEvent.click(await screen.findByRole('button', { name: button }))
		const form = screen.getByRole('form', {
			name: button,
		})
		fill(form, {
			Navn: 'Pain au chocolat',
			Beskrivelse: 'Med chokolade\nBagt i dag',
			'Pris (kr.)': '29.50',
			'Billede (URL eller sti)': '/images/pastry.jpg',
		})
		fireEvent.click(
			within(form).getByRole('button', { name: 'Gem', exact: true }),
		)
		expect(
			await screen.findByRole('heading', { name: 'Pain au chocolat' }),
		).toBeVisible()
		expect(screen.queryByRole('form', { name: button })).toBeNull()
	},
)

test.each([
	{
		name: 'hides an available item',
		available: true,
		button: 'Gør utilgængelig (Croissant)',
		next: 'Gør tilgængelig (Croissant)',
	},
	{
		name: 'restores an unavailable item',
		available: false,
		button: 'Gør tilgængelig (Croissant)',
		next: 'Gør utilgængelig (Croissant)',
	},
])('restaurant-menu-management: $name', async ({ available, button, next }) => {
	await openMenu({
		...ownProfile,
		[`GET ${menusPath}`]: () =>
			Response.json([
				{ ...bakeryMenu, items: [{ ...croissant, available }] },
			]),
		[`PUT ${menusPath}/12/items/19/availability`]: ({ body }) => {
			expect(JSON.parse(body)).toEqual({ available: !available })
			return Response.json({ ...croissant, available: !available })
		},
	})
	fireEvent.click(await screen.findByRole('button', { name: button }))
	expect(await screen.findByRole('button', { name: next })).toBeEnabled()
})

test.each([
	{
		name: 'denies customers access',
		role: 'CUSTOMER',
		responses: {},
		message: 'Du har ikke adgang til denne side',
	},
	{
		name: 'does not offer creation after a failed request',
		role: 'RESTAURANT',
		responses: {
			...ownProfile,
			[`GET ${menusPath}`]: () => Response.json({}, { status: 403 }),
		},
		message: 'Menuen kunne ikke indlæses',
	},
])(
	'restaurant-menu-management: $name',
	async ({ role, responses, message }) => {
		await openMenu(responses, role)
		expect(await screen.findByText(message)).toBeVisible()
		expect(screen.queryByRole('button', { name: 'Opret menu' })).toBeNull()
	},
)
