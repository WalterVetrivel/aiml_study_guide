import { expect, test, type Page } from '@playwright/test';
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
	await expect(main.getByText('Coming soon', { exact: true })).toHaveCount(3);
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

/** Opens a level of Dust Duty with the levels before it won */
async function level(page: Page, number: number) {
	const stars = Array.from({ length: number - 1 }, () => 1);
	await page.addInitScript((list) => {
		if (!localStorage.getItem('games'))
			localStorage.setItem('games', JSON.stringify({ stars: { 'dust-duty': list } }));
	}, stars);
	await open(page, `/games/dust-duty?level=${number}`);
	await expect(page.getByRole('heading', { name: `Level ${number}` })).toBeVisible();
}

const add = (page: Page, text: string) =>
	page.getByRole('listitem').getByRole('button', { name: text, exact: true }).click();

test('level 1 of Dust Duty is won with the keyboard, and opens level 2', async ({ page }) => {
	await level(page, 1);
	const press = async (name: string | RegExp) => {
		const button = page.getByRole('button', { name, exact: true });
		await button.focus();
		await page.keyboard.press('Enter');
	};
	await press('Clean');
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('status').first()).toContainText('goes to the kitchen');
	await press('Clean');
	await press('Finish');
	await expect(page.getByText('You scored 19 by hand.')).toBeVisible();

	// The first program has its cards in the wrong order
	await press(/living room/);
	await press(/room is dirty/);
	await press(/this is the kitchen/);
	await press('Run the robot');
	await press('End');
	await press('See what went wrong');
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeFocused();
	await press('Change the cards');
	await press(/^Move up: if this room is dirty/);
	await press('Run the robot');
	await press('End');
	await press('You won. Go to the puzzle');
	await press('Simple reflex agent');
	await press('See your result');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();

	await page.getByRole('link', { name: 'Level 2' }).click();
	await expect(page.getByRole('heading', { name: 'Level 2: Save power' })).toBeVisible();
	await page.goto('/games');
	await expect(page.getByRole('link', { name: 'Continue Dust Duty at level 2' })).toBeVisible();
	await page.reload();
	await page.getByRole('button', { name: 'Delete my stars' }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page.getByRole('link', { name: 'Play Dust Duty' })).toBeVisible();
});

test('the last level gives the badge, also after a wrong puzzle answer', async ({ page }) => {
	await level(page, 5);
	await add(page, 'If this room is dirty , then Clean');
	await page.getByRole('button', { name: /each unit of battery/ }).click();
	await page.getByRole('button', { name: 'Run the robot' }).click();
	await page.getByRole('button', { name: 'End' }).click();
	await page.getByRole('button', { name: /You won/ }).click();
	await page.getByRole('button', { name: 'Goal-based agent' }).click();
	await expect(page.getByText('Not quite.')).toBeVisible();
	await page.getByRole('button', { name: 'See your result' }).click();
	await expect(page.getByRole('img', { name: '2 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Agent designer')).toBeVisible();
});

test('a level is locked until the one before it is won', async ({ page }) => {
	await open(page, '/games/dust-duty?level=3');
	await expect(page.getByText('Level 3 is locked. Win level 1 first.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Play level 1' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Play level 2' })).toHaveCount(0);
});

test('on a phone, the picture and the controls of a level are on the screen together', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await level(page, 3);
	await add(page, 'If this room is dirty , then Clean');
	await page.getByRole('button', { name: /not visited/ }).click();
	await page.getByRole('button', { name: 'Run the robot' }).click();
	await expect(page.getByRole('img', { name: /^The robot is in the/ })).toBeInViewport({
		ratio: 0.99
	});
	await expect(page.getByRole('button', { name: 'End' })).toBeInViewport({ ratio: 0.99 });
});
