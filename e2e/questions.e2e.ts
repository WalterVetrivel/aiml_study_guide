import { test, expect } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('the unit page opens the question bank, and all answers can be shown and hidden', async ({
	page
}) => {
	await page.goto('/unit-5');
	await page.getByRole('main').getByRole('link', { name: 'Question bank' }).click();
	await expect(page).toHaveURL(/\/questions\/unit-5$/);
	await expect(page.getByText('These are sample answers only')).toBeVisible();

	const answers = page.locator('main details');
	const open = page.locator('main details[open]');
	await expect(answers).toHaveCount(12);
	await expect(open).toHaveCount(0);
	await page.getByRole('button', { name: 'Show all answers' }).click();
	await expect(open).toHaveCount(12);
	await page.getByRole('button', { name: 'Hide all answers' }).click();
	await expect(open).toHaveCount(0);
});

test('a topic page shows its questions between the key points and the quiz', async ({ page }) => {
	await page.goto('/unit-1/adversarial-search#u1-a9');
	await expect(page.locator('#u1-a9')).toHaveAttribute('open', '');
	await expect(page.getByText('The minimax algorithm finds')).toBeVisible();
	const ids = await page
		.locator('#key-points, #two-mark-questions, #quiz')
		.evaluateAll((all) => all.map((el) => el.id));
	expect(ids).toEqual(['key-points', 'two-mark-questions', 'quiz']);
});
