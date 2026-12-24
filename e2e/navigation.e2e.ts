import { test, expect, type Page } from '@playwright/test';
import { topicPath, topics } from '../src/lib/data/nav';

const open = (page: Page, path: string) => page.goto(path, { waitUntil: 'networkidle' });
const scrolled = (page: Page) => page.evaluate(() => Math.round(scrollY));
const scrollTo = (page: Page, top: number) =>
	page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), top);

test.describe('moving between pages', () => {
	test('a new page is at its top before its text shows', async ({ page }) => {
		await open(page, '/unit-1/informed-search');
		await scrollTo(page, 3000);
		await expect.poll(() => scrolled(page)).toBe(3000);
		// Notes what the reader can see in every frame
		await page.evaluate(() => {
			const frames: { title: string; top: number; skeleton: boolean }[] = [];
			Object.assign(window, { frames });
			const note = () => {
				frames.push({
					title: document.querySelector('main h1')?.textContent ?? '',
					top: Math.round(scrollY),
					skeleton: !!document.querySelector('main.skeleton')
				});
				requestAnimationFrame(note);
			};
			note();
		});
		await page.locator('.sidebar').getByRole('link', { name: 'Adversarial search' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Adversarial search');
		await expect(page.locator('main.skeleton')).toHaveCount(0);
		const frames = await page.evaluate(
			() =>
				(window as unknown as { frames: { title: string; top: number; skeleton: boolean }[] })
					.frames
		);
		const after = frames.filter((f) => f.title === 'Adversarial search');
		expect(after.some((f) => f.skeleton)).toBe(true);
		expect(after.filter((f) => f.top !== 0)).toEqual([]);
	});

	test('there is no skeleton when motion is reduced', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page, '/unit-1/informed-search');
		await page.evaluate(() => {
			new MutationObserver(() => {
				if (document.querySelector('main.skeleton')) document.title = 'skeleton';
			}).observe(document.body, { subtree: true, attributes: true, childList: true });
		});
		await page.locator('.sidebar').getByRole('link', { name: 'Adversarial search' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Adversarial search');
		await expect(page).toHaveTitle(/Adversarial search/);
	});

	test('Back returns to the same place on the page before', async ({ page }) => {
		await open(page, '/unit-1/informed-search');
		await page.locator('.rightnav').getByRole('link', { name: 'Heuristic functions' }).click();
		// The page glides to the section. Wait until it is there and has stopped.
		await expect(page.locator('#heuristic-functions')).toBeInViewport();
		let last = -1;
		await expect
			.poll(async () => {
				const before = last;
				last = await scrolled(page);
				return last > 0 && last === before;
			})
			.toBe(true);
		await page.locator('.sidebar').getByRole('link', { name: 'Adversarial search' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Adversarial search');
		await page.getByRole('link', { name: 'Back to Informed search' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Informed search');
		await expect.poll(() => scrolled(page)).toBeGreaterThan(last - 50);
		expect(await scrolled(page)).toBeLessThan(last + 50);
	});

	test('Back opens the unit when the guide was opened at a topic', async ({ page }) => {
		await open(page, '/unit-4/naive-bayes');
		await page.locator('.page-bar').getByRole('link', { name: 'Back' }).click();
		await expect(page).toHaveURL(/\/unit-4$/);
	});
});

test('On this page follows the reader and jumps to a section', async ({ page }) => {
	await open(page, '/unit-1/informed-search');
	const nav = page.locator('.rightnav');
	await nav.getByRole('link', { name: 'Quick quiz' }).click();
	await expect(page).toHaveURL(/#quiz$/);
	await expect(page.locator('#quiz')).toBeInViewport();
	await expect(nav.getByRole('link', { name: 'Quick quiz' })).toHaveAttribute(
		'aria-current',
		/true|location/
	);
	// The keyboard goes on from there
	await page.keyboard.press('Tab');
	await expect(page.locator('.quiz :focus')).toHaveCount(1);
});

test('the lines in the sidebar have the same space on both sides', async ({ page }) => {
	await open(page, '/');
	/** The space above and under each line, between what the reader can see */
	const gaps = () =>
		page.locator('.sidebar .tree > .section').evaluateAll((sections) =>
			sections.map((section) => {
				const line = section.getBoundingClientRect().top;
				const above = section.previousElementSibling!.getBoundingClientRect().bottom;
				const first = [...section.children].find((el) => el.getClientRects().length)!;
				return [Math.round(line - above), Math.round(first.getBoundingClientRect().top - line - 1)];
			})
		);
	const even = (all: number[][]) => {
		expect(all.length).toBeGreaterThanOrEqual(3);
		for (const pair of all) expect(pair).toEqual([20, 20]);
	};
	even(await gaps());
	const unit5 = page.locator('.sidebar .expander[aria-expanded]').nth(4);
	await unit5.click();
	await expect(unit5).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByRole('link', { name: 'Gaussian mixture models' })).toBeVisible();
	await page.waitForTimeout(400);
	even(await gaps());
});

test('every topic shows its outcomes and all its textbook sections', async ({ page }) => {
	test.setTimeout(90_000);
	for (const topic of topics.filter((t) => t.status === 'ready')) {
		await page.goto(topicPath(topic), { waitUntil: 'commit' });
		const count = await page.locator('.outcomes li').count();
		await expect(page.locator('.further .ref')).toHaveCount(topic.refs.length);
		const text = (await page.locator('.further').textContent()) ?? '';
		for (const ref of topic.refs) {
			expect(text).toContain(ref.sections);
			expect(text).toContain(ref.title);
		}
		expect(count || (await page.locator('.outcomes li').count())).toBeGreaterThanOrEqual(3);
	}
});

test('questions of a quiz slide, and only one stays', async ({ page }) => {
	await open(page, '/unit-1/informed-search');
	const quiz = page.locator('.quiz');
	await quiz.getByRole('radio').first().check({ force: true });
	await quiz.getByRole('button', { name: 'Check answer' }).click();
	await quiz.getByRole('button', { name: 'Next question' }).click();
	await expect(quiz.getByText('Question 2 of')).toBeVisible();
	await expect(quiz.locator('.leaving')).toHaveCount(0);
	await expect(quiz.getByRole('group')).toHaveCount(1);
	await expect(quiz.getByRole('group').locator('legend')).toBeFocused();
});
