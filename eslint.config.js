import { includeIgnoreFile } from '@eslint/compat'
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig } from 'eslint/config'
import { fileURLToPath } from 'node:url'

export default defineConfig([
	// Build and test output is listed once, in .gitignore.
	includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url))),
	{
		files: ['**/*.{js,jsx}'],
		extends: [
			js.configs.recommended,
			reactHooks.configs.flat.recommended,
			reactRefresh.configs.vite,
		],
		languageOptions: {
			globals: globals.browser,
			parserOptions: { ecmaFeatures: { jsx: true } },
		},
	},
	{
		// Playwright runs in Node, and its fixtures pass the value on with a function named use, which is not a React hook.
		files: ['e2e/**/*.js', 'playwright.config.js'],
		languageOptions: { globals: globals.node },
		rules: { 'react-hooks/rules-of-hooks': 'off' },
	},
	{
		files: ['src/**/*.{js,jsx}'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							regex: '^\\.',
							message: 'Use absolute imports with the @/ prefix.',
						},
					],
				},
			],
		},
	},
])
