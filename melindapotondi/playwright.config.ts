import { defineConfig, devices } from '@playwright/test';

const STOREFRONT = 'http://localhost:5175';
const VENDURE = 'http://localhost:3050';

export default defineConfig({
	testDir: 'e2e',
	// Every started payment that is not paid blocks sandbox money for 30 minutes: never retry
	retries: 0,
	workers: 1,
	timeout: 120_000,
	expect: { timeout: 10_000 },
	reporter: 'list',
	use: {
		...devices['Desktop Chrome'],
		// The installed Chrome, so there is no browser to download
		channel: 'chrome',
		locale: 'hu-HU',
		baseURL: STOREFRONT,
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure'
	},
	webServer: [
		{
			// The real shop on a fresh SQLite database. Barion returns customers to port 5175.
			command: 'npm run e2e:server',
			cwd: '../vendure',
			url: `${VENDURE}/health`,
			timeout: 120_000,
			reuseExistingServer: true
		},
		{
			// The production build: Vite allows only one dev server per project, and 5174 is one
			command: 'npm run build && node build',
			url: STOREFRONT,
			env: { VENDURE_SHOP_API_URL: `${VENDURE}/shop-api`, PORT: '5175', ORIGIN: STOREFRONT },
			timeout: 120_000,
			// One that is already running could be using another backend
			reuseExistingServer: false
		}
	]
});
