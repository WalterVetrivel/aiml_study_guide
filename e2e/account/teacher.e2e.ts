import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import {
	accountButton,
	addStudent,
	addTeacher,
	choose,
	fillForm,
	records,
	signInButton,
	standIn,
	startEmpty,
	student,
	teacher,
	visit
} from './google';

const DAY = 864e5;
const now = Date.now();
/** The batch that has the subject now, as the dashboard works it out */
const year = new Date().getFullYear() - (new Date().getMonth() < 6 ? 1 : 0) - 1;
const batchOf = (from: number) => `${from}-${String(from + 4).slice(2)}`;

/** Made-up students. They are in the emulator only, never in the site. */
const record = (name: string, section: string, more = {}) => ({
	name,
	email: 'someone@kiot.ac.in',
	...{ batch: year, dept: 'CSE', section },
	topics: { t01: { score: 6, total: 6, cleared: now - 3 * DAY, improved: false } },
	attempts: [
		{ quiz: 'unit-1', score: 9, total: 15, at: now - 2 * DAY, parts: { t01: [2, 3], t02: [1, 3] } },
		{ quiz: 't01', score: 6, total: 6, at: now - 3 * DAY }
	],
	quizzes: [],
	earned: {},
	stars: { 'dust-duty': [3, 0, 0, 0, 0] },
	version: 1,
	...more
});

const main = (page: Page) => page.locator('main');
const rows = (page: Page) => main(page).getByRole('table').getByRole('row');

async function openDashboard(page: Page) {
	await visit(page);
	await signInButton(page).click();
	await choose(page, teacher);
	await expect(accountButton(page)).toBeVisible();
	await page
		.getByRole('navigation', { name: 'Pages' })
		.getByRole('link', { name: 'Teacher dashboard' })
		.first()
		.click();
	await expect(page.getByRole('heading', { name: 'Teacher dashboard', level: 1 })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
	await startEmpty();
	await Promise.all([
		addTeacher(teacher, { name: teacher.name, dept: 'CSE', sections: ['A'] }),
		addStudent('one', record('Anu Example', 'A')),
		addStudent('two', record('=HYPERLINK("x") Example', 'A', { attempts: [], topics: {} })),
		addStudent('three', record('Chitra Example', 'B')),
		addStudent('four', record('Deepa Example', 'A', { batch: year - 2 })),
		addStudent(
			'odd',
			record('<img src=x onerror=alert(1)>', 'B', {
				attempts: [{ quiz: 'nonsense', score: 900, total: 1, at: 5 }, 'text'],
				topics: { t01: { score: 'many' } },
				stars: { nothing: [9] }
			})
		)
	]);
	await standIn(page);
});

test('a teacher sees their own section first, and every figure follows the filter', async ({
	page
}) => {
	await openDashboard(page);
	const status = main(page).getByRole('status').first();
	await expect(status).toContainText(`2 students in CSE A, batch ${batchOf(year)}`);

	await page.getByRole('tab', { name: 'Students' }).click();
	await expect(rows(page)).toHaveCount(3);
	await expect(main(page)).not.toContainText('Chitra');

	await main(page).getByRole('button', { name: 'Section A' }).click();
	await main(page).getByRole('checkbox', { name: 'CSE B' }).check();
	await expect(rows(page)).toHaveCount(5);
	await expect(main(page).locator('table')).toContainText('<img src=x onerror=alert(1)>');

	await main(page)
		.getByLabel('Batch')
		.selectOption(batchOf(year - 2));
	await expect(rows(page)).toHaveCount(2);
	await expect(main(page)).toContainText('Deepa Example');

	for (const name of ['Quizzes', 'Games and achievements', 'Overview']) {
		await page.getByRole('tab', { name }).click();
		await expect(main(page).getByRole('tabpanel')).toBeVisible();
	}
});

test('a correction is saved, and nothing else changes', async ({ page }) => {
	await openDashboard(page);
	await page.getByRole('tab', { name: 'Students' }).click();
	await main(page).getByRole('button', { name: 'Anu Example' }).click();
	await expect(page.getByRole('heading', { name: 'Anu Example' })).toBeVisible();
	await main(page).getByLabel('Section').selectOption('IT B');
	await expect(page.getByText('Anu Example is now in IT B')).toBeVisible();
	const anu = (await records()).find((r) => r.name.stringValue === 'Anu Example')!;
	expect(anu).toMatchObject({ dept: { stringValue: 'IT' }, section: { stringValue: 'B' } });
	expect(anu.attempts).toBeTruthy();
	await main(page).getByRole('button', { name: 'All students' }).click();
	await expect(rows(page)).toHaveCount(2);
});

test('the copy for a spreadsheet cannot run a formula', async ({ page, context, browserName }) => {
	test.skip(browserName !== 'chromium', 'Only Chromium lets a test read the clipboard');
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await openDashboard(page);
	await page.getByRole('tab', { name: 'Students' }).click();
	await expect(rows(page)).toHaveCount(3);
	await main(page).getByRole('button', { name: 'Copy for a spreadsheet' }).click();
	await expect(page.getByText('2 students copied')).toBeVisible();
	const text = await page.evaluate(() => navigator.clipboard.readText());
	expect(text).toContain(`\n'=HYPERLINK`);
	expect(text).not.toMatch(/(^|[\t\n])[=+@-]/);
});

test('Refresh reads new records, and a failure is explained', async ({ page }) => {
	await openDashboard(page);
	const status = main(page).getByRole('status').first();
	await expect(status).toContainText('2 students');
	await addStudent('five', record('Esha Example', 'A'));
	await main(page).getByRole('button', { name: 'Refresh' }).click();
	await expect(status).toContainText('3 students');

	await page.route('http://127.0.0.1:8085/**', (route) => route.abort());
	await main(page)
		.getByLabel('Batch')
		.selectOption(batchOf(year - 2));
	await expect(page.getByText('The records could not be loaded.')).toBeVisible({ timeout: 30_000 });
	await page.unroute('http://127.0.0.1:8085/**');
	await main(page).getByRole('button', { name: 'Refresh' }).click();
	await expect(status).toContainText('1 student');
});

test('a student who opens the address sees no data', async ({ page }) => {
	const asked: string[] = [];
	page.on('request', (r) => {
		if (r.url().includes(':8085') && r.url().includes('runQuery')) asked.push(r.url());
	});
	await visit(page);
	await signInButton(page).click();
	await choose(page, student);
	await fillForm(page);
	await page.goto('/teacher');
	await expect(page.getByRole('heading', { name: 'This page is for teachers' })).toBeVisible();
	await expect(main(page)).not.toContainText('Anu');
	expect(asked).toEqual([]);
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

for (const width of [1280, 390, 320])
	test(`the dashboard is accessible and fits at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 900 });
		await openDashboard(page);
		await page.setViewportSize({ width, height: 900 });
		const check = async (part: string) => {
			await expect(main(page).locator('.skeleton, .enter')).toHaveCount(0);
			// Colours are wrong while something fades in
			await page.waitForFunction(() =>
				document
					.getAnimations()
					.every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity)
			);
			const found = await new AxeBuilder({ page }).include('main').analyze();
			expect
				.soft(
					found.violations.map((v) => `${v.id}: ${v.nodes[0].html} ${v.nodes[0].failureSummary}`),
					part
				)
				.toEqual([]);
			const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
			expect.soft(wide, part).toBeLessThanOrEqual(0);
		};
		for (const name of ['Overview', 'Quizzes', 'Games and achievements', 'Students']) {
			await page.getByRole('tab', { name }).click();
			await check(name);
		}
		await main(page).getByRole('button', { name: 'Anu Example' }).click();
		await check('a student');
	});
