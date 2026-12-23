import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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
	'/questions',
	'/about',
	'/styleguide',
	'/styleguide/engines',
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
	{ palette: 'meadow', theme: 'dark' }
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
			await page.goto(path);
			await openAll(page);
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
			expect(errors).toEqual([]);
		});
	}
}

for (const path of pages) {
	test(`${path} has no sideways scroll on a phone`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 700 });
		// Floating tooltips are kept on screen by script, so wait for the page to hydrate
		await page.goto(path, { waitUntil: 'networkidle' });
		await openAll(page);
		await page.evaluate(() => document.fonts.ready);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBeLessThanOrEqual(0);
	});
}

test('search finds a topic section and opens it', async ({ page }) => {
	// The shortcut is added when the page hydrates
	await page.goto('/', { waitUntil: 'networkidle' });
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
