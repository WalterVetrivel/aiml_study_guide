/**
 * Who is signed in. The account is remembered in this browser, so pages never wait for
 * Firebase. If Firebase cannot be reached, only signing in is affected.
 */
import { signIn } from '#lib/account/config';
import { toPlace, type Place } from '#lib/account/college';
import { messageFor, problemOf, SignInError } from '#lib/account/errors';
import type { Account } from '#lib/account/firebase';
import { readSaved, writeSaved } from './saved';
import { student } from './student.svelte';

const KEY = 'account';
const TIME_LIMIT = 15_000;

/** guest: what signing in is for. google: before Google's window. details: the one-time form. */
type Step = 'guest' | 'google' | 'details' | null;

/** Checks what this browser remembers */
export function toAccount(saved: unknown): Account | null {
	const { uid, name, email, teacher, place } = (saved ?? {}) as {
		[K in keyof Account]?: unknown;
	};
	if (![uid, name, email].every((x) => typeof x === 'string' && x)) return null;
	const account = { uid, name, email, teacher: teacher === true } as Account;
	if (account.teacher) return account;
	const known = toPlace(place);
	return known ? { ...account, place: known } : null;
}

/** Fails when the work takes too long. The work itself cannot be stopped. */
function inTime<T>(work: Promise<T>): Promise<T> {
	let timer: ReturnType<typeof setTimeout>;
	const late = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new SignInError('network')), TIME_LIMIT);
	});
	return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

const firebase = () => import('#lib/account/firebase');

class Session {
	/** Sign-in is part of this site, in this browser */
	enabled = $state(false);
	/** False until the page has hydrated, because the built page cannot know what was saved */
	ready = $state(false);
	user = $state.raw<Account | null>(null);
	/** Chose to go on without signing in. Asked once in each browser. */
	guest = $state(false);

	step = $state<Step>(null);
	/** The account that is being signed in, until the form is done */
	pending = $state.raw<Account | null>(null);
	/** What it is waiting for */
	busy = $state<'code' | 'google' | 'record' | null>(null);
	error = $state('');
	/** Google's window has been open for a while, or it never opened */
	slow = $state(false);
	#after: (() => void) | undefined;
	/** Changes when the reader closes the dialog, so that an answer that comes later is ignored */
	#attempt = 0;
	#checked = false;

	/** Runs again when another tab changes something */
	load() {
		if (signIn !== 'off' && !this.ready) {
			if (location.hash === '#pilot') writeSaved('pilot', true);
			// Inside a page of another site, a reader cannot see whom they are signing in for
			this.enabled = window.top === window && (signIn === 'on' || readSaved('pilot') === true);
		}
		if (this.enabled) {
			this.guest = readSaved('guest') === true;
			this.user = toAccount(readSaved(KEY));
			if (this.user && !this.#checked) void this.#check();
		}
		this.ready = true;
	}

	/** The account may have been changed or removed since the last visit */
	async #check() {
		this.#checked = true;
		const before = this.user;
		try {
			const account = await inTime(firebase().then(({ current }) => current()));
			if (this.user !== before) return;
			if (account?.uid === before?.uid && (account?.teacher || account?.place)) {
				this.#keep(account);
			} else this.signOut();
		} catch (error) {
			const gone = ['account', 'disabled'].includes(problemOf(error));
			if (gone && this.user === before) this.signOut();
			// Otherwise Firebase cannot be reached, and the reader goes on as before
		}
	}

	#keep(account: Account) {
		this.user = account;
		writeSaved(KEY, account);
	}

	#forget() {
		this.user = null;
		writeSaved(KEY, undefined);
		student.rename('');
	}

	/** Shows the way to Google, and gets its code ready so that the window opens at once */
	open() {
		this.error = '';
		this.step = 'google';
		this.#prepare();
	}

	#prepare() {
		const attempt = ++this.#attempt;
		this.busy = 'code';
		inTime(firebase()).then(
			({ prepare }) => {
				prepare();
				if (attempt === this.#attempt) this.busy = null;
			},
			(error: unknown) => this.#fail(attempt, error)
		);
	}

	#fail(attempt: number, error: unknown) {
		if (attempt !== this.#attempt) return;
		this.busy = null;
		this.slow = false;
		this.error = messageFor(error);
	}

	/** Opens Google's window, then the record of the student */
	async google() {
		if (this.busy && !this.slow) return;
		const attempt = ++this.#attempt;
		this.error = '';
		this.slow = false;
		this.busy = 'google';
		// The reader may still be typing a password there, so this only offers another try
		const timer = setTimeout(() => {
			if (attempt === this.#attempt && this.busy === 'google') this.slow = true;
		}, TIME_LIMIT);
		try {
			const { chooseAccount, open } = await inTime(firebase());
			const user = await chooseAccount();
			if (attempt !== this.#attempt) return void this.#undo();
			this.slow = false;
			this.busy = 'record';
			const account = await inTime(open(user));
			if (attempt !== this.#attempt) return void this.#undo();
			this.busy = null;
			if (account.teacher || account.place) return this.#enter(account);
			this.pending = account;
			this.step = 'details';
		} catch (error) {
			this.#fail(attempt, error);
		} finally {
			clearTimeout(timer);
		}
	}

	/** The one-time form is filled in */
	async register(place: Place) {
		const { pending } = this;
		if (!pending || this.busy) return;
		const attempt = ++this.#attempt;
		this.error = '';
		this.busy = 'record';
		try {
			await inTime(firebase().then(({ register }) => register(place)));
			if (attempt !== this.#attempt) return;
			this.busy = null;
			this.#enter({ ...pending, place });
		} catch (error) {
			this.#fail(attempt, error);
		}
	}

	#enter(account: Account) {
		this.#checked = true;
		this.#keep(account);
		student.rename(account.name.split(' ')[0]);
		this.pending = null;
		this.step = null;
	}

	/** Signs out of Firebase in the background */
	#undo() {
		firebase()
			.then(({ leave }) => leave())
			.catch(() => {});
	}

	/** Closing the dialog before the end leaves nobody signed in */
	close() {
		if (this.pending || this.busy === 'record') this.#undo();
		this.#attempt++;
		this.step = null;
		this.pending = null;
		this.busy = null;
		this.slow = false;
		this.error = '';
	}

	/** Tells a guest once what signing in is for, then goes on */
	asGuest(then: () => void) {
		if (!this.enabled || this.user || this.guest) return then();
		this.#after = then;
		this.step = 'guest';
	}

	stayGuest() {
		this.guest = true;
		writeSaved('guest', true);
		this.close();
		this.#after?.();
		this.#after = undefined;
	}

	signOut() {
		this.#undo();
		this.#forget();
	}
}

export const session = new Session();
