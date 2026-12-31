import { defineConfig, devices } from '@playwright/test';

const MAIN_TESTS = [
	'**/games.e2e.ts',
	'**/interactions.e2e.ts',
	'**/name.e2e.ts',
	'**/navigation.e2e.ts',
	'**/progress.e2e.ts',
	'**/splash.e2e.ts'
];

export default defineConfig({
	// So that GitHub can divide the tests of one file between computers
	fullyParallel: true,
	webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: true },
	use: {
		baseURL: 'http://localhost:4173'
	},
	projects: [
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				// Use a locally installed Chromium when one is provided
				launchOptions: process.env.CHROMIUM_PATH
					? { executablePath: process.env.CHROMIUM_PATH }
					: {}
			}
		},
		// The main tests also run in the engines of Firefox and Safari, on GitHub
		...(process.env.CI
			? [
					{ name: 'firefox', use: devices['Desktop Firefox'], testMatch: MAIN_TESTS },
					{ name: 'webkit', use: devices['Desktop Safari'], testMatch: MAIN_TESTS }
				]
			: [])
	],
	testMatch: '**/*.e2e.{ts,js}',
	// playwright.account.config.ts has these
	testIgnore: '**/account/**'
});
