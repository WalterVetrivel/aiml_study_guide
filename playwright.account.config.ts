import { defineConfig, devices } from '@playwright/test';

/**
 * The tests of signing in. They need a site that is built with sign-in, and Google's
 * emulators in place of the real Firebase. `npm run test:account` starts everything.
 */
export default defineConfig({
	testDir: 'e2e/account',
	testMatch: '**/*.e2e.ts',
	// They share one database
	workers: 1,
	webServer: {
		command: 'npm run build && npm run preview -- --port 4174 --strictPort',
		port: 4174,
		reuseExistingServer: !process.env.CI,
		timeout: 300_000,
		env: {
			PUBLIC_SIGN_IN: 'on',
			PUBLIC_FIREBASE_EMULATOR: 'on',
			// Made-up values. The emulators accept any key.
			PUBLIC_FIREBASE_API_KEY: 'demo-key',
			PUBLIC_FIREBASE_AUTH_DOMAIN: 'demo-study-guide.firebaseapp.com',
			PUBLIC_FIREBASE_PROJECT_ID: 'demo-study-guide',
			PUBLIC_FIREBASE_APP_ID: 'demo-app'
		}
	},
	use: { baseURL: 'http://localhost:4174', actionTimeout: 10_000 },
	projects: [
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				launchOptions: process.env.CHROMIUM_PATH
					? { executablePath: process.env.CHROMIUM_PATH }
					: {}
			}
		},
		// The rest of the site, for a guest, when no address of Google's can be reached
		{
			name: 'google-blocked',
			testDir: 'e2e',
			testMatch: ['games', 'moved', 'navigation', 'progress', 'questions'].map(
				(name) => `**/${name}.e2e.ts`
			),
			use: {
				...devices['Desktop Chrome'],
				launchOptions: {
					executablePath: process.env.CHROMIUM_PATH,
					args: [
						'--host-resolver-rules=MAP *.google.com ~NOTFOUND, MAP *.googleapis.com ~NOTFOUND, MAP *.firebaseapp.com ~NOTFOUND'
					]
				}
			}
		},
		...(process.env.CI
			? [
					{ name: 'firefox', use: devices['Desktop Firefox'] },
					{ name: 'webkit', use: devices['Desktop Safari'] }
				]
			: [])
	]
});
