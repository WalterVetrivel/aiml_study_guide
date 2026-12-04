import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: true },
	use: {
		baseURL: 'http://localhost:4173',
		// Use a locally installed Chromium when one is provided
		launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
	},
	testMatch: '**/*.e2e.{ts,js}'
});
