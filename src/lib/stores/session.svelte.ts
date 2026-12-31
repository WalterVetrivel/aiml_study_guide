/**
 * Who is signed in. The account is remembered in this browser, so pages never wait for
 * Firebase. If Firebase cannot be reached, only signing in is affected.
 */
import { signIn } from '#lib/account/config';
import { toPlace, toTeaches, type Place } from '#lib/account/college';
import { inTime, messageFor, problemOf, TIME_LIMIT } from '#lib/account/errors';
import type { Account } from '#lib/account/firebase';
import { everything, isWorthAsking, replaceEverything } from './everything';
import { readSaved, writeSaved } from './saved';
import { roster } from '#lib/teacher/roster.svelte';
import { student } from './student.svelte';
import { sync } from './sync.svelte';

const KEY = 'account';
/** The id of the student whose progress is in this browser. A guest's has none. */
const OWNER = 'owner';

/** guest: what signing in is for. google: before Google's window. details: the one-time form, or whose progress
 * this is. leave: signing out would lose something. */
type Step = 'guest' | 'google' | 'details' | 'leave' | null;

/** Checks what this browser remembers */
export function toAccount(saved: unknown): Account | null {
	const { uid, name, email, teacher, teaches, place } = (saved ?? {}) as {
		[K in keyof Account]?: unknown;
	};
	if (![uid, name, email].every((x) => typeof x === 'string' && x)) return null;
	const account = { uid, name, email, teacher: teacher === true } as Account;
	if (account.teacher) return { ...account, teaches: toTeaches(teaches) };
	const known = toPlace(place);
	return known ? { ...account, place: known } : null;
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
	/** This browser has progress of a guest, who may be someone else */
	found = $state(false);
	/** What it is waiting for */
	busy = $state<'code' | 'google' | 'record' | null>(null);
	error = $state('');
	/** Sending the last changes before signing out */
	leaving = $state(false);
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
			this.#follow();
		}
		this.ready = true;
	}

	/** Keeps the progress of a student in step with the account. A teacher's stays in the browser. */
	#follow() {
		const { user } = this;
		// Also when another tab signs out
		if (!user?.teacher) roster.clear();
		if (!user || user.teacher) sync.stop();
		else
			sync.start(user, {
				ongone: () => this.#leave(),
				onplace: (place) => {
					if (this.user && JSON.stringify(place) !== JSON.stringify(this.user.place))
						this.#keep({ ...this.user, place });
				}
			});
		if (user?.teacher && !this.#checked) void this.#check();
	}

	/** The account of a teacher may have been changed or removed since the last visit */
	async #check() {
		this.#checked = true;
		const before = this.user;
		try {
			const account = await inTime(firebase().then(({ current }) => current()));
			if (this.user !== before) return;
			if (account?.uid === before?.uid && account?.teacher) this.#keep(account);
			else this.#leave();
		} catch (error) {
			const gone = ['account', 'disabled', 'gone'].includes(problemOf(error));
			if (gone && this.user === before) this.#leave();
			// Otherwise Firebase cannot be reached, and the reader goes on as before
		}
	}

	#keep(account: Account) {
		this.user = account;
		writeSaved(KEY, account);
	}

	/** Progress goes with the account, so that the next student on this computer starts clean */
	#leave() {
		const { isStudent } = this;
		this.user = null;
		writeSaved(KEY, undefined);
		this.#follow();
		if (isStudent) this.#clean();
		student.rename('');
		this.#undo();
	}

	#clean() {
		replaceEverything(undefined);
		writeSaved(OWNER, undefined);
		writeSaved('waiting', undefined);
	}

	/** Progress is in an account, and not only in this browser */
	get isStudent() {
		return !!this.user && !this.user.teacher;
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
			const mine = !readSaved(OWNER) && isWorthAsking(everything());
			this.found = !account.teacher && mine;
			if (account.teacher || (account.place && !this.found)) return this.#enter(account);
			this.pending = account;
			this.step = 'details';
		} catch (error) {
			this.#fail(attempt, error);
		} finally {
			clearTimeout(timer);
		}
	}

	/** The form is filled in. `mine` is false if the progress in this browser is someone else's. */
	async finish(place: Place, mine: boolean) {
		const { pending } = this;
		if (!pending || this.busy) return;
		const attempt = ++this.#attempt;
		this.error = '';
		this.busy = 'record';
		try {
			if (!pending.place) await inTime(firebase().then(({ register }) => register(place)));
			if (attempt !== this.#attempt) return;
			this.busy = null;
			this.#enter({ ...pending, place }, mine);
		} catch (error) {
			this.#fail(attempt, error);
		}
	}

	#enter(account: Account, add = false) {
		this.#checked = true;
		const owner = readSaved(OWNER);
		if (account.teacher) {
			if (owner) this.#clean();
		} else {
			// One student's progress is never added to the account of another
			if (owner ? owner !== account.uid : !add) this.#clean();
			writeSaved(OWNER, account.uid);
		}
		this.#keep(account);
		student.rename(account.name.split(' ')[0]);
		this.pending = null;
		this.step = null;
		this.#follow();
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

	/** Sends what is waiting first. Says if the reader is signed out. */
	async signOut(anyway = false) {
		if (this.isStudent && sync.waiting && !anyway) {
			this.leaving = true;
			let sent = await sync.run();
			// There was a new score while the last was sent
			if (sent && sync.waiting) sent = await sync.run();
			this.leaving = false;
			if (!sent && this.user && sync.waiting === 'scores') {
				this.step = 'leave';
				return false;
			}
		}
		this.step = null;
		this.#leave();
		return true;
	}
}

export const session = new Session();
