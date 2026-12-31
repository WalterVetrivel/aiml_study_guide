/**
 * PROTOTYPE ONLY. Who is signed in. The real site would ask Firebase. Here the accounts are
 * made up, and everything stays in this browser.
 */
import { fold, merge, type Progress } from '#lib/teacher/merge';
import { sampleProgress } from '#lib/teacher/data';
import { attempts } from './attempts.svelte';
import { progress } from './games.svelte';
import { reading } from './reading.svelte';
import { readSaved, writeSaved } from './saved';
import { student } from './student.svelte';
import { study } from './study.svelte';

export const DOMAIN = '@kiot.ac.in';
export type Dept = 'CSE' | 'IT' | 'CSBS';
export const sectionsOf: Record<Dept, string[]> = {
	CSE: ['A', 'B', 'C'],
	IT: ['A', 'B'],
	CSBS: ['A']
};

/** The year in which a batch joined. Unlike the year of study, it never goes out of date. */
export type Batch = number;
/** The batches at the college now, newest first. The real site would work them out from the date. */
export const batches: Batch[] = [2026, 2025, 2024, 2023];
/** The batch that has the subject now, in its second year */
export const COURSE_BATCH: Batch = 2025;
/** For example "2025-29" */
export const batchName = (b: Batch) => `${b}-${String(b + 4).slice(2)}`;

export interface User {
	name: string;
	email: string;
	teacher?: boolean;
	dept?: Dept;
	section?: string;
	batch?: Batch;
}

export const samples: (User & { about: string })[] = [
	{ name: 'Anitha R', email: 'anitha.r@kiot.ac.in', about: 'A student signing in for the first time' },
	{ name: 'Karthik S', email: 'karthik.s@kiot.ac.in', dept: 'CSE', section: 'A', batch: COURSE_BATCH, about: 'A student who has signed in before' },
	{ name: 'Walter Vetrivel S', email: 'teacher@kiot.ac.in', teacher: true, about: 'On the teacher list, for CSE A' },
	{ name: 'Priya M', email: 'priya.m@gmail.com', about: 'Not a college account' }
];

interface Account { batch?: Batch; dept?: Dept; section?: string; saved?: Progress }
type Step = 'accounts' | 'details' | 'guest' | null;

const local = (): Progress => fold({ study: readSaved('study'), attempts: readSaved('quiz-attempts'), games: readSaved('games') });
function store(p: Progress | undefined) {
	writeSaved('study', p?.study);
	writeSaved('quiz-attempts', p?.attempts);
	writeSaved('games', p?.games);
	writeSaved('last-topic', undefined);
	attempts.load(); progress.load(); study.load(); reading.load();
}

class Session {
	user = $state.raw<User | null>(null);
	accounts = $state.raw<Record<string, Account>>({});
	ready = $state(false);
	/** Chose to go on without signing in. Asked once in each browser. */
	guest = $state(false);
	step = $state<Step>(null);
	/** The account that is being signed in, until the form is done */
	pending = $state.raw<User | null>(null);
	/** This browser has progress that may belong to someone else */
	found = $state(false);
	error = $state('');
	#after: (() => void) | undefined;

	load() {
		if (this.ready) return;
		this.accounts = (readSaved('proto-accounts') as Record<string, Account>) ?? {};
		this.guest = readSaved('proto-guest') === true;
		const email = readSaved('proto-user');
		const user = samples.find((s) => s.email === email);
		if (user) this.user = { ...user, ...this.#place(user) };
		this.ready = true;
	}

	#place = (u: User) => {
		const a = this.accounts[u.email];
		return { dept: a?.dept ?? u.dept, section: a?.section ?? u.section, batch: a?.batch ?? u.batch };
	};
	#keep(email: string, change: Account) {
		this.accounts = { ...this.accounts, [email]: { ...this.accounts[email], ...change } };
		writeSaved('proto-accounts', this.accounts);
	}

	open() { this.error = ''; this.step = 'accounts'; }
	/** Tells a guest once what signing in is for, then goes on */
	asGuest(then: () => void) {
		if (this.user || this.guest) return then();
		this.#after = then;
		this.step = 'guest';
	}
	stayGuest() {
		this.guest = true; writeSaved('proto-guest', true);
		this.step = null; this.#after?.(); this.#after = undefined;
	}
	close() { this.step = null; this.pending = null; this.error = ''; }

	choose(user: User) {
		if (!user.email.endsWith(DOMAIN)) {
			this.error = `${user.email} is not a college account. Choose the one that ends in ${DOMAIN}.`;
			return;
		}
		this.error = '';
		this.pending = { ...user, ...this.#place(user) };
		this.found = !user.teacher && (attempts.list.length > 0 || study.cleared.size > 0 || progress.any);
		if (user.teacher || (this.pending.dept && this.pending.batch && !this.found)) this.finish(false);
		else this.step = 'details';
	}

	finish(add: boolean, dept = this.pending?.dept, section = this.pending?.section, batch = this.pending?.batch) {
		const user = this.pending;
		if (!user) return;
		if (!user.teacher) {
			const cloud = this.accounts[user.email]?.saved ?? (user.email.startsWith('karthik') ? sampleProgress() : undefined);
			// The pages opened a moment ago are not worth a question
			const mine = local();
			store(add && cloud ? merge(cloud, mine) : add ? mine : (cloud ?? fold({})));
			this.#keep(user.email, { dept, section, batch });
		}
		this.user = { ...user, dept, section, batch };
		writeSaved('proto-user', user.email);
		student.rename(user.name.replace(/ \w$/, '').split(' ')[0]);
		this.close();
	}

	move(email: string, dept: Dept, section: string, batch: Batch) {
		this.#keep(email, { dept, section, batch });
		if (this.user?.email === email) this.user = { ...this.user, dept, section, batch };
	}

	/** Progress goes with the account, so that the next student on a lab computer starts clean */
	signOut() {
		if (this.user && !this.user.teacher) this.#keep(this.user.email, { saved: local() });
		if (!this.user?.teacher) store(undefined);
		this.user = null;
		writeSaved('proto-user', undefined);
		student.rename('');
	}

	/** The students of this prototype, for the dashboard */
	get live(): { user: User; saved: Progress }[] {
		return samples.filter((s) => !s.teacher && this.accounts[s.email]?.dept).map((s) => ({
			user: { ...s, ...this.#place(s) },
			saved: this.user?.email === s.email ? local() : fold(this.accounts[s.email].saved ?? {})
		}));
	}
}
export const session = new Session();
