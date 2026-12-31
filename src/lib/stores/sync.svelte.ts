/**
 * Keeps the progress in this browser and in the account of the student the same. The
 * browser always has its own copy, so nothing here is waited for, and a change that
 * could not be sent stays marked and is sent later.
 */
import type { Account } from '#lib/account/firebase';
import type { Place } from '#lib/account/college';
import { inTime, problemOf } from '#lib/account/errors';
import { listen, type Change } from './changes';
import { everything, replaceEverything } from './everything';
import { merge, type Everything } from './merge';
import { readSaved, writeSaved } from './saved';

const KEY = 'waiting';
/** After a score, so that several changes go together */
const SOON = 3_000;
/** Between two times that only opened pages are sent */
const PAGES = 120_000;
const RETRY = 30_000;
/** The longest wait between tries, and how old the copy gets before it is read again */
const LONG = 600_000;

/** The part of the record that changes, as the database has it */
export interface Sheet {
	topics?: unknown;
	quizzes?: unknown;
	earned?: unknown;
	attempts?: unknown;
	stars?: unknown;
	visited?: unknown;
	pats?: unknown;
}

export const fromSheet = ({ attempts, stars, ...study }: Sheet): Everything =>
	everything((key) => ({ study, 'quiz-attempts': attempts, games: { stars } })[key]);

export const toSheet = ({ study, attempts, games }: Everything) => ({
	topics: study.topics,
	quizzes: study.quizzes,
	earned: study.earned,
	attempts,
	stars: games.stars,
	visited: study.visited,
	pats: study.pats
});

interface Events {
	/** The account was removed, or signed out somewhere else */
	ongone: () => void;
	/** A teacher corrected the batch, department or section */
	onplace: (place: Place) => void;
}

class Sync {
	/** What was not sent yet, also after the page is closed and opened */
	waiting = $state<Change | null>(null);
	/** The last try did not work */
	failed = $state(false);

	#account: Account | undefined;
	#events: Events | undefined;
	#stop: AbortController | undefined;
	#timer: ReturnType<typeof setTimeout> | undefined;
	/** When the timer goes off */
	#due = Infinity;
	#failures = 0;
	#last = 0;
	#running: Promise<boolean> | undefined;
	/** Counts the changes, to see if there was one while the last was sent */
	#changes = 0;

	/** Runs again when another tab changes something */
	start(account: Account, events: Events) {
		const saved = readSaved(KEY);
		this.waiting = saved === 'scores' || saved === 'pages' ? saved : null;
		if (this.#account?.uid === account.uid) return;
		this.stop();
		this.#account = account;
		this.#events = events;
		listen((change) => this.#changed(change));
		this.#stop = new AbortController();
		const { signal } = this.#stop;
		addEventListener('online', () => void this.run(), { signal });
		document.addEventListener(
			'visibilitychange',
			() => {
				if (!document.hidden && Date.now() - this.#last > LONG) void this.run();
			},
			{ signal }
		);
		void this.run();
	}

	stop() {
		listen(undefined);
		this.#stop?.abort();
		clearTimeout(this.#timer);
		this.#due = Infinity;
		this.#account = undefined;
		this.#running = undefined;
		this.#failures = this.#last = 0;
		this.waiting = null;
		this.failed = false;
	}

	#changed(change: Change) {
		this.#changes++;
		this.#mark(this.waiting === 'scores' ? 'scores' : change);
		// After a failure the next try has its time already
		if (this.#failures) return;
		this.#plan(change === 'scores' ? SOON : Math.max(SOON, this.#last + PAGES - Date.now()));
	}

	#mark(waiting: Change | null) {
		this.waiting = waiting;
		writeSaved(KEY, waiting ?? undefined);
	}

	#plan(wait: number) {
		const due = Date.now() + wait;
		if (due >= this.#due) return;
		clearTimeout(this.#timer);
		this.#due = due;
		this.#timer = setTimeout(() => void this.run(), wait);
	}

	/** Puts both copies together now. Says if it worked. */
	run(): Promise<boolean> {
		if (!this.#account) return Promise.resolve(false);
		clearTimeout(this.#timer);
		this.#due = Infinity;
		return (this.#running ??= this.#exchange(this.#account));
	}

	async #exchange(account: Account) {
		const changes = this.#changes;
		const isOver = () => this.#account !== account;
		try {
			let both = everything();
			const { exchange } = await inTime(import('#lib/account/firebase'));
			if (isOver()) return false;
			const place = await inTime(
				exchange(account, (theirs) => {
					both = merge(everything(), fromSheet(theirs));
					return toSheet(both);
				})
			);
			if (isOver()) return false;
			this.#running = undefined;
			this.#failures = 0;
			this.#last = Date.now();
			this.failed = false;
			// A quiz may have been finished in the meantime
			const now = everything();
			const next = merge(now, both);
			if (JSON.stringify(next) !== JSON.stringify(now)) replaceEverything(next);
			if (changes === this.#changes) this.#mark(null);
			else this.#plan(SOON);
			if (place) this.#events?.onplace(place);
			return true;
		} catch (error) {
			if (isOver()) return false;
			this.#running = undefined;
			if (['gone', 'disabled'].includes(problemOf(error))) {
				this.#events?.ongone();
				return false;
			}
			this.failed = true;
			this.#plan(Math.min(RETRY * 2 ** this.#failures++, LONG));
			return false;
		}
	}
}

export const sync = new Sync();
