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
	await expect(main.getByText('Coming soon', { exact: true })).toHaveCount(0);
	await main.getByRole('link', { name: 'Play City Courier' }).click();
	await main.getByRole('link', { name: 'Informed search', exact: true }).click();
	await expect(main.getByRole('heading', { name: 'Informed search', level: 1 })).toBeVisible();
});

test('the Games page goes on with the last game, and counts the stars and badges', async ({
	page
}) => {
	await page.addInitScript(() =>
		localStorage.setItem(
			'games',
			JSON.stringify({
				stars: { 'dust-duty': [3, 2, 1, 1, 1], 'stick-detective': [2] },
				last: { game: 'stick-detective', level: 2 }
			})
		)
	);
	await open(page, '/games');
	const main = page.getByRole('main');
	const panel = page.getByRole('complementary', { name: 'Your stars and badges' });
	await expect(panel.getByText('10 of 141')).toBeVisible();
	await expect(panel.getByText('1 of 10')).toBeVisible();
	await expect(panel.getByText('Agent designer')).toBeVisible();
	await expect(main.getByText('8 of 15 stars')).toBeVisible();
	await main.getByRole('link', { name: 'Continue Stick Detective', exact: true }).click();
	await expect(main.getByRole('heading', { name: 'Level 2' })).toBeVisible();
});

test('the stars and badges stay beside the games, and are below them on a phone', async ({
	page
}) => {
	const panel = page.getByRole('complementary', { name: 'Your stars and badges' });
	const lastGame = page.getByRole('link', { name: 'Play Pizza Hubs' });
	await page.setViewportSize({ width: 1500, height: 700 });
	await open(page, '/games');
	await lastGame.scrollIntoViewIfNeeded();
	await expect(panel.getByRole('heading', { name: 'Your stars' })).toBeInViewport();
	await page.setViewportSize({ width: 360, height: 740 });
	const [game, stars] = [await lastGame.boundingBox(), await panel.boundingBox()];
	expect(stars!.y).toBeGreaterThan(game!.y);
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

/** Opens a level with the levels before it won */
async function level(page: Page, number: number, game = 'dust-duty') {
	const stars = Array.from({ length: number - 1 }, () => 1);
	await page.addInitScript(
		([game, list]) => {
			if (!localStorage.getItem('games'))
				localStorage.setItem('games', JSON.stringify({ stars: { [game]: list } }));
		},
		[game, stars] as const
	);
	await open(page, `/games/${game}?level=${number}`);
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
	await expect(page.getByRole('link', { name: 'Continue at level 2: Dust Duty' })).toBeVisible();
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

const map = (page: Page) => page.getByRole('img', { name: /^Map of the town/ });

/** Drives the van along the route that the map gives, with the arrow keys or the D-pad */
async function follow(page: Page, by: 'keys' | 'pad') {
	const path = (await map(page).getAttribute('aria-label'))!.match(/route is ([A-Y, ]+)\./)![1];
	for (const to of path.split(', ').slice(1)) {
		const roads = (await map(page).getAttribute('aria-label'))!;
		const way = roads.match(new RegExp(`(up|left|right|down) to ${to},`))![1];
		const name = way[0].toUpperCase() + way.slice(1);
		if (by === 'keys') await page.keyboard.press(`Arrow${name}`);
		else await page.getByRole('button', { name, exact: true }).click();
		await expect(page.locator(`[aria-label*="The van is at ${to}."]`)).toHaveCount(1);
	}
}

test('City Courier: a wrong algorithm loses, and the right one wins with the D-pad', async ({
	page
}) => {
	await level(page, 1, 'city-courier');
	await page.getByRole('button', { name: /^Depth-first search/ }).click();
	await page.getByRole('button', { name: 'Skip to the route' }).click();
	for (const way of ['up', 'up', 'up', 'right', 'right', 'right', 'down', 'left'])
		await page.keyboard.press(`Arrow${way[0].toUpperCase()}${way.slice(1)}`);
	await page.getByRole('button', { name: 'See what went wrong' }).click();
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).click();

	await page.getByRole('button', { name: /^Breadth-first search/ }).click();
	await page.getByRole('button', { name: 'Skip to the route' }).click();
	await follow(page, 'pad');
	await page.getByRole('button', { name: 'Deliver' }).click();
	await page.getByRole('button', { name: 'N', exact: true }).click();
	await page.getByRole('button', { name: 'Next puzzle' }).click();
	await page.getByRole('button', { name: /^It follows one path/ }).click();
	await page.getByRole('button', { name: 'See your result' }).click();
	await expect(page.getByRole('heading', { name: 'You won!' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Level 2' })).toBeVisible();
});

test('City Courier is won on the map alone, with the keyboard, where there is no WebGL', async ({
	page
}) => {
	await page.addInitScript(() => {
		HTMLCanvasElement.prototype.getContext = () => null;
	});
	await level(page, 4, 'city-courier');
	for (let parcel = 1; parcel <= 3; parcel++) {
		await page.getByRole('button', { name: /^A\* that counts roads/ }).press('Enter');
		await page.getByRole('button', { name: 'Skip to the route' }).press('Enter');
		await follow(page, 'keys');
		await expect(page.getByRole('button', { name: 'Deliver' })).toBeFocused();
		await page.keyboard.press('Enter');
	}
	await page.getByRole('button', { name: 'R', exact: true }).press('Enter');
	await page.getByRole('button', { name: 'Next puzzle' }).press('Enter');
	await page.getByRole('button', { name: 'It is never higher than the real cost' }).press('Enter');
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Route finder')).toBeVisible();
});

test('on a phone, the map and all the controls of the van are on the screen together', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await level(page, 3, 'city-courier');
	await page.getByRole('button', { name: /^A\*/ }).click();
	await page.getByRole('button', { name: 'Skip to the route' }).click();
	// Without WebGL, the map comes by itself and there is no button
	const button = page.getByRole('button', { name: 'Map', exact: true });
	await expect(async () => {
		if (await button.isVisible()) await button.click({ timeout: 1000 });
		await expect(map(page)).toBeInViewport({ ratio: 0.99, timeout: 1000 });
	}).toPass({ timeout: 15_000 });
	for (const name of ['Down', 'Deliver'])
		await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 0.99 });
});

/** Moves the slider to a guess and checks it */
async function guess(page: Page, value: number) {
	await page.getByRole('slider', { name: 'Your guess' }).fill(String(value));
	await page.getByRole('button', { name: 'Check my guess' }).press('Enter');
}

test('Stick Detective: three wrong guesses lose the level, and good ones win it', async ({
	page
}) => {
	await level(page, 1, 'stick-detective');
	for (const value of [90, 80, 10]) await guess(page, value);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await guess(page, 33);
	await expect(
		page.getByRole('img', { name: '9 guilty and 18 innocent ones match' })
	).toBeVisible();
	await page.getByRole('button', { name: 'Next question' }).press('Enter');
	await guess(page, 74);
	await page.getByRole('button', { name: 'Close the case' }).press('Enter');
	await page.getByRole('button', { name: '0.9 × 0.1 ÷ 0.27' }).press('Enter');
	await page.getByRole('button', { name: 'Next puzzle' }).press('Enter');
	await page.getByRole('button', { name: /^The prior is higher/ }).press('Enter');
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Stick Detective: clues, coins and the 75% rule win the last level', async ({ page }) => {
	await level(page, 4, 'stick-detective');
	const press = (name: string | RegExp) => page.getByRole('button', { name }).press('Enter');
	await press(/^Look for crumbs/);
	await press(/^Look at the fingers/);
	await press('Accuse');
	await expect(page.getByText(/Arun was guilty: 10 points more/)).toBeVisible();
	await press('Next suspect');
	await press(/^Look for crumbs/);
	await press('Accuse');
	await press('Next suspect');
	await press(/^Look for crumbs/);
	await press('Let go');
	await press('Next suspect');
	await press('Let go');
	await press('Close the case');
	await press(/^0 points/);
	await press('Next puzzle');
	await press('From 50%');
	await press('See your result');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Bayes detective')).toBeVisible();
});

test('on a phone, the crowd and the controls of the detective are on the screen together', async ({
	page
}) => {
	await page.setViewportSize({ width: 360, height: 740 });
	for (const [number, button] of [
		// The last level first, because its saved stars open the others too
		[4, 'Accuse'],
		[3, 'Check my guess'],
		[1, 'Check my guess']
	] as const) {
		await level(page, number, 'stick-detective');
		await expect(page.getByRole('img', { name: /^A crowd of/ })).toBeInViewport({ ratio: 0.99 });
		await expect(page.getByRole('button', { name: button })).toBeInViewport({ ratio: 0.99 });
	}
});

/** The best answers for the tasks of Don't Get Fired: the type, the model and the reason */
const plans: Record<string, [string, string, RegExp]> = {
	'Sales forecast': ['Regression', 'Linear regression', /^It predicts a number/],
	'Spam filter': ['Classification', 'Naive Bayes', /^It learns from the labels/],
	'A model that fails': [
		'Overfitting',
		'Cross-validation, then a random forest',
		/^It tests on data that was held back/
	],
	'House prices': ['Regression', 'Lasso regression', /^It makes the weights of useless columns/]
};

/** The task that is on the screen. Their order is new in each game. */
async function planOf(page: Page) {
	const title = await page.getByRole('heading', { name: /^Task \d of 2/ }).textContent();
	return plans[title!.split(': ')[1].trim()];
}

test("Don't Get Fired: the best plans win the last quarter with the badge", async ({ page }) => {
	await level(page, 4, 'dont-get-fired');
	for (const after of ['Next task', 'End of the quarter']) {
		for (const name of await planOf(page))
			await page.getByRole('button', { name, exact: true }).press('Enter');
		await expect(page.getByText(/right answers × ₹15,000/)).toBeVisible();
		await page.getByRole('button', { name: after }).press('Enter');
	}
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Star analyst')).toBeVisible();
});

test("Don't Get Fired: three wrong types of problem, and the student is fired", async ({
	page
}) => {
	await level(page, 1, 'dont-get-fired');
	const [right] = await planOf(page);
	const wrong = ['Regression', 'Classification', 'Clustering', 'Association rules'].filter(
		(name) => name !== right
	);
	for (const name of wrong) await page.getByRole('button', { name, exact: true }).press('Enter');
	await expect(page.getByText(/You are fired!/)).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');
	await expect(page.getByRole('heading', { name: /^Task 1 of 2/ })).toBeVisible();
});

test('on a phone, the office and every answer are on the screen together', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await level(page, 4, 'dont-get-fired');
	for (const name of await planOf(page)) {
		const answers = page.getByRole('group').getByRole('button');
		await expect(answers.last()).toBeInViewport({ ratio: 0.99 });
		await expect(page.getByRole('heading', { name: 'Level 4' })).toBeInViewport({ ratio: 0.99 });
		// Not click(): when a button is still moving, Playwright scrolls the page before it tries again
		await page.getByRole('button', { name, exact: true }).press('Enter');
	}
	await expect(page.getByRole('button', { name: 'Next task' })).toBeInViewport({ ratio: 0.99 });
});

/** Presses the buttons in this order, with the keyboard */
async function pressAll(page: Page, names: (string | RegExp)[]) {
	for (const name of names) await page.getByRole('button', { name, exact: true }).press('Enter');
}

test('Orchard Duel: the largest numbers lose to the robot, and minimax wins', async ({ page }) => {
	await level(page, 1, 'orchard-duel');
	const climb = (branches: string[]) =>
		pressAll(
			page,
			branches.flatMap((id, i) => [`Branch ${id}`, i < 2 ? 'Next tree' : 'Finish'])
		);
	await climb(['C', 'B', 'A']);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await climb(['B', 'A', 'B']);
	await pressAll(page, ['4', 'Next puzzle', /^You are MAX, and you want the largest/]);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Orchard Duel: a branch and its end can be tapped on the tree', async ({ page }) => {
	await level(page, 2, 'orchard-duel');
	const tree = page.getByRole('img', { name: /^Tree/ });
	await tree.getByText('A', { exact: true }).click();
	await expect(page.getByText('The robot chose branch C.')).toBeVisible();
	await tree.getByText('7', { exact: true }).click();
	await expect(page.getByText('You get 7 mangoes, and the robot gets 3.')).toBeVisible();
});

test('Orchard Duel: wrong cuts use up the time, and the right ones win', async ({ page }) => {
	await level(page, 3, 'orchard-duel');
	const cut = 'Cut the rest';
	await pressAll(
		page,
		Array.from({ length: 8 }, () => cut)
	);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await pressAll(page, ['Check A2', 'Check A3', 'Check B', cut, 'Check C', 'Check C2', 'Check C3']);
	await pressAll(page, ['Next tree', 'Check A2', 'Check A3', 'Check B', 'Check B2', cut]);
	await pressAll(page, ['Check C', cut, 'Finish', /^B is worth 4 or less/, 'Next puzzle']);
	await pressAll(page, [/^It gives the same answer/, 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Orchard Duel: the best branches first win the last level with the badge', async ({
	page
}) => {
	await level(page, 5, 'orchard-duel');
	const cut = 'Cut the rest';
	await pressAll(page, ['C: about 8', 'B: about 5', 'Check C2', 'Check C3', 'Check B', cut]);
	await pressAll(page, ['Check A', cut, 'Next tree', 'B: about 7', 'C: about 6', 'Check B2']);
	await pressAll(page, ['Check B3', 'Check C', cut, 'Check A', cut, 'Finish']);
	await pressAll(page, ['The best moves first', 'Next puzzle', 'Search twice as deep']);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Game tree master')).toBeVisible();
});

test('on a phone, the tree and the buttons are on the screen together', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	for (const [number, button] of [
		// The last level first, because its saved stars open the others too
		[5, 'C: about 8'],
		[3, 'Cut the rest'],
		[1, 'Branch C']
	] as const) {
		await level(page, number, 'orchard-duel');
		await expect(page.getByRole('img', { name: /^Tree/ })).toBeInViewport({ ratio: 0.99 });
		await expect(page.getByRole('button', { name: button })).toBeInViewport({ ratio: 0.99 });
	}
});

test('Timetable Tamer: broken rules use up the moves, and a good timetable wins', async ({
	page
}) => {
	await level(page, 1, 'timetable-tamer');
	await pressAll(page, [/^AI/, 'R1 at 9: empty', /^OS/]);
	// Arun teaches both classes
	await pressAll(page, ['R2 at 9: empty', 'R2 at 9: empty', 'R2 at 9: empty']);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await pressAll(page, [/^ML/, 'R1 at 9: empty', /^DB/, 'R1 at 10: empty', /^AI/]);
	await pressAll(page, ['R2 at 9: empty', /^OS/, 'R2 at 10: empty', /^CN/, 'R1 at 11: empty']);
	await expect(page.getByText('the monster is calm')).toBeVisible();
	await pressAll(page, ['The classes', 'Next puzzle', 'Partial and consistent']);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Timetable Tamer: a class can be taken back when the next one has no place', async ({
	page
}) => {
	await level(page, 2, 'timetable-tamer');
	await pressAll(page, ['R1 at 9: empty', 'R1 at 10: empty', 'R1 at 11: empty']);
	await pressAll(page, ['R2 at 10: empty', 'R2 at 9: empty']);
	await expect(page.getByText('No place fits CN now, so take back a class.')).toBeVisible();
	await page.getByRole('button', { name: 'Take back' }).press('Enter');
	await expect(page.getByText('You took OS back from R2 at 10.')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Choose a place for OS' })).toBeVisible();
});

test('Timetable Tamer: the numbers show when a class has no place left', async ({ page }) => {
	await level(page, 4, 'timetable-tamer');
	await expect(page.getByRole('button', { name: /^ML.*2 places left/ })).toBeVisible();
	await pressAll(page, [/^ML/, 'R1 at 9: empty, does not fit']);
	await expect(page.getByText('ML needs the lab.')).toBeVisible();
	await expect(page.getByText('10 left')).toBeVisible();
	await pressAll(page, [
		'Lab at 10: empty',
		/^Stats/,
		'Lab at 9: empty',
		/^DB/,
		'Lab at 11: empty'
	]);
	await expect(page.getByText('7 left')).toBeVisible();
});

test('Timetable Tamer: three moves repair the last timetable and win the badge', async ({
	page
}) => {
	await level(page, 5, 'timetable-tamer');
	await pressAll(page, [/^Lab at 9:/, /^Lab at 11:/, /^R2 at 10:/, /^Lab at 9:/, /^R1 at 9:/]);
	await pressAll(page, [/^R2 at 10:/, 'At 11', 'Next puzzle', /^It starts with a full/]);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Constraint master')).toBeVisible();
});

test('on a phone, the timetable and the classes are on the screen together', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	for (const [number, last] of [
		// The last level first, because its saved stars open the others too
		[4, /^Stats/],
		[3, /^Maths/],
		[1, /^CN/]
	] as const) {
		await level(page, number, 'timetable-tamer');
		await expect(page.getByRole('table')).toBeInViewport({ ratio: 0.99 });
		await expect(page.getByRole('button', { name: last })).toBeInViewport({ ratio: 0.99 });
	}
});

/** Walks with the arrow keys, such as "URR" */
async function walk(page: Page, path: string) {
	const keys = { U: 'ArrowUp', D: 'ArrowDown', L: 'ArrowLeft', R: 'ArrowRight' };
	for (const step of path) await page.keyboard.press(keys[step as keyof typeof keys]);
}

test('Cave of Clues: a guess ends in a pit, and the quiet rooms lead to the gem', async ({
	page
}) => {
	await level(page, 1, 'cave-of-clues');
	await walk(page, 'URR');
	await expect(page.getByText('Nothing proved that room 7 was safe.')).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await walk(page, 'U');
	await expect(page.getByText('Room 5 has no breeze, so ¬P1 ∧ ¬P6.')).toBeVisible();
	await pressAll(page, ['Room 1', 'Safe']);
	await expect(page.getByText('Proved: ¬P1.')).toBeVisible();
	await walk(page, 'URRR');
	await pressAll(page, ['Room 6 has no pit', 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Cave of Clues: a claim needs a proof, and every pit gets a board', async ({ page }) => {
	await level(page, 2, 'cave-of-clues');
	await walk(page, 'R');
	await pressAll(page, ['Room 11', 'Pit']);
	await expect(page.getByText('You cannot prove that yet.')).toBeVisible();
	await expect(page.getByText('13 min')).toBeVisible();
	await walk(page, 'U');
	await walk(page, 'L');
	await pressAll(page, ['Room 11', 'Pit']);
	await expect(page.getByText('1 of 3')).toBeVisible();
	await walk(page, 'RURR');
	await expect(page.getByText('Now put a board at every pit.')).toBeVisible();
	await pressAll(page, ['Room 7', 'Pit', 'Room 8', 'Pit', 'P7', 'Next puzzle']);
	await pressAll(page, ['Both rooms have a pit', 'See your result']);
	await expect(page.getByRole('img', { name: '2 of 3 stars' })).toBeVisible();
});

test('Cave of Clues: the notes prove what the breezes cannot', async ({ page }) => {
	await level(page, 3, 'cave-of-clues');
	await walk(page, 'RLUU');
	await pressAll(page, ['Room 2', 'Pit']);
	await walk(page, 'DR');
	await pressAll(page, ['Room 7', 'Safe']);
	await expect(page.getByText('Proved: ¬P7.')).toBeVisible();
	await walk(page, 'R');
	await expect(page.getByText('The note on the wall says P3 → ¬P2.')).toBeVisible();
	await walk(page, 'UR');
	await pressAll(page, ['Modus ponens', 'Next puzzle', /^Nothing, because/, 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Cave of Clues: the samosa must land in the room of the monster', async ({ page }) => {
	await level(page, 4, 'cave-of-clues');
	await walk(page, 'U');
	await pressAll(page, ['Room 6', 'Samosa']);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await walk(page, 'RUL');
	await pressAll(page, ['Room 1', 'Samosa']);
	await expect(page.getByText('The monster in room 1 is happy')).toBeVisible();
	await walk(page, 'URRR');
	await pressAll(page, ['¬M6 ∧ ¬M11', 'Next puzzle', 'None of them', 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Cave of Clues: the small maps show every cave that fits', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await level(page, 5, 'cave-of-clues');
	await expect(page.getByRole('button', { name: 'Down' })).toBeInViewport({ ratio: 0.99 });
	await walk(page, 'UDRUDRR');
	await expect(page.getByRole('heading', { name: '2 caves fit your clues' })).toBeInViewport();
	await expect(page.getByText('P1, P2, P15')).toBeVisible();
	await walk(page, 'LU');
	await expect(page.getByRole('heading', { name: '1 cave fits your clues' })).toBeVisible();
	await walk(page, 'DRRU');
	await pressAll(page, [/^Room 8 may/, 'Next puzzle', /every row where/, 'See your result']);
	await expect(page.getByText('Your badge: Logic explorer')).toBeVisible();
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('How to play turns its pages, and gives the focus back when it closes', async ({ page }) => {
	await open(page, '/games/dust-duty');
	const button = page.getByRole('button', { name: 'How to play' });
	const guide = page.getByRole('dialog', { name: 'How to play Dust Duty' });
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(guide.getByRole('heading', { name: 'Your job' })).toBeVisible();
	await guide.getByRole('button', { name: 'Next' }).click();
	await expect(guide.getByRole('heading', { name: 'Choose the cards' })).toBeVisible();
	await expect(guide.getByRole('heading', { name: 'Your job' })).toBeHidden();
	await guide.getByRole('button', { name: 'Previous' }).click();
	await expect(guide.getByRole('heading', { name: 'Your job' })).toBeVisible();
	for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
	await expect(guide.getByRole('heading', { name: 'You win when' })).toBeVisible();
	await expect(guide.getByRole('heading', { name: 'You lose when' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(guide).toBeHidden();
	await expect(button).toBeFocused();
});

test('How to play opens inside a level, and the level stays as it was', async ({ page }) => {
	await level(page, 1);
	await page.getByRole('button', { name: 'Right', exact: true }).click();
	const said = page.getByText('The robot goes to the kitchen. −1 point.');
	await expect(said).toBeVisible();
	await page.getByRole('button', { name: 'How to play' }).click();
	const guide = page.getByRole('dialog', { name: 'How to play Dust Duty' });
	// These keys turn the pages and do not drive the robot
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowLeft');
	for (let i = 0; i < 4; i++) await guide.getByRole('button', { name: 'Next' }).click();
	await guide.getByRole('button', { name: 'Got it' }).click();
	await expect(guide).toBeHidden();
	await expect(said).toBeVisible();
});

/** Chooses radio buttons and check boxes with the keyboard, and then presses a button */
async function pick(page: Page, options: (string | RegExp)[], button: string) {
	for (const name of options)
		await page
			.getByRole(typeof name === 'string' && name.startsWith('Start ') ? 'checkbox' : 'radio', {
				name,
				exact: true
			})
			.press('Space');
	await page.getByRole('button', { name: button, exact: true }).press('Enter');
}

test('Foggy Valley: a step that is too long loses, and a good learning rate wins', async ({
	page
}) => {
	await level(page, 1, 'foggy-valley');
	const step = 'Take the step';
	await pick(page, [/^1\.2/], step);
	await expect(page.getByText(/^You jump 13 m/)).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await pick(page, [/^0\.3/], step);
	await expect(page.getByText('You moved 3.3 m, and you are 25 m lower.')).toBeVisible();
	await pressAll(page, [step, step, 'The opposite way', 'Next puzzle', '3', 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Foggy Valley: the last level is won on the map alone, where there is no WebGL', async ({
	page
}) => {
	await page.addInitScript(() => {
		HTMLCanvasElement.prototype.getContext = () => null;
	});
	await level(page, 5, 'foggy-valley');
	const step = 'Take the step';
	await pick(page, [], step);
	await pick(page, ['0.3'], step);
	await pressAll(page, [step, step, step, step]);
	await expect(page.getByText(/You are at the camp, after 6 minutes/)).toBeVisible();
	await pressAll(page, [/^Lower than the points near it/, 'Next puzzle', 'Linear regression']);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Descent guide')).toBeVisible();
});

test('Twenty Questions: a question about one animal loses, and halves win', async ({ page }) => {
	await level(page, 1, 'twenty-questions');
	const ask = 'Ask it';
	for (const question of ['Is it the lion?', 'Has horns?', 'Over 100 kg?', 'Is it the lion?'])
		await pick(page, [question], ask);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	for (const question of ['Has fur?', 'Over 100 kg?', 'Eats animals?'])
		await pick(page, [question], ask);
	await expect(page.getByText(/It is the lion/)).toBeVisible();
	await pressAll(page, ['4', 'Next puzzle', '0', 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Twenty Questions: a tag says nothing about a new animal', async ({ page }) => {
	await level(page, 4, 'twenty-questions');
	await pick(page, ['What is its tag?'], 'Ask it');
	await expect(page.getByText(/no animal on the cards has it/)).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
});

test('Twenty Questions: the whole tree wins the last level with the badge', async ({ page }) => {
	await level(page, 5, 'twenty-questions');
	const ask = 'Ask it';
	for (const question of ['Has fur?', 'How many legs?', 'Lives near water?'])
		await pick(page, [question], ask);
	await expect(page.getByRole('heading', { name: 'Your tree' })).toBeVisible();
	await pick(page, ['Over 100 kg?'], ask);
	await pressAll(page, ['Overfitting', 'Next puzzle', /^It takes the best split now/]);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Master of questions')).toBeVisible();
});

test('Pizza Hubs: k-means by hand wins, and three late pizzas lose', async ({ page }) => {
	await level(page, 1, 'pizza-hubs');
	await pressAll(page, ['Hub B', 'Hub B', 'Hub B']);
	await expect(page.getByRole('heading', { name: 'Not this time' })).toBeVisible();
	await page.getByRole('button', { name: 'Try again' }).press('Enter');

	await pressAll(page, ['Hub A', 'Hub B', 'Place 2', 'Hub A', 'Place 3', '(4, 4)', 'Next puzzle']);
	await pressAll(page, ['When no point changes its cluster', 'See your result']);
	await expect(page.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
});

test('Pizza Hubs: a bad plan costs a day, and the last town is won with the badge', async ({
	page
}) => {
	await level(page, 5, 'pizza-hubs');
	const open = 'Open the hubs';
	await pick(page, ['Start 1', 'Start 2'], open);
	await pressAll(page, ['Assign the houses', 'Run to the end', 'Plan the next day']);
	await expect(page.getByText('2 left')).toBeVisible();
	// One start in each group, and start 2 is not needed any more
	await pick(page, ['4', 'Far right', 'Start 2', 'Start 3', 'Start 5', 'Start 7'], open);
	await page.getByRole('button', { name: 'Run to the end' }).press('Enter');
	await pressAll(page, [/^Round, and similar/, 'Next puzzle', 'Unsupervised learning']);
	await page.getByRole('button', { name: 'See your result' }).press('Enter');
	await expect(page.getByRole('img', { name: '2 of 3 stars' })).toBeVisible();
	await expect(page.getByText('Your badge: Cluster chef')).toBeVisible();
});

for (const [game, picture, views] of [
	// The last level first, because its saved stars open the others too
	['foggy-valley', /^Map of the valley/, { 5: 'Take the step', 1: 'Take the step' }],
	['twenty-questions', /animals (to sort now|are left)/, { 5: 'Ask it', 2: 'Ask it' }],
	['pizza-hubs', /^Map of the town/, { 5: 'Open the hubs', 1: 'Hub B' }]
] as const)
	test(`on a phone, the picture and the buttons of ${game} are on the screen together`, async ({
		page
	}) => {
		await page.setViewportSize({ width: 360, height: 740 });
		for (const [number, button] of Object.entries(views).reverse()) {
			await level(page, Number(number), game);
			await expect(page.getByRole('img', { name: picture })).toBeInViewport({ ratio: 0.99 });
			await expect(page.getByRole('button', { name: button })).toBeInViewport({ ratio: 0.99 });
		}
	});
