import { expect, type Page } from '@playwright/test';

const PROJECT = 'demo-study-guide';
const AUTH = 'http://127.0.0.1:9099';
const DATABASE = `http://127.0.0.1:8085`;
const DOCUMENTS = `${DATABASE}/v1/projects/${PROJECT}/databases/(default)/documents`;
// The emulators let this through without the database rules
const owner = { Authorization: 'Bearer owner' };

export interface Person {
	name: string;
	email: string;
}
export const student: Person = { name: 'Asha Example', email: 'student@kiot.ac.in' };
export const teacher: Person = { name: 'Tara Example', email: 'teacher@kiot.ac.in' };

/** Removes every account and record from the emulators */
export async function startEmpty() {
	const cleared = await Promise.all([
		fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE', headers: owner }),
		fetch(`${DATABASE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, {
			method: 'DELETE'
		})
	]);
	if (!cleared.every((r) => r.ok)) throw new Error('The emulators are not running');
}

/** A value, as the database writes it */
function toValue(x: unknown): object {
	if (typeof x === 'string') return { stringValue: x };
	if (typeof x === 'number') return { integerValue: String(x) };
	if (typeof x === 'boolean') return { booleanValue: x };
	if (Array.isArray(x)) return { arrayValue: { values: x.map(toValue) } };
	return { mapValue: toFields(x as object) };
}
const toFields = (x: object) => ({
	fields: Object.fromEntries(Object.entries(x).map(([key, value]) => [key, toValue(value)]))
});

async function add(collection: string, id: string, data: object) {
	const made = await fetch(`${DOCUMENTS}/${collection}?documentId=${id}`, {
		method: 'POST',
		headers: owner,
		body: JSON.stringify(toFields(data))
	});
	if (!made.ok) throw new Error(await made.text());
}

export const addTeacher = ({ email }: Person, teaches = {}) => add('teachers', email, teaches);
export const addStudent = (id: string, record: object) => add('students', id, record);

/** The records of the students, as the database keeps them */
export async function records() {
	const list = (await (await fetch(`${DOCUMENTS}/students`, { headers: owner })).json()) as {
		documents?: { fields: Record<string, Record<string, unknown>> }[];
	};
	return (list.documents ?? []).map((d) => d.fields);
}

/** In place of Google's script, so that these tests need no internet (popup.e2e.ts has the real one) */
const script = `
	window.gapi = {
		load: (name, { callback }) => callback(),
		iframes: {
			Iframe: function () {},
			CROSS_ORIGIN_IFRAMES_FILTER: null,
			getContext: () => ({
				open: (options, opened) => opened({
					restyle: () => Promise.resolve(),
					ping: (done) => { done(); return Promise.resolve(); },
					send: (name, message, answer) => void Promise.resolve([{ webStorageSupport: true }]).then(answer).catch(() => {}),
					register: (name, answer) => { window.answerSignIn = answer; }
				})
			})
		}
	};
	window[new URL(document.currentScript.src).searchParams.get('onload')]();
`;

export async function standIn(page: Page) {
	// Firefox (159 to 162) crashes when a page changes after a script has read this property. Only
	// the accessibility checker reads it, and without it the checker uses the attribute instead.
	if (page.context().browser()?.browserType().name().includes('firefox'))
		await page.addInitScript(() => {
			delete (Element.prototype as Partial<Element>).ariaLabelledByElements;
		});
	await page.route('https://apis.google.com/**', (route) =>
		route.fulfill({ contentType: 'text/javascript', body: script })
	);
	await page
		.context()
		.route('**/emulator/auth/handler**', (route) =>
			route.fulfill({ contentType: 'text/html', body: 'Google' })
		);
}

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Sign in', exact: true });

/** Clicks through to Google's window, and gives it */
export async function openGoogle(page: Page) {
	const opened = page.waitForEvent('popup');
	await dialog(page).getByRole('button', { name: 'Continue with Google' }).click();
	const popup = await opened;
	await popup.waitForURL(/auth\/handler/);
	return popup;
}

/** Chooses an account in Google's window */
export async function choose(page: Page, person: Person) {
	const popup = await openGoogle(page);
	const token = { sub: person.email, email_verified: true, ...person };
	const event = {
		type: 'signInViaPopup',
		eventId: new URL(popup.url()).searchParams.get('eventId'),
		urlResponse: 'http://localhost',
		sessionId: 'test',
		postBody: `id_token=${encodeURIComponent(JSON.stringify(token))}&providerId=google.com`,
		tenantId: null
	};
	await page.evaluate(
		(authEvent) =>
			(window as unknown as { answerSignIn: (e: object) => void }).answerSignIn({ authEvent }),
		event
	);
}

/** Opens a page, goes past the splash screen as a guest, and waits until its buttons work */
export async function visit(page: Page, path = '/about') {
	await page.goto(path);
	await expect(page.locator('.topbar .account')).toBeVisible();
}

export const signInButton = (page: Page) =>
	page.locator('.topbar').getByRole('button', { name: 'Sign in' });
export const accountButton = (page: Page) =>
	page.locator('.topbar').getByRole('button', { name: /^Hi,/ });

export async function fillForm(page: Page) {
	const form = page.getByRole('dialog', { name: 'One last step' });
	await form.getByRole('radio', { name: 'CSE' }).check();
	await form.getByRole('group', { name: 'Batch' }).getByRole('radio').first().check();
	await form.getByRole('radio', { name: 'B', exact: true }).check();
	await form.getByRole('button', { name: 'Save and continue' }).click();
	await expect(form).toBeHidden();
}
