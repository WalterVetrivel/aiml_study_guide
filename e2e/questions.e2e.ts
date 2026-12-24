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
		.locator('#key-points, #part-a-questions, #part-b-questions, #quiz')
		.evaluateAll((all) => all.map((el) => el.id));
	expect(ids).toEqual(['key-points', 'part-a-questions', 'part-b-questions', 'quiz']);
});

test('the question bank can be grouped by part, and the warning stays on screen', async ({
	page
}) => {
	await page.goto('/questions/unit-1');
	const headings = page.locator('main section h2');
	await expect(headings.first()).toHaveText('What is AI');
	const parts = page.locator('main section').nth(1).locator('h3');
	await expect(parts).toHaveText(['Part A questions', 'Part B questions']);
	await page.getByRole('radio', { name: 'Part A and Part B' }).check();
	await expect(headings).toHaveText(['Part A questions', 'Part B questions']);

	const problem = page.locator('#u1-b10');
	await problem.locator('summary').click();
	await expect(problem.getByText('Sub-topics to cover')).toBeVisible();
	await expect(problem.getByText('answer what it asks')).toBeVisible();
	await expect(page.getByText('Warning: samples only')).toBeInViewport();

	// The choice stays below the warning, and the reader stays at the same question
	await problem.evaluate((card) => card.scrollIntoView({ behavior: 'instant' }));
	const before = (await problem.boundingBox())!.y;
	// check() scrolls the page before it clicks, and a mouse does not
	const topic = (await page.getByRole('radio', { name: 'Topic', exact: true }).boundingBox())!;
	await page.mouse.click(topic.x + topic.width / 2, topic.y + topic.height / 2);
	await expect(headings.first()).toHaveText('What is AI');
	expect((await problem.boundingBox())!.y).toBeCloseTo(before, 0);
});

test('a link to a question does not leave it behind the warning and the choice', async ({
	page
}) => {
	await page.goto('/questions/unit-1#u1-b4');
	const bar = page.locator('.grouping');
	await expect(bar).toBeInViewport();
	await expect
		.poll(async () => {
			const top = (await page.locator('#u1-b4').boundingBox())!.y;
			const { y, height } = (await bar.boundingBox())!;
			return top >= y + height && top < y + height + 60;
		})
		.toBe(true);
});

test('an outline links to the section that teaches a sub-topic', async ({ page }) => {
	await page.goto('/questions/unit-3#u3-b11');
	const outline = page.locator('#u3-b11');
	await expect(outline).toHaveAttribute('open', '');
	await outline.getByRole('link', { name: 'Three steps towards 4' }).click();
	await expect(page).toHaveURL(/\/gradient-descent#worked-example-three-steps-towards-4$/);
});
