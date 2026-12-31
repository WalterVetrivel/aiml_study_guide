import { test, expect, type Browser, type Page } from '@playwright/test';
import {
	accountButton,
	choose,
	fillForm,
	records,
	signInButton,
	standIn,
	startEmpty,
	student,
	visit
} from './google';

const DATABASE = 'http://127.0.0.1:8085/**';
const attempt = (quiz: string, score: number, at: number) => ({ quiz, score, total: 6, at });
const classmate = { name: 'Bala Example', email: 'classmate@kiot.ac.in' };

/** What this browser has under a name */
const saved = (page: Page, key: string) =>
	page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null') as unknown, key);

/** Saves scores the way the site does. A new page finds them. */
async function give(page: Page, ...list: ReturnType<typeof attempt>[]) {
	await page.goto('/robots.txt');
	await page.evaluate((list) => {
		const old = JSON.parse(localStorage.getItem('quiz-attempts') ?? '[]') as unknown[];
		localStorage.setItem('quiz-attempts', JSON.stringify([...list, ...old]));
	}, list);
}

async function signIn(page: Page, person = student) {
	await signInButton(page).click();
	await choose(page, person);
}

/** Another device */
async function device(browser: Browser) {
	const page = await (await browser.newContext()).newPage();
	await standIn(page);
	return page;
}

const cleared = (page: Page) => page.locator('main .panel').filter({ hasText: 'topics cleared' });

/** The ids of the quizzes in the record of the only student */
async function sent() {
	const [record] = await records();
	const list = record?.attempts as { arrayValue: { values?: object[] } } | undefined;
	const text = JSON.stringify(list?.arrayValue.values ?? []);
	return [...text.matchAll(/"quiz":\{"stringValue":"([\w-]+)"/g)].map(([, id]) => id).sort();
}

/** Answers a quiz to its end, right or wrong */
async function finishQuiz(page: Page) {
	const quiz = page.getByRole('region', { name: 'Quick quiz' });
	for (;;) {
		await expect(quiz.locator('.leaving')).toHaveCount(0);
		const answer = quiz.getByRole('radio').or(quiz.getByRole('checkbox'));
		if (await answer.count()) await answer.first().check();
		else if (await quiz.getByLabel('Your answer').count())
			await quiz.getByLabel('Your answer').fill('1');
		await quiz.getByRole('button', { name: 'Check answer' }).click();
		const last = quiz.getByRole('button', { name: 'See my score' });
		const next = quiz.getByRole('button', { name: 'Next question' });
		await expect(last.or(next)).toBeVisible();
		if (await last.count()) return last.click();
		await next.click();
	}
}

test.beforeEach(async ({ page }) => {
	await startEmpty();
	await standIn(page);
	await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('two devices of one student end up the same', async ({ page, browser }) => {
	await give(page, attempt('t01', 6, 1000));
	await visit(page, '/progress');
	await signIn(page);
	await page.getByRole('radio', { name: /^Yes/ }).check();
	await fillForm(page);
	await expect.poll(sent).toEqual(['t01']);

	const lab = await device(browser);
	await visit(lab, '/progress');
	await signIn(lab);
	await expect(cleared(lab)).toContainText('1 of 40 topics cleared');

	// Both have something new, and the first is offline
	await page.route(DATABASE, (route) => route.abort());
	await give(page, attempt('t02', 6, 2000));
	await visit(page, '/progress');
	await expect(cleared(page)).toContainText('2 of 40 topics cleared');
	await give(lab, attempt('t03', 6, 3000));
	await visit(lab, '/progress');
	await expect.poll(sent).toEqual(['t01', 't03']);

	await page.unroute(DATABASE);
	await page.evaluate(() => dispatchEvent(new Event('online')));
	await expect.poll(sent).toEqual(['t01', 't02', 't03']);
	await expect(cleared(page)).toContainText('3 of 40 topics cleared');
	await lab.reload();
	await expect(cleared(lab)).toContainText('3 of 40 topics cleared');
	await lab.context().close();
});

test('a finished quiz is sent in a few seconds, and the menu says so', async ({ page }) => {
	await visit(page, '/unit-1/backtracking-search');
	await signIn(page);
	await fillForm(page);
	await expect.poll(() => saved(page, 'waiting')).not.toBe('scores');
	await finishQuiz(page);
	expect(await saved(page, 'waiting')).toBe('scores');
	await accountButton(page).click();
	await expect(page.locator('#account-menu')).toContainText('Saving your progress');
	await expect.poll(sent, { timeout: 10_000 }).toHaveLength(1);
	await expect(page.locator('#account-menu')).toContainText('saved in your account');
});

test('a score that cannot be sent waits, also for the next visit', async ({ page }) => {
	await visit(page, '/unit-1/backtracking-search');
	await signIn(page);
	await fillForm(page);
	await expect.poll(async () => (await records()).length).toBe(1);
	await page.route(DATABASE, (route) => route.abort());
	await finishQuiz(page);
	await accountButton(page).click();
	await expect(page.locator('#account-menu')).toContainText('We will send it when we can', {
		timeout: 20_000
	});

	await page.getByRole('button', { name: 'Sign out' }).click();
	const warning = page.getByRole('dialog', { name: 'Some progress is not saved yet' });
	await expect(warning).toBeVisible({ timeout: 20_000 });
	await warning.getByRole('button', { name: 'Stay signed in' }).click();
	expect(await saved(page, 'quiz-attempts')).toHaveLength(1);

	await page.unroute(DATABASE);
	await visit(page, '/quiz');
	await expect.poll(sent).toHaveLength(1);
});

test('signing out leaves a clean browser for the next student', async ({ page }) => {
	await give(page, attempt('t01', 6, 1000));
	await visit(page, '/progress');
	await signIn(page);
	await page.getByRole('radio', { name: /^Yes/ }).check();
	await fillForm(page);
	await expect.poll(sent).toEqual(['t01']);
	await accountButton(page).click();
	await page.getByRole('button', { name: 'Sign out' }).click();
	await expect(signInButton(page)).toBeVisible();
	for (const key of ['quiz-attempts', 'name', 'owner', 'last-topic', 'account'])
		expect(await saved(page, key), key).toBeNull();
	expect(await saved(page, 'study')).toMatchObject({ topics: {}, earned: {} });

	await signIn(page, classmate);
	await fillForm(page);
	await expect(cleared(page)).toContainText('0 of 40 topics cleared');
	await expect.poll(async () => (await records()).length).toBe(2);
	const attempts = (await records()).map((r) => JSON.stringify(r.attempts).match(/t01/g)?.length);
	expect(attempts.sort()).toEqual([1, undefined]);
});

test('progress of someone else is not added', async ({ page }) => {
	await give(page, attempt('t01', 6, 1000));
	await visit(page, '/progress');
	await signIn(page);
	const form = page.getByRole('dialog', { name: 'One last step' });
	await expect(form).toContainText('1 topic cleared, 1 finished quiz');
	await form.getByRole('button', { name: 'Save and continue' }).click();
	await expect(form).toContainText('Choose one of the two.');
	await form.getByRole('radio', { name: /^No/ }).check();
	await fillForm(page);
	await expect(cleared(page)).toContainText('0 of 40 topics cleared');
	expect(await sent()).toEqual([]);
});

test('progress left by another student is never added', async ({ page }) => {
	await give(page, attempt('t01', 6, 1000));
	await page.evaluate(() => localStorage.setItem('owner', '"someone"'));
	await visit(page, '/progress');
	await signIn(page);
	await fillForm(page);
	await expect(cleared(page)).toContainText('0 of 40 topics cleared');
	expect(await sent()).toEqual([]);
});

test('a removed account is signed out, and does not come back', async ({ page }) => {
	await give(page, attempt('t01', 6, 1000));
	await visit(page, '/progress');
	await signIn(page);
	await page.getByRole('radio', { name: /^Yes/ }).check();
	await fillForm(page);
	await expect.poll(sent).toEqual(['t01']);
	await startEmpty();
	await page.reload();
	await expect(signInButton(page)).toBeVisible();
	await expect(cleared(page)).toContainText('0 of 40 topics cleared');
	expect(await saved(page, 'study')).toMatchObject({ topics: {} });
	expect(await records()).toHaveLength(0);
});

test('when the free limit is used up, the score waits and the guide goes on', async ({ page }) => {
	await visit(page, '/unit-1/backtracking-search');
	await signIn(page);
	await fillForm(page);
	await expect.poll(() => saved(page, 'waiting')).not.toBe('scores');
	await page.route(DATABASE, (route) =>
		route.fulfill({
			status: 429,
			headers: { 'access-control-allow-origin': '*' },
			json: { error: { code: 429, message: 'Quota exceeded.', status: 'RESOURCE_EXHAUSTED' } }
		})
	);
	await finishQuiz(page);
	await accountButton(page).click();
	await expect(page.locator('#account-menu')).toContainText('We will send it when we can', {
		timeout: 20_000
	});
	await visit(page, '/progress');
	await expect(page.getByRole('heading', { name: 'Unit quizzes' })).toBeVisible();
	expect(await saved(page, 'quiz-attempts')).toHaveLength(1);
	await page.unroute(DATABASE);
	await page.evaluate(() => dispatchEvent(new Event('online')));
	await expect.poll(sent).toHaveLength(1);
});

test('damaged progress in the browser is left out, and never reaches the account', async ({
	page
}) => {
	const odd = [{ ...attempt('t01', 900, 5) }, 'text', null] as ReturnType<typeof attempt>[];
	await give(page, attempt('t02', 6, 1000), ...odd);
	await page.evaluate(() => localStorage.setItem('games', '{"stars":{"nonsense":[9]}}'));
	await visit(page, '/progress');
	await expect(cleared(page)).toContainText('1 of 40 topics cleared');
	await signIn(page);
	await page.getByRole('radio', { name: /^Yes/ }).check();
	await fillForm(page);
	await expect.poll(sent).toEqual(['t02']);
	expect(JSON.stringify(await records())).not.toContain('nonsense');
});
