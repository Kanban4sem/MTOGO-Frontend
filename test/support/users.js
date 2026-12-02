// The signed-in user the API returns for a role, shared by the Vitest and Playwright guard tests.
export function userWithRole(role) {
	return {
		id: 1,
		email: 'test@mtogo.dk',
		role,
		profile: { firstName: 'Test', lastName: 'Bruger' },
	}
}
