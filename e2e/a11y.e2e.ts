import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
	'/',
	'/unit-1',
	'/unit-4',
	'/syllabus',
	'/glossary',
	'/labs',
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
	'/unit-2/approximate-inference'
];

for (const theme of ['light', 'dark'] as const) {
	for (const path of pages) {
		test(`${path} has no WCAG A/AA issues (${theme})`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: theme });
			const errors: string[] = [];
			page.on('pageerror', (e) => errors.push(e.message));
			page.on('console', (m) => {
				if (m.type() === 'error') errors.push(m.text());
			});
			await page.goto(path);
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
			expect(errors).toEqual([]);
		});
	}
}

test('phone layout has no sideways scroll', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	for (const path of pages) {
		// Floating tooltips are kept on screen by script, so wait for the page to hydrate
		await page.goto(path, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow, path).toBeLessThanOrEqual(0);
	}
});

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
