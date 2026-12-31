import { test, expect, type Page } from '@playwright/test';
import { enter, open, openSplash } from './open';

const splash = (page: Page) => page.locator('.splash');
const root = (page: Page) => page.locator('html');
/** Scrolls left over from the page before do not count for the first half second */
const settle = (page: Page) => page.waitForTimeout(700);

test.describe('the splash screen', () => {
	test('welcomes the reader, and the button goes in', async ({ page }) => {
		await openSplash(page);
		await expect(
			page.getByRole('dialog', {
				name: 'Welcome to the study guide for Foundations of AI & ML'
			})
		).toBeVisible();
		await page.getByRole('button', { name: 'Enter the study guide' }).click();
		// The scenery flies into the hero while the page comes in
		await expect(root(page)).toHaveAttribute('data-arriving', 'flying');
		await expect(splash(page)).toHaveCount(0);
		await expect(page.locator('.hero-art .scene')).toBeVisible();
		await expect(page.locator('main')).toBeFocused();
		await expect(root(page)).not.toHaveAttribute('data-arriving');
	});

	test('the scenery lands exactly where the hero has it', async ({ page }) => {
		await openSplash(page);
		// Measured when the flight ends and just before the splash closes, however few frames
		// the browser draws
		await page.evaluate(() => {
			new MutationObserver((_, observer) => {
				observer.disconnect();
				const scene = document.querySelector('.splash .scene')!;
				const flight = scene.getAnimations().find((a) => !(a instanceof CSSTransition))!;
				void flight.finished.then(() => {
					const landed = [scene, scene.querySelector('.tree')!].map((el) => {
						const r = el.getBoundingClientRect();
						return [r.x, r.y, r.width];
					});
					Object.assign(window, { landed });
				});
			}).observe(document.documentElement, { attributeFilter: ['data-arriving'] });
		});
		await page.getByRole('button', { name: 'Enter the study guide' }).click();
		await expect(splash(page)).toHaveCount(0);
		const landed = await page
			.waitForFunction(() => (window as unknown as { landed?: number[][] }).landed)
			.then((h) => h.jsonValue());
		const hero = await page.evaluate(() =>
			['.hero-art .scene', '.hero-art .tree'].map((s) => {
				const r = document.querySelector(s)!.getBoundingClientRect();
				return [r.x, r.y, r.width];
			})
		);
		landed!.flat().forEach((v, i) => expect(Math.abs(v - hero.flat()[i])).toBeLessThan(3));
	});

	test('scrolling down goes in', async ({ page }) => {
		await openSplash(page);
		await settle(page);
		await page.mouse.move(400, 400);
		await page.mouse.wheel(0, 200);
		await expect(splash(page)).toHaveCount(0);
		expect(await page.evaluate(() => scrollY)).toBe(0);
	});

	test('on a small screen the first scroll shows the settings, and the next goes in', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1000, height: 430 });
		await openSplash(page);
		await settle(page);
		await page.mouse.move(400, 300);
		for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 100);
		await expect.poll(() => splash(page).evaluate((s) => s.scrollTop)).toBeGreaterThan(20);
		await page.waitForTimeout(600);
		await expect(splash(page)).toHaveCount(1);
		await page.mouse.wheel(0, 200);
		await expect(splash(page)).toHaveCount(0);
	});

	test('the scroll indicator goes in, and first shows what is below', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 560 });
		await openSplash(page);
		const cue = page.getByRole('button', { name: 'Scroll down' });
		await expect(cue).toBeInViewport();
		expect(await splash(page).evaluate((s) => s.scrollTop)).toBe(0);
		await cue.click();
		await expect
			.poll(() => splash(page).evaluate((s) => s.scrollHeight - s.clientHeight - s.scrollTop))
			.toBeLessThan(2);
		await cue.click();
		await expect(splash(page)).toHaveCount(0);
	});

	test('the choices count on the page behind, and are remembered', async ({ page }) => {
		await openSplash(page);
		await expect(splash(page).getByRole('radio', { name: 'Winter' })).toBeChecked();
		await splash(page).getByRole('radio', { name: 'Autumn' }).check();
		await splash(page).getByRole('radio', { name: 'Night' }).check();
		await expect(root(page)).toHaveAttribute('data-palette', 'sunset');
		await expect(root(page)).toHaveAttribute('data-theme', 'dark');
		await enter(page);
		await expect(page.locator('.sidebar').getByRole('radio', { name: 'Night' })).toBeChecked();

		await openSplash(page);
		await expect(splash(page).getByRole('radio', { name: 'Autumn' })).toBeChecked();
		await expect(splash(page).getByRole('radio', { name: 'Night' })).toBeChecked();
	});

	test('opens before the home page shows, and only on the way in', async ({ page }) => {
		await page.goto('/', { waitUntil: 'commit' });
		await expect(root(page)).toHaveAttribute('data-splash');
		await openSplash(page);
		await enter(page);
		await page.locator('.sidebar').getByRole('link', { name: 'Glossary' }).click();
		await expect(page).toHaveURL(/glossary$/);
		await page.locator('.sidebar').getByRole('link', { name: 'Home' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toContainText('Artificial Intelligence');
		await expect(splash(page)).toHaveCount(0);
		// And not on another page, or on a link into the home page
		await open(page, '/unit-1');
		await page.locator('.sidebar').getByRole('link', { name: 'Home' }).click();
		await expect(page.locator('.hero')).toBeVisible();
		await expect(splash(page)).toHaveCount(0);
		await open(page, '/#units');
		await expect(splash(page)).toHaveCount(0);
	});

	test('the search shortcut waits until the reader is in', async ({ page }) => {
		await openSplash(page);
		await page.keyboard.press('Control+k');
		await expect(page.locator('dialog.search')).toBeHidden();
		await enter(page);
		await page.keyboard.press('Control+k');
		await expect(page.locator('dialog.search')).toBeVisible();
	});

	test('with less motion the page is there at once', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await openSplash(page);
		await page.getByRole('button', { name: 'Enter the study guide' }).click();
		await expect(splash(page)).toHaveCount(0, { timeout: 500 });
		await expect(page.locator('.hero-art .scene')).toBeVisible();
	});

	test('does not stay in the way when the scripts of the site do not load', async ({ page }) => {
		await page.route('**/_app/**/*.js', (route) => route.abort());
		await page.goto('/');
		await expect(splash(page)).toBeVisible();
		await expect(splash(page)).toBeHidden({ timeout: 12_000 });
		await expect(page.getByRole('link', { name: 'Start with Unit 1' })).toBeVisible();
	});
});

test('without JavaScript the home page shows without the splash', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto('http://localhost:4173/');
	await expect(page.locator('.hero-art .scene')).toBeVisible();
	await expect(page.locator('.splash')).toBeHidden();
	await context.close();
});
