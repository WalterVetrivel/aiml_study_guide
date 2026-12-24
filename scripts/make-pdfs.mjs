#!/usr/bin/env node
/**
 * Makes a PDF of each revision sheet from the built site, in build/pdf.
 * Run it after `npm run build`, with the same BASE_PATH if the build had one.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const UNITS = [1, 2, 3, 4, 5];
const out = join(new URL('..', import.meta.url).pathname, 'build/pdf');
mkdirSync(out, { recursive: true });

const server = await preview({ preview: { port: 4180, strictPort: false }, logLevel: 'warn' });
const { port } = /** @type {import('node:net').AddressInfo} */ (server.httpServer.address());
const site = `http://localhost:${port}${process.env.BASE_PATH ?? ''}`;
const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
);

try {
	const page = await browser.newPage();
	// The sheets use Fontshare's fonts. If it is down, make them in the stored fonts instead of failing.
	await page.route(/fontshare\.com/, async (route) => {
		try {
			await route.fulfill({ response: await route.fetch({ timeout: 10_000 }) });
		} catch {
			await route.abort();
		}
	});
	for (const unit of UNITS) {
		const response = await page.goto(`${site}/revision/unit-${unit}`, { waitUntil: 'networkidle' });
		if (!response?.ok()) throw new Error(`Unit ${unit}: the page answered ${response?.status()}`);
		await page.evaluate(() => document.fonts.ready);
		const path = join(out, `unit-${unit}-revision-sheet.pdf`);
		await page.pdf({
			path,
			preferCSSPageSize: true,
			printBackground: true,
			tagged: true,
			outline: true,
			displayHeaderFooter: true,
			headerTemplate: '<span></span>',
			footerTemplate: `<div style="width: 100%; padding: 0 14mm; display: flex; justify-content: space-between; font: 7.5pt sans-serif; color: dimgray">
				<span>Unit ${unit} revision sheet</span>
				<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
			</div>`
		});
		console.log(`Made ${path}`);
	}
} finally {
	await browser.close();
	await server.close();
}
