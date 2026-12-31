/** The old address of the site: its pages open the new one, and offer to bring progress */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { redirectPage } from '../scripts/make-redirects.mjs';

const OLD = 'https://old.example/aiml_study_guide';
const attempts = [{ quiz: 't01', score: 9, total: 10, at: 1_798_000_000_000 }];

/** Serves the old address, with what its browser storage holds */
async function old(page: Page, baseURL: string, saved: Record<string, unknown> = {}) {
	await page.route('https://old.example/**', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: route.request().url().endsWith('/empty') ? '' : redirectPage(baseURL, '/about')
		})
	);
	await page.goto('https://old.example/empty');
	await page.evaluate((values) => {
		for (const [key, value] of Object.entries(values))
			localStorage.setItem(key, JSON.stringify(value));
	}, saved);
}
const stored = (page: Page, key: string) =>
	page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null') as unknown, key);

test('an old link opens the same place at the new address', async ({ page, baseURL }) => {
	await old(page, baseURL!, { study: { visited: ['/'] } });
	await page.goto(`${OLD}/quiz/custom?units=1#main`);
	await expect(page).toHaveURL(`${baseURL}/quiz/custom?units=1#main`);
	await page.goto(OLD);
	await expect(page).toHaveURL(`${baseURL}/`);
});

test('progress comes along once, when the reader agrees', async ({ page, baseURL }) => {
	await old(page, baseURL!, { 'quiz-attempts': attempts, name: 'Asha' });
	await page.goto(`${OLD}/about`);
	await expect(page.getByRole('link', { name: 'Go to the new site' })).toHaveAttribute(
		'href',
		`${baseURL}/about`
	);
	expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

	await page.getByRole('button', { name: 'Bring my progress' }).click();
	const dialog = page.getByRole('dialog', { name: 'Bring your progress here?' });
	await expect(dialog).toContainText('Asha');
	await expect(dialog).toContainText('1 finished quiz');
	await expect(page).toHaveURL(`${baseURL}/about`);
	expect(await stored(page, 'quiz-attempts')).toBeNull();
	await dialog.getByRole('button', { name: 'Add my progress' }).click();
	await expect(dialog).toBeHidden();
	expect(await stored(page, 'quiz-attempts')).toEqual(attempts);
	expect(await stored(page, 'name')).toBe('Asha');
	await page.reload({ waitUntil: 'networkidle' });
	await expect(dialog).toBeHidden();

	await page.goto(`${OLD}/about`);
	await expect(page).toHaveURL(`${baseURL}/about`);
});

test('nothing is added when the reader says no', async ({ page }) => {
	const text = encodeURIComponent(JSON.stringify({ 'quiz-attempts': attempts }));
	await page.goto(`/about#bring=${text}`);
	const dialog = page.getByRole('dialog', { name: 'Bring your progress here?' });
	await dialog.getByRole('button', { name: 'No, thanks' }).click();
	await expect(dialog).toBeHidden();
	await page.reload({ waitUntil: 'networkidle' });
	await expect(dialog).toBeHidden();
	expect(await stored(page, 'quiz-attempts')).toBeNull();
});
