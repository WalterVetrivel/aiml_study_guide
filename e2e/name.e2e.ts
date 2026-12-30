import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { enter, open, openSplash } from './open';

const splash = (page: Page) => page.locator('.splash');
const box = (page: Page) => splash(page).getByRole('textbox', { name: 'What is your name?' });
const sidebar = (page: Page) => page.locator('.sidebar');
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('name'));

/** Saves a name before the page that a test looks at opens */
async function name(page: Page, value: string) {
	await page.goto('/robots.txt');
	await page.evaluate((v) => localStorage.setItem('name', JSON.stringify(v)), value);
}

test('Rob asks for the name on the first visit, and knows it on the next', async ({ page }) => {
	await openSplash(page);
	await expect(splash(page).locator('.bubble')).toContainText('Rob the Robot');
	await box(page).fill('  Asha ');
	await box(page).press('Enter');
	await expect(splash(page).getByRole('status')).toHaveText('Nice to meet you, Asha.');
	await expect(page.getByRole('button', { name: 'Enter the study guide' })).toBeFocused();
	await enter(page);
	await expect(sidebar(page).getByText('Hi, Asha')).toBeVisible();

	await openSplash(page);
	await expect(splash(page).getByRole('status')).toHaveText('Welcome back, Asha.');
	await expect(box(page)).toHaveCount(0);
});

test('a name that is only typed is saved on the way in', async ({ page }) => {
	await openSplash(page);
	await box(page).fill('Asha');
	// This key moves in the box, and does not go in
	await box(page).press('End');
	await expect(splash(page)).toHaveCount(1);
	await enter(page);
	await expect(sidebar(page).getByText('Hi, Asha')).toBeVisible();
});

test('the name is optional', async ({ page }) => {
	await open(page, '/');
	expect(await saved(page)).toBeNull();
	await expect(sidebar(page).getByRole('button', { name: 'Tell Rob your name' })).toBeVisible();
	await open(page, '/progress');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your progress');
});

test('the name can be changed and removed', async ({ page }) => {
	await name(page, 'Asha');
	await open(page, '/progress');
	const title = page.getByRole('heading', { level: 1 });
	const dialog = page.getByRole('dialog', { name: 'Your name' });
	await expect(title).toHaveText('Hi, Asha');
	await page.getByRole('button', { name: 'Change name' }).click();
	await dialog.getByRole('textbox').fill('Priya');
	await dialog.getByRole('button', { name: 'Save' }).click();
	await expect(dialog).toBeHidden();
	await expect(title).toHaveText('Hi, Priya');
	await sidebar(page).getByRole('button', { name: 'Change your name' }).click();
	await dialog.getByRole('button', { name: 'Remove my name' }).click();
	await expect(title).toHaveText('Your progress');
	expect(await saved(page)).toBeNull();
});

test('on a phone the menu has the greeting', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await name(page, 'Asha');
	await open(page, '/progress');
	await page.getByRole('button', { name: 'Open navigation' }).click();
	const menu = page.getByRole('dialog', { name: 'Navigation' });
	await expect(menu.getByText('Hi, Asha')).toBeVisible();
	await menu.getByRole('button', { name: 'Change your name' }).click();
	await expect(menu).toBeHidden();
	await expect(page.getByRole('dialog', { name: 'Your name' })).toBeVisible();
});

test('100 taps on Rob unlock a hidden achievement', async ({ page }) => {
	await page.goto('/robots.txt');
	await page.evaluate(() =>
		localStorage.setItem(
			'study',
			JSON.stringify({
				version: 1,
				topics: {},
				visited: [],
				earned: { pats: 1 },
				pats: 99,
				quizzes: []
			})
		)
	);
	await open(page, '/');
	const message = page.getByRole('region', { name: 'Achievements', exact: true });
	await expect(message).toBeHidden();
	await page.locator('.hero-art .him').dispatchEvent('click');
	await expect(message).toContainText('Positive reinforcement');
});

test.describe('with less motion', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });

	for (const palette of ['sunset', 'meadow', 'sky']) {
		for (const theme of ['light', 'dark'] as const) {
			test(`the greeting and the dialog have no WCAG A/AA issues (${palette}, ${theme})`, async ({
				page
			}) => {
				await page.emulateMedia({ colorScheme: theme });
				await page.addInitScript((p) => localStorage.setItem('palette', p), palette);
				const check = async () => {
					const results = await new AxeBuilder({ page })
						.options({ preload: false })
						.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
						.analyze();
					expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
				};
				await openSplash(page);
				await check();
				await name(page, 'Asha');
				await openSplash(page);
				await check();
				// Both section colours
				for (const path of ['/unit-1', '/unit-4']) {
					await open(page, path);
					await expect(sidebar(page).getByText('Hi, Asha')).toBeVisible();
					await check();
				}
				await sidebar(page).getByRole('button', { name: 'Change your name' }).click();
				await expect(page.getByRole('dialog', { name: 'Your name' })).toBeVisible();
				await check();
			});
		}
	}
});

test('the greeting stays under the top bar at the end of a page', async ({ page }) => {
	await open(page, '/games/dont-get-fired');
	const greeting = page.locator('.sidebar .hello');
	const top = async () => (await greeting.boundingBox())?.y;
	const start = await top();
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await expect(page.locator('.footer')).toBeInViewport();
	expect(await top()).toBe(start);
});
