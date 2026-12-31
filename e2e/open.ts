import type { Page } from '@playwright/test';

/**
 * Opens a page and waits until its buttons work. A quiet network is not enough: on a
 * slow computer the scripts can still be starting, and a click before that is lost.
 */
async function start(page: Page, path: string) {
	// On a site with sign-in, a guest who has seen what it is for (e2e/account has those tests)
	await page.addInitScript(() => localStorage.setItem('guest', 'true'));
	await page.goto(path, { waitUntil: 'networkidle' });
	// Added by a script in the top bar when the page starts (see marker.svelte.ts)
	await page
		.locator('.topbar :is(fieldset[data-marker], .account:not(.waiting))')
		.waitFor({ state: 'attached' });
}

/** Opens a page as `start` does. On the home page it also goes past the splash screen. */
export async function open(page: Page, path: string) {
	await start(page, path);
	if (path === '/') await enter(page);
}

/** Opens the home page and stays on the splash screen */
export async function openSplash(page: Page) {
	await start(page, '/');
	await page.locator('.splash[open]').waitFor();
}

/** Goes from the splash screen to the home page */
export async function enter(page: Page) {
	await page.locator('.splash[open]').press('Escape');
	await page.locator('.splash').waitFor({ state: 'detached' });
}
