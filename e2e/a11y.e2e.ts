import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { glossary } from '../src/lib/data/glossary';
import { enter, open } from './open';

// These tests look at finished pages. The other files test the pages in motion.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const pages = [
	'/',
	'/unit-1',
	'/unit-4',
	'/revision',
	'/problems',
	'/revision/unit-1',
	'/problems/unit-1',
	'/revision/unit-2',
	'/problems/unit-2',
	'/revision/unit-3',
	'/problems/unit-3',
	'/revision/unit-4',
	'/problems/unit-4',
	'/revision/unit-5',
	'/problems/unit-5',
	'/glossary',
	'/labs',
	'/labs/informed-search',
	'/labs/naive-bayes',
	'/labs/bayesian-networks',
	'/labs/linear-regression',
	'/labs/multiple-linear-regression',
	'/labs/decision-trees',
	'/labs/random-forests',
	'/labs/support-vector-machines',
	'/labs/averaging',
	'/labs/adaboost',
	'/labs/gradient-boosting',
	'/labs/k-means',
	'/labs/hierarchical-clustering',
	'/labs/dbscan',
	'/games',
	'/games/dust-duty',
	'/games/dust-duty?level=1',
	'/games/city-courier',
	'/games/city-courier?level=1',
	'/games/stick-detective',
	'/games/stick-detective?level=1',
	'/games/dont-get-fired',
	'/games/dont-get-fired?level=1',
	'/games/orchard-duel',
	'/games/orchard-duel?level=1',
	'/games/timetable-tamer',
	'/games/timetable-tamer?level=1',
	'/games/cave-of-clues',
	'/games/cave-of-clues?level=1',
	'/games/foggy-valley',
	'/games/foggy-valley?level=1',
	'/games/twenty-questions',
	'/games/twenty-questions?level=1',
	'/games/pizza-hubs',
	'/games/pizza-hubs?level=1',
	'/quiz',
	'/quiz/unit-2',
	'/quiz/custom',
	'/questions',
	'/questions/unit-1',
	'/questions/unit-2',
	'/questions/unit-3',
	'/questions/unit-4',
	'/questions/unit-5',
	'/about',
	'/progress',
	'/teacher',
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
	'/unit-1/backtracking-search',
	'/unit-2',
	'/unit-2/knowledge-representation',
	'/unit-2/propositional-logic',
	'/unit-2/first-order-logic',
	'/unit-2/probability-bayes-rule',
	'/unit-2/bayesian-networks',
	'/unit-2/exact-inference',
	'/unit-2/approximate-inference',
	'/unit-3',
	'/unit-3/what-is-machine-learning',
	'/unit-3/types-of-machine-learning',
	'/unit-3/regression-and-classification',
	'/unit-3/unsupervised-learning',
	'/unit-3/reinforcement-learning',
	'/unit-3/data-preprocessing',
	'/unit-3/probability-statistics-ml',
	'/unit-3/gradient-descent',
	'/unit-4/linear-regression',
	'/unit-4/regularisation',
	'/unit-4/bayesian-linear-regression',
	'/unit-4/logistic-regression',
	'/unit-4/naive-bayes',
	'/unit-4/support-vector-machines',
	'/unit-4/decision-trees',
	'/unit-4/random-forests',
	'/unit-4/overfitting-cross-validation',
	'/unit-4/evaluation-metrics',
	'/unit-4/hyperparameter-tuning',
	'/unit-4/interpretability',
	'/unit-5',
	'/unit-5/ensemble-learning',
	'/unit-5/boosting',
	'/unit-5/k-means',
	'/unit-5/k-nearest-neighbours',
	'/unit-5/gaussian-mixture-models'
];

/** Opens every topic on a unit page and every solution, so that the checks also see them */
const openAll = (page: Page) =>
	page.locator('main details').evaluateAll((all) => all.forEach((d) => d.setAttribute('open', '')));

const looks = [
	{ palette: 'sunset', theme: 'light' },
	{ palette: 'sunset', theme: 'dark' },
	{ palette: 'meadow', theme: 'light' },
	{ palette: 'meadow', theme: 'dark' },
	{ palette: 'sky', theme: 'light' },
	{ palette: 'sky', theme: 'dark' }
] as const;

for (const { palette, theme } of looks) {
	for (const path of pages) {
		test(`${path} has no WCAG A/AA issues (${palette}, ${theme})`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			await page.addInitScript((p) => localStorage.setItem('palette', p), palette);
			const errors: string[] = [];
			page.on('pageerror', (e) => errors.push(e.message));
			page.on('console', (m) => {
				if (m.type() === 'error') errors.push(m.text());
			});
			// These checks do not depend on the fonts, so they do not wait for Fontshare
			await page.route('https://api.fontshare.com/**', (route) =>
				route.fulfill({ contentType: 'text/css', body: '' })
			);
			await page.goto(path);
			const check = async () => {
				const results = await new AxeBuilder({ page })
					// Without this, axe fetches Fontshare's stylesheet itself, which the site rightly blocks
					.options({ preload: false })
					.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
					.analyze();
				expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
			};
			if (path === '/') {
				await page.locator('.splash[open]').waitFor();
				await check();
				await enter(page);
			}
			await openAll(page);
			await check();
			expect(errors).toEqual([]);
		});
	}
}

const guides = pages.filter((path) => /^\/games\/[\w-]+$/.test(path));
for (const { palette, theme } of looks) {
	for (const path of guides) {
		test(`every page of How to play on ${path} has no WCAG A/AA issues (${palette}, ${theme})`, async ({
			page
		}) => {
			await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
			await page.addInitScript((p) => localStorage.setItem('palette', p), palette);
			await open(page, path);
			await page.getByRole('button', { name: 'How to play' }).click();
			const dots = page.getByRole('group', { name: 'Pages' }).getByRole('button');
			for (const dot of await dots.all()) {
				await dot.click();
				const results = await new AxeBuilder({ page })
					.include('dialog[open]')
					.options({ preload: false })
					.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
					.analyze();
				expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
			}
		});
	}
}

for (const path of pages) {
	test(`${path} has no sideways scroll on a phone`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 700 });
		// Floating tooltips are kept on screen by script, so wait for the page to hydrate
		await open(page, path);
		await openAll(page);
		await page.evaluate(() => document.fonts.ready);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBeLessThanOrEqual(0);
	});
}

test('the logo link has a name on a phone, where its text is hidden', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('/glossary');
	await expect(
		page.getByRole('banner').getByRole('link', { name: 'Foundations of AI and ML' })
	).toBeVisible();
});

test('search finds a topic section and opens it', async ({ page }) => {
	// The shortcut is added when the page hydrates
	await open(page, '/');
	await page.keyboard.press('Control+k');
	const box = page.getByRole('combobox', { name: 'Search' });
	await expect(box).toBeFocused();
	await box.fill('turing test approach');
	await expect(page.getByRole('option').first()).toContainText('Turing test');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/what-is-ai#acting-humanly/);
});

test('a worked problem shows its solution when asked', async ({ page }) => {
	await page.goto('/problems/unit-1');
	const problem = page.getByRole('article', { name: 'BFS on a tree' });
	await expect(problem.getByText('Write the order in which')).toBeVisible();
	await expect(problem.getByRole('img', { name: /S to A; S to B/ })).toBeVisible();
	await expect(problem.getByText('Method')).toBeHidden();
	await problem.getByText('Show the solution').click();
	await expect(problem.getByText('Method')).toBeVisible();
	await problem.getByText('Hide the solution').click();
	await expect(problem.getByText('Method')).toBeHidden();
});

test('the old syllabus address opens the revision sheets', async ({ page }) => {
	await page.goto('/syllabus');
	await expect(page).toHaveURL(/\/revision$/);
});

test('a revision sheet prints without the menus, in dark text on white', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/revision/unit-1');
	await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute(
		'href',
		'/pdf/unit-1-revision-sheet.pdf'
	);
	await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
	await expect(page.locator('.topbar')).toBeHidden();
	await expect(page.locator('.sidebar')).toBeHidden();
	await expect(page.locator('.footer')).toBeHidden();
	await expect(page.getByRole('button', { name: 'Print' })).toBeHidden();
	await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(28, 18, 25)');
});

test('the custom quiz asks from the chosen units and gives a score for each', async ({ page }) => {
	await open(page, '/quiz/custom');
	await page.getByRole('button', { name: 'Clear all units' }).click();
	await expect(page.getByRole('button', { name: 'Start the quiz' })).toBeDisabled();
	await page.getByRole('checkbox', { name: 'Unit 2' }).check();
	await page.getByRole('checkbox', { name: 'Unit 5' }).check();
	await page.getByRole('radio', { name: '10', exact: true }).check({ force: true });
	await expect(page.getByText('10 questions: 5 from Unit 2 and 5 from Unit 5.')).toBeVisible();
	await page.getByRole('button', { name: 'Start the quiz' }).click();

	for (let n = 1; n <= 10; n++) {
		await expect(page.getByText(`Question ${n} of 10`)).toBeVisible();
		const option = page.locator('.quiz .option input').first();
		const number = page.locator('.quiz .numeric input');
		if (await option.count()) await option.check();
		else if (await number.count()) await number.fill('1');
		await page.getByRole('button', { name: 'Check answer' }).click();
		// The keyboard stays in the quiz
		await expect(page.getByRole('button', { name: /Next question|See my score/ })).toBeFocused();
		await page.keyboard.press('Enter');
	}

	await expect(page.getByText(/You scored \d+ out of 10/)).toBeVisible();
	await expect(page.getByRole('row')).toHaveCount(2);
	const review = page.getByRole('link', { name: /^Review/ });
	if (await review.count())
		await expect(review.first()).toHaveAttribute('href', /unit-[25]\/[\w-]+#./);
	const results = await new AxeBuilder({ page }).analyze();
	expect(results.violations.map((v) => v.id)).toEqual([]);
	await page.getByRole('button', { name: 'Make a new quiz' }).click();
	await expect(page.getByRole('button', { name: 'Start the quiz' })).toBeVisible();
});

test('the longest custom quiz can be finished', async ({ page }) => {
	await open(page, '/quiz/custom');
	await page.getByRole('radio', { name: '100', exact: true }).check({ force: true });
	await page.getByRole('button', { name: 'Start the quiz' }).click();
	for (let n = 1; n <= 100; n++) {
		await expect(page.getByText(`Question ${n} of 100`)).toBeVisible();
		const option = page.locator('.quiz .option input').first();
		const number = page.locator('.quiz .numeric input');
		if (await option.count()) await option.check();
		else if (await number.count()) await number.fill('1');
		await page.getByRole('button', { name: 'Check answer' }).click();
		await page.getByRole('button', { name: /Next question|See my score/ }).click();
	}
	await expect(page.getByText(/You scored \d+ out of 100/)).toBeVisible();
	await expect(page.getByRole('row')).toHaveCount(5);
});

test('one unit without enough questions does not offer the longest quiz', async ({ page }) => {
	await open(page, '/quiz/custom');
	await page.getByRole('radio', { name: '100' }).check({ force: true });
	await page.getByRole('button', { name: 'Clear all units' }).click();
	await page.getByRole('checkbox', { name: 'Unit 5' }).check();
	await expect(page.getByRole('radio', { name: '100' })).toBeDisabled();
	await expect(page.getByText('50 questions from Unit 5.')).toBeVisible();
});

test('a unit page opens the unit quiz, and the score is remembered', async ({ page }) => {
	await open(page, '/unit-3');
	await page.locator('main').getByRole('link', { name: 'Unit quiz' }).click();
	await expect(page).toHaveURL(/\/quiz\/unit-3$/);
	await page.getByRole('radio', { name: '10', exact: true }).check({ force: true });
	await page.getByRole('button', { name: 'Start the quiz' }).click();
	for (let n = 1; n <= 10; n++) {
		await expect(page.getByText(`Question ${n} of 10`)).toBeVisible();
		const option = page.locator('.quiz .option input').first();
		const number = page.locator('.quiz .numeric input');
		if (await option.count()) await option.check();
		else if (await number.count()) await number.fill('1');
		await page.getByRole('button', { name: 'Check answer' }).click();
		await page.getByRole('button', { name: /Next question|See my score/ }).click();
	}
	await open(page, '/quiz');
	await expect(page.getByRole('listitem').filter({ hasText: 'Unit 3 quiz' })).toContainText(
		/\d+ out of 10/
	);
	const results = await new AxeBuilder({ page }).analyze();
	expect(results.violations.map((v) => v.id)).toEqual([]);
	await page.getByRole('button', { name: 'Delete my attempts' }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page.getByText('Your scores will show here')).toBeVisible();
});

test('the home page continues the last topic at its section', async ({ page }) => {
	await open(page, '/unit-1/informed-search#a-search');
	const bar = page.locator('.reading-bar');
	await expect(bar).not.toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
	await open(page, '/');
	await expect(bar).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Start with Unit 1' })).toHaveCount(0);
	await page.getByRole('link', { name: 'Continue reading Informed search' }).click();
	await expect(page).toHaveURL(/informed-search#a-search$/);
	await expect(page.locator('#a-search')).toBeInViewport();
});

test('the glossary filters by unit and groups by unit', async ({ page }) => {
	await open(page, '/glossary');
	await page.getByRole('navigation', { name: 'Letters' }).getByRole('link', { name: /^M/ }).click();
	await expect(page.getByRole('heading', { name: 'M', exact: true })).toBeInViewport();
	await page.getByRole('radio', { name: 'Unit', exact: true }).check({ force: true });
	const three = page.getByRole('region', { name: /^Unit 3/ });
	const five = page.getByRole('region', { name: /^Unit 5/ });
	await expect(three.getByRole('term').filter({ hasText: /^Clustering$/ })).toHaveCount(1);
	await expect(five.getByRole('term').filter({ hasText: /^Clustering$/ })).toHaveCount(1);
	await page.getByRole('radio', { name: '5', exact: true }).check({ force: true });
	await expect(three).toHaveCount(0);
	await expect(page.getByText(/^\d+ of \d+ terms$/)).toHaveText(`40 of ${glossary.length} terms`);
	const results = await new AxeBuilder({ page }).analyze();
	expect(results.violations.map((v) => v.id)).toEqual([]);
});
