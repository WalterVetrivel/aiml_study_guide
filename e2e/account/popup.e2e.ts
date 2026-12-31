import { test, expect } from '@playwright/test';
import { accountButton, fillForm, signInButton, startEmpty, student, visit } from './google';

/** Google's own script and window, under the security policy of the site. It needs the internet. */
test('the real window signs a student in', async ({ page }) => {
	test.skip(!process.env.REAL_POPUP, 'Only on GitHub, where Google can be reached');
	const refused: string[] = [];
	page.on('console', (m) => {
		if (/Content Security Policy|Trusted ?Type|policy/i.test(m.text())) refused.push(m.text());
	});
	await startEmpty();
	await visit(page);
	await signInButton(page).click();
	const opened = page.waitForEvent('popup', { timeout: 20_000 }).catch(() => undefined);
	await page.getByRole('button', { name: 'Continue with Google' }).click();
	const popup = await opened;
	expect(refused).toEqual([]);
	expect(popup).toBeDefined();
	if (!popup) return;
	await popup.getByText('Add new account').click();
	await popup.locator('#email-input').fill(student.email);
	await popup.locator('#display-name-input').fill(student.name);
	await popup.getByRole('button', { name: /Sign in with Google/ }).click();
	await fillForm(page);
	await expect(accountButton(page)).toHaveText(/Asha/);
	expect(refused).toEqual([]);
});
