// The API still returns every order, so the list is split into pages here.
export const ORDERS_PER_PAGE = 10

export function countOrderPages(orders) {
	return Math.max(1, Math.ceil(orders.length / ORDERS_PER_PAGE))
}

// A hand-edited or stale address must still show a page, so the number is clamped rather than rejected.
// An order's page doesn't know the page count, so it only checks the lower bound and the list clamps the rest.
export function readPageNumber(page, pageCount = Infinity) {
	const pageNumber = Number(page)
	if (!Number.isInteger(pageNumber) || pageNumber < 1) return 1
	return Math.min(pageNumber, pageCount)
}

export function getOrderPage(orders, pageNumber) {
	const start = (pageNumber - 1) * ORDERS_PER_PAGE
	return orders.slice(start, start + ORDERS_PER_PAGE)
}
