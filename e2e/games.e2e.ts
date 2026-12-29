import { expect, test } from '@playwright/test';
import { open } from './open';

test('the Games page is in the top bar and the sidebar, and links to the topics', async ({
	page
}) => {
	await page.setViewportSize({ width: 1500, height: 900 });
	await open(page, '/glossary');
	await expect(page.locator('.sidebar').getByRole('link', { name: 'Games' })).toBeVisible();
	await page.locator('.topbar').getByRole('link', { name: 'Games' }).click();
	const main = page.getByRole('main');
	await expect(main.getByRole('heading', { name: 'Games', level: 1 })).toBeVisible();
	await expect(main.getByText('Coming soon', { exact: true })).toHaveCount(4);
	await main.getByRole('link', { name: 'Informed search', exact: true }).click();
	await expect(main.getByRole('heading', { name: 'Informed search', level: 1 })).toBeVisible();
});

test('the D-pad drives the van, and does nothing where there is no road', async ({ page }) => {
	await open(page, '/styleguide/games');
	const pad = page.getByRole('group', { name: 'Move' }).first();
	const says = page.getByText(/^The van is at junction/);
	await expect(says).toContainText('junction K.');
	await pad.getByRole('button', { name: 'Left' }).click({ force: true });
	await expect(says).toContainText('junction K.');
	await pad.getByRole('button', { name: 'Up' }).click();
	await expect(says).toContainText('junction F.');
});
