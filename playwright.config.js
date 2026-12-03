import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
	testDir: 'e2e',
	forbidOnly: Boolean(process.env.CI),
	// No retries, so a flaky test shows instead of passing on a second try.
	retries: 0,
	reporter: process.env.CI ? 'list' : [['list'], ['html', { open: 'never' }]],
	use: {
		baseURL: `http://localhost:${PORT}`,
		locale: 'da-DK',
		trace: 'retain-on-failure',
		// VS Code forwards an X display into the dev container. Headless Chromium connects to it, renders no
		// frames and never sees an element as stable, so every click times out. The browser gets no display.
		launchOptions: { env: { ...process.env, DISPLAY: '' } },
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
	],
	// The production build, so the tests run the bundle that is deployed. The empty key wins over a developer's
	// .env.local, so the build never calls the address register.
	webServer: {
		command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
		env: { VITE_ADDRESS_REGISTER_PUB_KEY: '' },
		url: `http://localhost:${PORT}`,
		reuseExistingServer: false,
	},
})
