import { expect, test, vi } from 'vitest'
import { client } from '@/api/client.js'
import referenceMessages from '@/shared/utils/errorReference.messages.json'
import requestMessages from '@/shared/utils/requestErrors.messages.json'

const DETAIL = 'Order 42 cannot change from DELIVERED to ACCEPTED'
const {
	rejectedInput: REJECTED_INPUT,
	forbidden: FORBIDDEN,
	noLongerExists: NO_LONGER_EXISTS,
	changed: CHANGED,
	requestFailed: REQUEST_FAILED,
	serverError: SERVER_ERROR,
	connectionError: CONNECTION_ERROR,
} = requestMessages.da

function withReference(message, errorId) {
	const reference = referenceMessages.da.errorReference.replace(
		'{errorId}',
		errorId,
	)
	return `${message} ${reference}`
}

// The status the API answers with (NETWORK when the request never gets an answer), the errorId in
// the ProblemDetail, and the message the client throws. Only a 5xx carries the reference.
const CLIENT_ERROR_MESSAGE = [
	[400, undefined, REJECTED_INPUT],
	[403, undefined, FORBIDDEN],
	[404, undefined, NO_LONGER_EXISTS],
	[409, undefined, CHANGED],
	[422, undefined, REJECTED_INPUT],
	[418, undefined, REQUEST_FAILED],
	[499, undefined, REQUEST_FAILED],
	[404, 'e-404', NO_LONGER_EXISTS],
	[500, undefined, SERVER_ERROR],
	[500, 'e-500', withReference(SERVER_ERROR, 'e-500')],
	[599, undefined, SERVER_ERROR],
	[599, 'e-599', withReference(SERVER_ERROR, 'e-599')],
	['NETWORK', undefined, CONNECTION_ERROR],
]

function problemDetail(status, errorId) {
	return {
		status,
		title: 'Problem',
		detail: DETAIL,
		...(errorId && { errorId }),
	}
}

function stubResponse(status, errorId) {
	vi.stubGlobal(
		'fetch',
		vi.fn(() =>
			status === 'NETWORK'
				? Promise.reject(new TypeError('Failed to fetch'))
				: Promise.resolve(
						new Response(
							JSON.stringify(problemDetail(status, errorId)),
							{
								status,
								headers: {
									'Content-Type': 'application/problem+json',
								},
							},
						),
					),
		),
	)
}

for (const [status, errorId, expected] of CLIENT_ERROR_MESSAGE) {
	test(`client-error-message: ${status} with errorId ${errorId ?? 'none'} gives "${expected}"`, async () => {
		stubResponse(status, errorId)

		const error = await client('/orders/42').catch((thrown) => thrown)

		expect(error).toBeInstanceOf(Error)
		expect(error.message).toBe(expected)
		expect(error.message).not.toContain(DETAIL)
		if (status === 'NETWORK') {
			expect(error.isNetworkError).toBe(true)
			expect(error.status).toBeUndefined()
		} else {
			expect(error.status).toBe(status)
			expect(error.data).toEqual(problemDetail(status, errorId))
		}
	})
}
