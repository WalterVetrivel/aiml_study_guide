import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open } from './open';
import { sitePages } from '../src/lib/data/sitePages';

const attempt = (quiz: string, score: number, total = 10) => ({
	quiz,
	score,
	total,
	at: Date.UTC(2026, 11, 1)
});

/** Saves values the way the site does, before the page that a test looks at opens */
async function save(page: Page, values: Record<string, unknown>) {
	await page.goto('/robots.txt');
	await page.evaluate((all) => {
		for (const [key, value] of Object.entries(all))
			localStorage.setItem(key, JSON.stringify(value));
	}, values);
}

const panel = (page: Page) => page.locator('main .panel').filter({ hasText: 'pages visited' });
const message = (page: Page) => page.getByRole('region', { name: 'Achievements', exact: true });

test('a new reader has no progress, and the home page says how it works', async ({ page }) => {
	await open(page, '/progress');
	await expect(panel(page)).toContainText('0 of 40 topics cleared');
	await expect(panel(page)).toContainText(`1 of ${sitePages.length} pages visited`);
	await open(page, '/');
	await expect(panel(page)).toContainText('0 of 40 topics cleared');
	await expect(panel(page)).toContainText('Pass the quiz at the end of a topic');
});

test('only a good enough quiz score clears a topic', async ({ page }) => {
	await save(page, { 'quiz-attempts': [attempt('t02', 7), attempt('t01', 8)] });
	await open(page, '/progress');
	await expect(panel(page)).toContainText('1 of 40 topics cleared');
	await expect(page.locator('.score', { hasText: 'Best 7 of 10, needs 8' })).toBeVisible();
	await expect(page.getByText('Best 8 of 10', { exact: true })).toBeVisible();
	await open(page, '/');
	await expect(panel(page)).toContainText('1 of 40 topics cleared');
	await expect(panel(page)).not.toContainText('Pass the quiz');
	await panel(page).getByRole('link', { name: 'See all your progress' }).click();
	await expect(page).toHaveURL(/\/progress$/);
});

test('a new achievement shows a message once', async ({ page }) => {
	await save(page, { 'quiz-attempts': [attempt('t01', 9)] });
	await open(page, '/unit-1');
	await expect(message(page)).toContainText('First steps');
	await message(page).getByRole('button', { name: 'Close' }).click();
	await expect(message(page)).toBeHidden();
	await open(page, '/unit-2');
	await expect(message(page)).toBeHidden();
});

test('the last page of the guide unlocks the hidden achievement', async ({ page }) => {
	const visited = sitePages.map(({ path }) => path).filter((path) => path !== '/glossary');
	await save(page, {
		study: { version: 1, topics: {}, visited, earned: {}, pats: 0, quizzes: [] }
	});
	await open(page, '/progress');
	await expect(page.getByText('Spotless')).toHaveCount(0);
	await open(page, '/glossary');
	await expect(message(page)).toContainText('Spotless');
	await message(page).getByRole('link', { name: 'See your achievements' }).click();
	await expect(page.getByRole('heading', { name: 'Spotless' })).toBeVisible();
	await expect(panel(page)).toContainText(`${sitePages.length} of ${sitePages.length} pages`);
});

test('the ring of the progress button lies on the edge of the button', async ({ page }) => {
	await open(page, '/unit-1');
	const button = page.locator('.topbar').getByRole('link', { name: 'Your progress' });
	const boxes = await button.evaluate((link) =>
		[link, link.querySelector('.ring')!].map((el) => {
			const { x, y, width, height } = el.getBoundingClientRect();
			return [x, y, width, height];
		})
	);
	expect(boxes[1]).toEqual(boxes[0]);
});

test('the note about clearing a topic works with the mouse and the keyboard', async ({ page }) => {
	await open(page, '/progress');
	const help = page.getByRole('button', { name: 'How to clear a topic' }).first();
	const note = page.getByRole('tooltip').first();
	await help.hover();
	await expect(note).toBeVisible();
	await page.mouse.move(0, 0);
	await expect(note).toBeHidden();
	await help.focus();
	await page.keyboard.press('Enter');
	await expect(note).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(note).toBeHidden();
});

test('the reader can delete the progress', async ({ page }) => {
	await save(page, { 'quiz-attempts': [attempt('t01', 9)] });
	await open(page, '/progress');
	await expect(panel(page)).toContainText('1 of 40 topics cleared');
	await page.getByRole('button', { name: 'Delete my progress' }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(panel(page)).toContainText('0 of 40 topics cleared');
	await page.reload();
	await expect(panel(page)).toContainText('0 of 40 topics cleared');
});

for (const width of [1440, 1000, 780, 390, 320]) {
	test(`the topic boxes of all units have one size at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/progress');
		const sizes = await page
			.locator('main .cells > span')
			.evaluateAll((all) => all.map((cell) => cell.getBoundingClientRect().width));
		expect(sizes).toHaveLength(40);
		expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThan(1);
	});
}

test.describe('with some progress', () => {
	test.use({ contextOptions: { reducedMotion: 'reduce' } });

	for (const palette of ['sunset', 'meadow', 'sky']) {
		for (const theme of ['light', 'dark'] as const) {
			test(`the panel and achievements have no WCAG A/AA issues (${palette}, ${theme})`, async ({
				page
			}) => {
				await page.emulateMedia({ colorScheme: theme });
				await page.addInitScript((p) => localStorage.setItem('palette', p), palette);
				await save(page, { 'quiz-attempts': [attempt('t02', 7), attempt('t01', 10)] });
				for (const path of ['/progress', '/']) {
					await open(page, path);
					await expect(panel(page)).toBeVisible();
					const results = await new AxeBuilder({ page })
						.options({ preload: false })
						.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
						.analyze();
					expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
				}
			});
		}
	}
});
