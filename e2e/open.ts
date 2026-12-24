import type { Page } from '@playwright/test';

/**
 * Opens a page and waits until its buttons work. A quiet network is not enough: on a
 * slow computer the scripts can still be starting, and a click before that is lost.
 */
export async function open(page: Page, path: string) {
	await page.goto(path, { waitUntil: 'networkidle' });
	// Added by a script in the top bar when the page starts (see marker.svelte.ts)
	await page.locator('.topbar fieldset[data-marker]').waitFor({ state: 'attached' });
}
