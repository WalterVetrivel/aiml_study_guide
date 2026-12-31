import { test, expect } from '@playwright/test';
import { accountButton, fillForm, signInButton, startEmpty, student, visit } from './google';

// Each step has its own limit, so that a failure says which one it was
test.use({ actionTimeout: 20_000 });

/** Google's own script and window, under the security policy of the site. It needs the internet. */
test('the real window signs a student in', async ({ page }) => {
	test.skip(!process.env.REAL_POPUP, 'Only on GitHub, where Google can be reached');
	test.setTimeout(120_000);
	const refused: string[] = [];
	page.on('console', (m) => {
		if (/Content.Security.Policy|Trusted ?Type|policy/i.test(m.text())) refused.push(m.text());
	});
	await startEmpty();
	await visit(page);
	await signInButton(page).click();
	const opened = page.waitForEvent('popup', { timeout: 30_000 }).catch(() => undefined);
	await page.getByRole('button', { name: 'Continue with Google' }).click();
	const popup = await opened;
	expect.soft(refused).toEqual([]);
	await expect.soft(page.getByRole('alert')).toHaveText('');
	expect(popup, 'the window opened').toBeDefined();
	if (!popup) return;
	// The test page of the emulator shows its button before the button works
	const email = popup.locator('#email-input');
	await expect(async () => {
		if (!(await email.isVisible())) await popup.getByText('Add new account').click();
		await expect(email).toBeVisible({ timeout: 1000 });
	}).toPass();
	await email.fill(student.email);
	await popup.locator('#display-name-input').fill(student.name);
	await popup.locator('#sign-in').click();
	await fillForm(page);
	await expect(accountButton(page)).toHaveText(/Asha/);
	expect.soft(refused).toEqual([]);
});
