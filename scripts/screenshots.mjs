#!/usr/bin/env node
/**
 * Takes full-page screenshots of the built site for review.
 *
 *   npm run preview &
 *   node scripts/screenshots.mjs <output folder> [page ...]
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const PAGES = [
	'/',
	'/unit-1',
	'/unit-4',
	'/revision',
	'/revision/unit-1',
	'/problems',
	'/problems/unit-1',
	'/quiz',
	'/games',
	'/games/dust-duty',
	'/games/city-courier',
	'/games/stick-detective',
	'/games/dont-get-fired',
	'/games/orchard-duel',
	'/games/timetable-tamer',
	'/games/cave-of-clues',
	'/games/foggy-valley',
	'/games/twenty-questions',
	'/games/pizza-hubs',
	'/glossary',
	'/labs',
	'/questions',
	'/questions/unit-1',
	'/about',
	'/styleguide',
	'/styleguide/engines',
	'/styleguide/games',
	'/unit-1/what-is-ai',
	'/unit-1/intelligent-agents',
	'/unit-1/problem-solving-agents',
	'/unit-1/uninformed-search',
	'/unit-1/informed-search',
	'/unit-1/adversarial-search',
	'/unit-1/constraint-satisfaction',
	'/unit-1/backtracking-search'
];
const VIEWS = /** @type {const} */ ([
	{ name: 'light', width: 1280, height: 800, colorScheme: 'light' },
	{ name: 'dark', width: 1280, height: 800, colorScheme: 'dark' },
	{ name: 'phone', width: 390, height: 844, colorScheme: 'light' }
]);

const [out = 'screenshots', ...only] = process.argv.slice(2);
const site = process.env.SITE_URL ?? 'http://localhost:4173';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
);
await Promise.all(
	VIEWS.map(async ({ name, width, height, colorScheme }) => {
		const context = await browser.newContext({ viewport: { width, height }, colorScheme });
		const page = await context.newPage();
		for (const path of only.length ? only : PAGES) {
			await page.goto(site + path, { waitUntil: 'networkidle' });
			// Past the splash screen of the home page
			if (path === '/') {
				await page.locator('.splash[open]').press('Escape');
				await page.locator('.splash').waitFor({ state: 'detached' });
				await page.waitForTimeout(1000);
			}
			await page.evaluate(() => document.fonts.ready);
			const file = `${path.slice(1).replaceAll('/', '_') || 'home'}-${name}.png`;
			await page.screenshot({ path: join(out, file), fullPage: true });
		}
	})
);
await browser.close();
