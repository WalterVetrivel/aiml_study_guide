import { test, expect } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('the unit page opens the question bank, and all samples can be shown and hidden', async ({
	page
}) => {
	await page.goto('/unit-5');
	await page.getByRole('main').getByRole('link', { name: 'Question bank' }).click();
	await expect(page).toHaveURL(/\/questions\/unit-5$/);
	await expect(page.getByText('Warning: samples only')).toBeVisible();

	const answers = page.locator('main details');
	const open = page.locator('main details[open]');
	await expect(answers).toHaveCount(18);
	await expect(open).toHaveCount(0);
	await page.getByRole('button', { name: 'Show all' }).click();
	await expect(open).toHaveCount(18);
	await page.getByRole('button', { name: 'Hide all' }).click();
	await expect(open).toHaveCount(0);
});

test('a topic page shows its questions between the key points and the quiz', async ({ page }) => {
	await page.goto('/unit-1/adversarial-search#u1-a9');
	await expect(page.locator('#u1-a9')).toHaveAttribute('open', '');
	await expect(page.getByText('The minimax algorithm finds')).toBeVisible();
	const ids = await page
		.locator('#key-points, #two-mark-questions, #sixteen-mark-questions, #quiz')
		.evaluateAll((all) => all.map((el) => el.id));
	expect(ids).toEqual(['key-points', 'two-mark-questions', 'sixteen-mark-questions', 'quiz']);
});

test('the question bank can be grouped by part, and the warning stays on screen', async ({
	page
}) => {
	await page.goto('/questions/unit-1');
	const headings = page.locator('main section h2');
	await expect(headings.first()).toHaveText('What is AI');
	await page.getByRole('radio', { name: 'Part A and Part B' }).check();
	await expect(headings).toHaveText([
		'Part A: two-mark questions',
		'Part B: 16-mark questions',
		'Important problems (16 marks)'
	]);

	const problem = page.locator('#u1-p1');
	await problem.locator('summary').click();
	await expect(problem.getByText('Sub-topics to cover')).toBeVisible();
	await expect(problem.getByText('answer what it asks')).toBeVisible();
	await expect(page.getByText('Warning: samples only')).toBeInViewport();
});

test('an outline links to the section that teaches a sub-topic', async ({ page }) => {
	await page.goto('/questions/unit-3#u3-b11');
	const outline = page.locator('#u3-b11');
	await expect(outline).toHaveAttribute('open', '');
	await outline.getByRole('link', { name: 'Three steps towards 4' }).click();
	await expect(page).toHaveURL(/\/gradient-descent#worked-example-three-steps-towards-4$/);
});
