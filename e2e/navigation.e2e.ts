import { test, expect, type Page } from '@playwright/test';
import { topicPath, topics } from '../src/lib/data/nav';
import { open } from './open';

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
		// The page glides to the section. It has arrived when the heading is just under the top bar.
		const heading = page.locator('#heuristic-functions');
		await expect
			.poll(() => heading.evaluate((h) => h.getBoundingClientRect().top), { timeout: 15_000 })
			.toBeLessThan(100);
		await expect(heading).toBeInViewport();
		const last = await scrolled(page);
		await page.locator('.sidebar').getByRole('link', { name: 'Adversarial search' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Adversarial search');
		await page.getByRole('link', { name: 'Back to Informed search' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Informed search');
		await expect.poll(async () => Math.abs((await scrolled(page)) - last)).toBeLessThan(50);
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
		await expect(page.locator('.further .ref')).toHaveCount(topic.refs.length);
		const text = (await page.locator('.further').textContent()) ?? '';
		for (const ref of topic.refs) {
			expect(text).toContain(ref.sections);
			expect(text).toContain(ref.title);
		}
		await expect.poll(() => page.locator('.outcomes li').count()).toBeGreaterThanOrEqual(3);
	}
});

test('questions of a quiz slide, and only one stays', async ({ page }) => {
	await open(page, '/unit-1/informed-search');
	const quiz = page.locator('.quiz');
	await quiz.getByRole('radio').first().check({ force: true });
	await quiz.getByRole('button', { name: 'Check answer' }).click();
	// The quiz moves the keyboard to this button. A click would also scroll the page smoothly
	// while the card grows, and Firefox can then press beside the button.
	const next = quiz.getByRole('button', { name: 'Next question' });
	await expect(next).toBeFocused();
	await next.press('Enter');
	await expect(quiz.getByText('Question 2 of')).toBeVisible();
	await expect(quiz.locator('.leaving')).toHaveCount(0);
	await expect(quiz.getByRole('group')).toHaveCount(1);
	await expect(quiz.getByRole('group').locator('legend')).toBeFocused();
});

test('a revision sheet has the reading bar, and the About page has its own contents', async ({
	page
}) => {
	await page.goto('/revision/unit-3');
	await expect(page.locator('.reading-bar')).toHaveCount(1);
	await page.goto('/about');
	const contents = page.getByRole('navigation', { name: 'On this page' });
	await contents.getByRole('link', { name: 'Sources' }).click();
	await expect(page).toHaveURL(/\/about#sources$/);
	await expect(contents.locator('[aria-current]')).toHaveText('Sources');
});

test("the author's name in the footer goes to About me", async ({ page }) => {
	await page.goto('/glossary');
	await page
		.locator('.footer')
		.getByRole('link', { name: 'Walter Vetrivel S', exact: true })
		.click();
	await expect(page).toHaveURL(/\/about#author$/);
	await expect(page.getByRole('heading', { name: 'About me' })).toBeInViewport();
});

test('the sidebar opens the unit of a new page, and a closed unit has no highlight', async ({
	page
}) => {
	await open(page, '/unit-2');
	const sidebar = page.locator('.sidebar');
	const block = sidebar.locator('.tree > .marker');
	const unit = (n: number) => sidebar.getByRole('button', { name: `Unit ${n} topics` });
	const onItem = async () => {
		const item = await sidebar.locator('a[aria-current="page"]').boundingBox();
		const at = await block.boundingBox();
		return Math.abs(item!.y - at!.y) < 2 && Math.abs(item!.height - at!.height) < 2;
	};

	// The reader closes Unit 2, and then opens a topic of it from the page
	await unit(2).click();
	await expect(unit(2)).toHaveAttribute('aria-expanded', 'false');
	await page.locator('main summary').first().click();
	await page
		.getByRole('link', { name: /^Read the whole topic/ })
		.first()
		.click();
	await expect(unit(2)).toHaveAttribute('aria-expanded', 'true');
	await expect(block).toHaveCSS('opacity', '1');
	await expect.poll(onItem).toBe(true);

	await unit(2).click();
	await expect(block).toHaveCSS('opacity', '0');
	await unit(2).click();
	await expect(block).toHaveCSS('opacity', '1');
	await expect.poll(onItem).toBe(true);
});

test('what is at the right end of a row keeps its distance under the pointer', async ({ page }) => {
	await page.goto('/robots.txt');
	await page.evaluate(() =>
		localStorage.setItem(
			'study',
			JSON.stringify({
				version: 1,
				topics: {},
				visited: ['/unit-1/informed-search'],
				earned: {},
				pats: 0,
				quizzes: []
			})
		)
	);
	for (const [path, end] of [
		['/', '.status'],
		['/revision', '.lucide-arrow-right'],
		['/labs', '.lucide-arrow-right'],
		['/unit-1/informed-search', '.lucide-arrow-right']
	]) {
		await open(page, path);
		const row = page
			.locator('main a.nudge')
			.filter({ has: page.locator(end) })
			.first();
		await row.hover();
		await expect(row).toHaveCSS('box-shadow', /5px 0px 0px 0px inset/);
		const space = await row.evaluate((el) => {
			const last = el.querySelector(':scope > :is(.status, .lucide-arrow-right)')!;
			return el.getBoundingClientRect().right - last.getBoundingClientRect().right;
		});
		expect(space, path).toBeGreaterThan(8);
	}
});
