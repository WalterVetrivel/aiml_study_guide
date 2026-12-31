import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import {
	accountButton,
	addTeacher,
	choose,
	fillForm,
	openGoogle,
	records,
	signInButton,
	standIn,
	startEmpty,
	student,
	teacher,
	visit
} from './google';

const google = /apis\.google\.com|googleapis\.com|firebaseapp\.com|127\.0\.0\.1:(9099|8085)/;
const COULD_NOT = /could not reach the sign-in service/;

test.beforeEach(async ({ page }) => {
	await startEmpty();
	await standIn(page);
});

test('a new student signs in from the splash screen, and fills in the form once', async ({
	page
}) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Sign in with your college email' }).click();
	await choose(page, student);

	const form = page.getByRole('dialog', { name: 'One last step' });
	await expect(form).toContainText(student.email);
	await form.getByRole('button', { name: 'Save and continue' }).click();
	await expect(form).toContainText('Choose your batch.');
	await expect(form).toContainText('Choose your department.');
	expect(await records()).toHaveLength(0);
	await fillForm(page);

	await expect(form).toBeHidden();
	await expect(page.locator('.splash')).toContainText('Asha.');
	const [record] = await records();
	expect(record).toMatchObject({
		name: { stringValue: student.name },
		email: { stringValue: student.email },
		dept: { stringValue: 'CSE' },
		section: { stringValue: 'B' }
	});

	await page.getByRole('button', { name: 'Enter the study guide' }).click();
	await expect(page.locator('.splash')).toHaveCount(0);
	await accountButton(page).click();
	await expect(page.locator('#account-menu')).toContainText('CSE B, batch');
	await page.getByRole('button', { name: 'Sign out' }).click();
	await expect(signInButton(page)).toBeVisible();

	// The second time there is no form
	await signInButton(page).click();
	await choose(page, student);
	await expect(accountButton(page)).toHaveText(/Asha/);
	await page.reload();
	await expect(accountButton(page)).toHaveText(/Asha/);
});

test('nothing is asked of Google before the reader wants to sign in', async ({ page }) => {
	const asked: string[] = [];
	page.on('request', (r) => google.test(r.url()) && asked.push(r.url()));
	for (const path of ['/about', '/quiz', '/progress']) {
		await visit(page, path);
		await page.waitForLoadState('networkidle');
	}
	expect(asked).toEqual([]);
});

test('a guest is told once what signing in is for', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Continue without signing in' }).click();
	const why = page.getByRole('dialog', { name: 'Continue without signing in?' });
	await expect(why).toContainText('Your progress on every device');
	await why.getByRole('button', { name: 'Continue without signing in' }).click();
	await expect(page.locator('.splash')).toHaveCount(0);
	await page.reload();
	await page.getByRole('button', { name: 'Continue without signing in' }).click();
	await expect(page.locator('.splash')).toHaveCount(0);
});

test('a teacher has no form to fill in', async ({ page }) => {
	await addTeacher(teacher);
	await visit(page);
	await signInButton(page).click();
	await choose(page, teacher);
	await accountButton(page).click();
	await expect(page.locator('#account-menu')).toContainText('Teacher');
	expect(await records()).toHaveLength(0);
});

test('an account from outside the college is refused', async ({ page }) => {
	await visit(page);
	await signInButton(page).click();
	await choose(page, { name: 'Someone Else', email: 'someone@example.com' });
	await expect(page.getByRole('alert')).toContainText('someone@example.com cannot be used here');
	await page.getByRole('button', { name: 'Not now' }).click();
	await page.reload();
	await expect(signInButton(page)).toBeVisible();
});

test('cancelling the form leaves nobody signed in', async ({ page }) => {
	await visit(page);
	await signInButton(page).click();
	await choose(page, student);
	await page.getByRole('button', { name: 'Cancel sign-in' }).click();
	await expect(signInButton(page)).toBeVisible();
	expect(await records()).toHaveLength(0);
});

test('a blocked window is explained', async ({ page }) => {
	await page.addInitScript(() => (window.open = () => null));
	await visit(page);
	await signInButton(page).click();
	await page.getByRole('button', { name: 'Continue with Google' }).click();
	await expect(page.getByRole('alert')).toContainText('Allow pop-ups for this site');
});

test('a closed window can be opened again', async ({ page }) => {
	await visit(page);
	await signInButton(page).click();
	await (await openGoogle(page)).close();
	await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible({
		timeout: 20_000
	});
	await expect(page.getByRole('alert')).toHaveText('');
	await choose(page, student);
	await expect(page.getByRole('dialog', { name: 'One last step' })).toBeVisible();
});

test('another try is offered when Google’s window takes long', async ({ page }) => {
	await page.clock.install();
	await visit(page);
	await signInButton(page).click();
	await openGoogle(page);
	await page.clock.fastForward(16_000);
	await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test('without Google’s script, only signing in fails', async ({ page }) => {
	await page.route('https://apis.google.com/**', (route) => route.abort());
	await visit(page);
	await signInButton(page).click();
	await page.getByRole('button', { name: 'Continue with Google' }).click();
	await expect(page.getByRole('alert')).toContainText(COULD_NOT);
	await page.getByRole('button', { name: 'Not now' }).click();
	await page.getByRole('link', { name: 'Quizzes' }).first().click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quizzes');
});

test('a database that does not answer is given 15 seconds', async ({ page }) => {
	await page.route('http://127.0.0.1:8085/**', () => {});
	await page.clock.install();
	await visit(page);
	await signInButton(page).click();
	const asked = page.waitForRequest('http://127.0.0.1:8085/**');
	await choose(page, student);
	await asked;
	await page.clock.fastForward(16_000);
	await expect(page.getByRole('alert')).toContainText(COULD_NOT);
});

test('a reader who is signed in goes on when Firebase is down', async ({ page }) => {
	await visit(page);
	await signInButton(page).click();
	await choose(page, student);
	await fillForm(page);
	await expect(accountButton(page)).toBeVisible();
	await page.route(google, (route) => route.abort());
	await visit(page, '/quiz');
	await page.waitForLoadState('networkidle');
	await expect(accountButton(page)).toHaveText(/Asha/);
});

test('inside another page there is no sign-in', async ({ page }) => {
	await page.route('/frame', (route) =>
		route.fulfill({ contentType: 'text/html', body: '<iframe src="/about"></iframe>' })
	);
	await page.goto('/frame');
	const inside = page.frameLocator('iframe');
	await expect(inside.locator('.topbar > .settings')).toBeAttached();
	await expect(inside.locator('.topbar .settings.waiting')).toHaveCount(0);
	await expect(inside.locator('.topbar .account')).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`the steps of signing in have no accessibility issues (${colorScheme})`, async ({
		page
	}) => {
		const check = async (page: Page) => {
			const { violations } = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
		};
		const width = () => page.evaluate(() => document.documentElement.scrollWidth);
		await page.emulateMedia({ reducedMotion: 'reduce', colorScheme });
		await page.setViewportSize({ width: 320, height: 700 });
		await page.goto('/');
		await page.getByRole('button', { name: 'Continue without signing in' }).click();
		await check(page);
		await page.getByRole('button', { name: 'Sign in', exact: true }).last().click();
		await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
		await check(page);
		await choose(page, student);
		await page.getByRole('button', { name: 'Save and continue' }).click();
		await check(page);
		await fillForm(page);
		await visit(page, '/quiz');
		await accountButton(page).click();
		await check(page);
		expect(await width()).toBeLessThanOrEqual(320);
		await page.getByRole('button', { name: 'Sign out' }).click();
		await expect(page.getByRole('complementary', { name: 'Sign in' })).toBeVisible();
		await check(page);
		expect(await width()).toBeLessThanOrEqual(320);
	});
}
