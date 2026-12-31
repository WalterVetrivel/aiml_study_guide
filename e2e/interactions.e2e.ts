import { test, expect, type Locator, type Page } from '@playwright/test';
import { open } from './open';

test.describe('keyword tooltip', () => {
	const parts = (page: Page) => {
		const word = page.locator('.prose .term .trigger').first();
		return { word, tip: page.locator('.prose .term .tip').first() };
	};

	test('shows the definition on hover and hides it on leave', async ({ page }) => {
		await open(page, '/styleguide');
		const { word, tip } = parts(page);
		await word.hover();
		await expect(tip).toBeVisible();
		await expect(tip.getByRole('link')).toHaveCount(0);
		// The mouse can move into the tooltip without closing it
		await tip.hover();
		await expect(tip).toBeVisible();
		await page.mouse.move(0, 0);
		await expect(tip).toBeHidden();
	});

	test('works with the keyboard and closes with Escape', async ({ page }) => {
		await open(page, '/styleguide');
		const { word, tip } = parts(page);
		await page.keyboard.press('Tab');
		await word.focus();
		await expect(tip).toBeVisible();
		await page.keyboard.press('Enter');
		await expect(word).toHaveAttribute('aria-expanded', 'true');
		await page.keyboard.press('Tab');
		await expect(tip.getByRole('link')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(tip).toBeHidden();
		await expect(word).toBeFocused();
	});

	test('stays open after a click until a click outside', async ({ page }) => {
		await open(page, '/styleguide');
		const { word, tip } = parts(page);
		await word.click();
		await page.mouse.move(0, 0);
		await expect(tip.getByRole('link', { name: 'Learn more' })).toBeVisible();
		await page.locator('h1').click();
		await expect(tip).toBeHidden();
	});

	test('stays on the screen on a small phone, clear of the top bar', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 700 });
		await open(page, '/unit-1/uninformed-search');
		const words = page.locator('.prose .term');
		for (let i = 0; i < (await words.count()); i++) {
			const word = words.nth(i).locator('.trigger');
			if (!(await word.isVisible())) continue;
			// To the top of the screen, where the tooltip has no room above the word
			await word.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
			await word.click();
			const box = await words.nth(i).locator('.tip').boundingBox();
			const bar = await page.locator('header.topbar').boundingBox();
			expect(box!.x).toBeGreaterThanOrEqual(0);
			expect(box!.x + box!.width).toBeLessThanOrEqual(320);
			expect(box!.y).toBeGreaterThanOrEqual(bar!.height);
			await page.keyboard.press('Escape');
		}
	});
});

test.describe('quiz', () => {
	test('every question type can be answered with the keyboard', async ({ page }) => {
		await open(page, '/styleguide');
		const quiz = page.getByRole('region', { name: 'Quick quiz' });
		const press = async (name: string) => {
			await quiz.getByRole('button', { name }).focus();
			await page.keyboard.press('Enter');
			// The last question has slid away
			await expect(quiz.locator('.leaving')).toHaveCount(0);
		};

		// One answer
		await quiz.getByRole('radio', { name: 'A stack' }).focus();
		await page.keyboard.press('ArrowDown');
		await expect(quiz.getByRole('radio', { name: 'A queue (first in' })).toBeChecked();
		await press('Check answer');
		await expect(quiz.getByText('Correct', { exact: true })).toBeVisible();
		await press('Next question');

		// Several answers
		for (const name of ['Key points', 'A quiz', 'Textbook references']) {
			await quiz.getByRole('checkbox', { name }).focus();
			await page.keyboard.press('Space');
		}
		await press('Check answer');
		await expect(quiz.getByText('Correct', { exact: true })).toBeVisible();
		await press('Next question');

		// A number
		await quiz.getByLabel('Your answer').focus();
		await page.keyboard.type('12');
		await press('Check answer');
		await expect(quiz.getByText('Correct', { exact: true })).toBeVisible();
		await press('Next question');

		// Steps in order: they start reversed
		await press('Move "Remove the oldest node from the frontier" up');
		await press('Move "Remove the oldest node from the frontier" up');
		await press('Move "Check if it is the goal" up');
		await press('Check answer');
		await expect(quiz.getByText('Correct', { exact: true })).toBeVisible();
		await press('See my score');
		await expect(quiz.getByText('You scored 4 out of 4.')).toBeVisible();
	});

	test('a wrong choice is marked beside the right one', async ({ page }) => {
		await open(page, '/styleguide');
		const quiz = page.getByRole('region', { name: 'Quick quiz' });
		await quiz.getByRole('radio', { name: 'A stack' }).click();
		await quiz.getByRole('button', { name: 'Check answer' }).click();
		await expect(quiz.locator('.option.wrong')).toContainText('A stack');
		await expect(quiz.locator('.option.right')).toContainText('A queue');
		await expect(quiz.getByText('Not quite')).toBeVisible();
	});
});

test.describe('unit folders on the home page', () => {
	test('a folder shows its topics, and the title above them opens the unit', async ({ page }) => {
		await open(page, '/');
		await expect(page.getByRole('tab', { name: 'Unit 1' })).toHaveAttribute(
			'aria-selected',
			'true'
		);
		await page.getByRole('tab', { name: 'Unit 4' }).click();
		const topics = page.getByRole('tabpanel');
		await expect(topics).toHaveCount(1);
		await expect(topics.getByText('Support vector machines')).toBeVisible();
		await topics.getByRole('link', { name: 'Unit 4: Supervised learning' }).click();
		await expect(page).toHaveURL(/unit-4$/);
	});

	test('the arrow keys move between folders', async ({ page }) => {
		await open(page, '/');
		await page.getByRole('tab', { name: 'Unit 1' }).focus();
		await page.keyboard.press('ArrowRight');
		await expect(page.getByRole('tab', { name: 'Unit 2' })).toBeFocused();
		await page.keyboard.press('End');
		await expect(page.getByRole('tab', { name: 'Unit 5' })).toHaveAttribute(
			'aria-selected',
			'true'
		);
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Unit 5: Ensemble' })).toBeFocused();
	});
});

test('the page background hills never catch a click or reach a screen reader', async ({ page }) => {
	await open(page, '/unit-1/informed-search');
	const hills = page.locator('svg.landscape');
	await expect(hills).toHaveAttribute('aria-hidden', 'true');
	await expect(hills).toHaveCSS('pointer-events', 'none');
	await page.emulateMedia({ media: 'print' });
	await expect(hills).toBeHidden();
});

test('the home page shows the units, the games and the progress, before how to use the guide', async ({
	page
}) => {
	await open(page, '/');
	await expect(page.locator('main h2')).toHaveText([
		'Units',
		'Games',
		'Your progress',
		'Using this guide',
		'Disclaimer'
	]);
});

test.describe('colour themes', () => {
	const root = (page: Page) => page.locator('html');
	/**
	 * On GitHub, WebKit sometimes stands still for about 5 seconds when the view transition
	 * of the home page starts. No timer of the page runs in that time.
	 */
	const expectPalette = (page: Page, palette: string) =>
		expect(root(page)).toHaveAttribute('data-palette', palette, { timeout: 15_000 });
	const paper = (page: Page) =>
		page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--paper'));

	const icon = (page: Page) => page.locator('link[rel="icon"]');

	/** The radio button is hidden inside its label, so the click goes to the label */
	const choose = (page: Page, name: string) =>
		page.locator('label:visible').filter({ hasText: name }).click();

	test('Winter is the default, and the choices of Summer and Autumn are remembered', async ({
		page
	}) => {
		await open(page, '/');
		const sky = await paper(page);
		await expectPalette(page, 'sky');
		const meadow = page.getByRole('radio', { name: 'Summer' });
		await expect(page.getByRole('radio', { name: 'Winter' })).toBeChecked();
		await choose(page, 'Summer');
		await expect(meadow).toBeChecked();
		await expectPalette(page, 'meadow');
		// The colours change a moment after the choice, in a view transition
		await expect.poll(() => paper(page)).not.toBe(sky);

		await open(page, '/unit-1');
		await expectPalette(page, 'meadow');
		await expect(meadow).toBeChecked();
		await meadow.focus();
		await page.keyboard.press('ArrowLeft');
		await expect(page.getByRole('radio', { name: 'Autumn' })).toBeChecked();
		await expectPalette(page, 'sunset');

		await open(page, '/');
		await expectPalette(page, 'sunset');
		await expect(page.getByRole('radio', { name: 'Autumn' })).toBeChecked();
	});

	test('a choice counts even when the browser never starts the movement', async ({ page }) => {
		await page.addInitScript(() => {
			const never = new Promise<never>(() => {});
			document.startViewTransition = () =>
				({ ready: never, finished: never, skipTransition() {} }) as unknown as ViewTransition;
		});
		await open(page, '/');
		await choose(page, 'Summer');
		await expectPalette(page, 'meadow');
	});

	test('the tab icon has the colour of the theme', async ({ page }) => {
		await open(page, '/');
		await expect(icon(page)).toHaveAttribute('href', /favicon-sky\.svg$/);
		await choose(page, 'Summer');
		await expect(icon(page)).toHaveAttribute('href', /favicon-meadow\.svg$/);
		await choose(page, 'Autumn');
		await expect(icon(page)).toHaveAttribute('href', /favicon-sunset\.svg$/);

		// The saved theme sets it when a page opens
		await open(page, '/unit-1');
		await expect(icon(page)).toHaveAttribute('href', /favicon-sunset\.svg$/);
		// And the address still works after a move to a page in another folder
		await page.locator('.sidebar').getByRole('link', { name: 'Lab exercises' }).click();
		await page.locator('main').getByRole('link', { name: 'K-means clustering' }).click();
		await expect(page).toHaveURL(/labs\/k-means$/);
		await choose(page, 'Winter');
		await expect(icon(page)).toHaveAttribute('href', /favicon-sky\.svg$/);
		const address = await icon(page).evaluate((link: HTMLLinkElement) => link.href);
		expect((await page.request.get(address)).headers()['content-type']).toContain('image/svg');
	});

	test('dark mode is a separate choice', async ({ page }) => {
		await open(page, '/');
		await choose(page, 'Summer');
		await expectPalette(page, 'meadow');
		await choose(page, 'Night');
		await expectPalette(page, 'meadow');
		await expect(root(page)).toHaveAttribute('data-theme', 'dark');
	});

	test('on a computer the options are in the sidebar', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await open(page, '/');
		const sidebar = page.locator('.sidebar');
		await expect(sidebar.getByRole('radio', { name: 'Summer' })).toHaveCount(1);
		await expect(sidebar.getByRole('radio', { name: 'Night' })).toHaveCount(1);
		const animations = sidebar.getByRole('group', { name: 'Animations' });
		await expect(animations.getByRole('radio')).toHaveCount(2);
		await expect(page.locator('.topbar').getByRole('radio')).toHaveCount(0);
		await page.getByRole('button', { name: 'Collapse sidebar' }).click();
		await sidebar.getByRole('button', { name: 'Use the Autumn theme' }).click();
		await expectPalette(page, 'sunset');
		await sidebar.getByRole('button', { name: 'Use the Summer theme' }).click();
		await expectPalette(page, 'meadow');
		await expect(sidebar.getByRole('button', { name: 'Use the Winter theme' })).toBeVisible();
		await sidebar.getByRole('button', { name: 'Use night mode' }).click();
		await expect(root(page)).toHaveAttribute('data-theme', 'dark');
		await sidebar.getByRole('button', { name: 'Turn animations off' }).click();
		await expect(root(page)).toHaveAttribute('data-motion', 'reduce');
		await expect(sidebar.getByRole('button', { name: 'Turn animations on' })).toBeVisible();
	});

	test('on a phone the options are in the menu', async ({ page }) => {
		await page.setViewportSize({ width: 360, height: 740 });
		await open(page, '/');
		const meadow = page.getByRole('radio', { name: 'Summer' });
		await expect(meadow).toHaveCount(0);
		await page.getByRole('button', { name: 'Open navigation' }).click();
		await expect(meadow).toHaveCount(1);
		await expect(page.getByRole('radio', { name: 'Night' })).toHaveCount(1);
		await expect(page.getByRole('group', { name: 'Animations' })).toHaveCount(1);
		// Under the labs, and above the link to the About page
		const top = async (name: string) =>
			(await page.locator('.drawer .item').filter({ hasText: name }).last().boundingBox())!.y;
		const box = (await page.locator('.drawer .display').boundingBox())!;
		expect(box.y).toBeGreaterThan(await top('Lab'));
		expect(box.y + box.height).toBeLessThan(await top('About'));
		await choose(page, 'Summer');
		await expectPalette(page, 'meadow');
	});
});

test.describe('topics on a unit page', () => {
	test('a section link opens the topic page at that section', async ({ page }) => {
		await open(page, '/unit-1');
		const topic = page.locator('details', {
			has: page.getByText('Informed search', { exact: true })
		});
		await expect(topic.getByRole('link', { name: 'A* search' })).toBeHidden();
		await topic.locator('summary').focus();
		await page.keyboard.press('Enter');
		await topic.getByRole('link', { name: 'A* search', exact: true }).click();
		await expect(page).toHaveURL(/informed-search#a-search$/);
		await expect(page.locator('#a-search')).toBeInViewport();
	});

	for (const unit of [1, 2, 3, 4, 5]) {
		test(`every section link of Unit ${unit} points to its own heading`, async ({ page }) => {
			await open(page, `/unit-${unit}`);
			const links = await page
				.locator('.sections a')
				.evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
			expect(links.length).toBeGreaterThan(20);
			for (const path of new Set(links.map((l) => l.split('#')[0]))) {
				await page.goto(path);
				const headings = await page
					.locator('article :is(h2, h3)[id]:not([data-toc-group])')
					.evaluateAll((all) => all.map((h) => h.id));
				const ids = links
					.filter((l) => l.startsWith(`${path}#`))
					.map((l) => decodeURIComponent(l.split('#')[1]));
				expect(headings.filter((id) => ids.includes(id))).toEqual(ids);
				for (const id of ids) await expect(page.locator(`[id="${id}"]`)).toBeVisible();
			}
		});
	}
});

test('the fonts come from Fontshare, and the site allows them', async ({ page }) => {
	// Stands in for Fontshare, so the test needs no network. The security policy still applies.
	const file =
		'node_modules/@fontsource-variable/google-sans/files/google-sans-latin-wght-normal.woff2';
	await page.route('https://api.fontshare.com/**', (route) =>
		route.fulfill({
			contentType: 'text/css',
			body: ['Plein', 'Satoshi']
				.map(
					(f) => `@font-face { font-family: '${f}'; src: url('//cdn.fontshare.com/${f}.woff2'); }`
				)
				.join('\n')
		})
	);
	await page.route(/cdn\.fontshare\.com/, (route) =>
		route.fulfill({
			path: file,
			contentType: 'font/woff2',
			headers: { 'access-control-allow-origin': '*' }
		})
	);
	await page.goto('/');
	const loaded = () =>
		page.evaluate(() =>
			[...document.fonts]
				.filter((f) => f.status === 'loaded')
				.map((f) => f.family.replaceAll(/['"]/g, ''))
		);
	await expect.poll(loaded).toEqual(expect.arrayContaining(['Plein', 'Satoshi']));
});

test('a page shows at once when Fontshare does not answer', async ({ page }) => {
	await page.route(/fontshare\.com/, () => {}); // never answers
	await page.goto('/unit-1/informed-search', { waitUntil: 'commit' });
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 4000 });
	const loaded = () =>
		page.evaluate(() =>
			[...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family)
		);
	await expect.poll(async () => (await loaded()).join()).toContain('Google Sans');
});

test('only cards that can be clicked get a border under the pointer', async ({ page }) => {
	const outline = (card: Locator) =>
		card.evaluate((el) => {
			const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(el);
			return outlineStyle === 'solid' && !outlineColor.endsWith(', 0)') ? outlineWidth : 'none';
		});

	await open(page, '/questions/unit-1');
	const question = page.locator('details.card').first();
	expect(await outline(question)).toBe('none');
	await question.locator('summary').hover();
	await expect.poll(() => outline(question)).toBe('2px');

	await open(page, '/');
	const tool = page.locator('a.card').first();
	expect(await outline(tool)).toBe('none');
	await tool.hover();
	await expect.poll(() => outline(tool)).toBe('2px');

	await open(page, '/about');
	const plain = page.locator('.card').first();
	await plain.hover();
	expect(await outline(plain)).toBe('none');
});
