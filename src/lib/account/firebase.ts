/**
 * The only file that uses Firebase. It is a separate download, so import it with
 * `import()` and only when the reader signs in or is signed in already.
 */
import { initializeApp } from 'firebase/app';
import {
	browserLocalPersistence,
	browserPopupRedirectResolver,
	connectAuthEmulator,
	GoogleAuthProvider,
	indexedDBLocalPersistence,
	initializeAuth,
	signInWithPopup,
	signOut,
	type Auth,
	type User
} from 'firebase/auth';
import {
	collection,
	connectFirestoreEmulator,
	doc,
	getDoc,
	getDocs,
	getFirestore,
	query,
	runTransaction,
	serverTimestamp,
	setDoc,
	updateDoc,
	where
} from 'firebase/firestore/lite';
import { DOMAIN, toPlace, toTeaches, type Dept, type Place } from './college';
import { emulator, firebaseConfig } from './config';
import type { Sheet, toSheet } from '#lib/stores/sync.svelte';
import { SignInError } from './errors';

export interface Account {
	uid: string;
	name: string;
	email: string;
	teacher: boolean;
	/** What the dashboard of a teacher opens on */
	teaches?: { dept: Dept; sections: string[] };
	/** Not known before a student fills in the form */
	place?: Place;
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8085);

let started: Auth | undefined;
/**
 * Phones and Safari open Google's window only if its script is there before the click, so
 * `prepare` loads it. Readers who are signed in already do not need it.
 */
function start(popups = false): Auth {
	if (started) return started;
	started = initializeAuth(app, {
		persistence: [indexedDBLocalPersistence, browserLocalPersistence],
		popupRedirectResolver: popups ? browserPopupRedirectResolver : undefined
	});
	if (emulator) connectAuthEmulator(started, 'http://127.0.0.1:9099', { disableWarnings: true });
	return started;
}

/** Call it before the button that opens Google's window */
export const prepare = () => void start(true);

/** The name and email that Google confirmed, which the database rules compare with the record */
async function claims(user: User) {
	const { claims } = await user.getIdTokenResult();
	return {
		uid: user.uid,
		name: typeof claims.name === 'string' ? claims.name : '',
		email: (user.email ?? '').toLowerCase(),
		verified: user.emailVerified
	};
}

/** Reads the record of a reader who chose an account */
export async function open(user: User): Promise<Account> {
	const { uid, name, email, verified } = await claims(user);
	if (!verified || !name || !email.endsWith(DOMAIN)) {
		await leave();
		throw new SignInError('account', email);
	}
	const teacher = await getDoc(doc(db, 'teachers', email));
	if (teacher.exists())
		return { uid, name, email, teacher: true, teaches: toTeaches(teacher.data()) };
	const record = await getDoc(doc(db, 'students', uid));
	return { uid, name, email, teacher: false, place: toPlace(record.data()) };
}

/** Opens Google's window. Call it from a click, or the browser blocks the window. */
export async function chooseAccount(): Promise<User> {
	const provider = new GoogleAuthProvider();
	provider.setCustomParameters({ hd: DOMAIN.slice(1), prompt: 'select_account' });
	return (await signInWithPopup(start(true), provider, browserPopupRedirectResolver)).user;
}

/** The account that is signed in now. Nothing if it was signed out or removed. */
export async function current(): Promise<Account | undefined> {
	const auth = start();
	await auth.authStateReady();
	return auth.currentUser ? open(auth.currentUser) : undefined;
}

/** The same whatever the order of the names in it is */
const plain = (x: unknown): string =>
	JSON.stringify(x, (_, value: unknown) =>
		typeof value === 'object' && value && !Array.isArray(value)
			? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
			: value
	);

/**
 * Reads the record of the student, puts it together with the progress in this browser,
 * and writes the result if it is different. Two devices cannot overwrite each other.
 */
export async function exchange(
	account: Account,
	combine: (theirs: Sheet) => ReturnType<typeof toSheet>
): Promise<Place | undefined> {
	const auth = start();
	await auth.authStateReady();
	const user = auth.currentUser;
	if (user?.uid !== account.uid) throw new SignInError('gone');
	const { name, email } = await claims(user);
	const record = doc(db, 'students', user.uid);
	const pages = doc(db, 'students', user.uid, 'private', 'pages');
	return runTransaction(db, async (t) => {
		const [old, oldPages] = await Promise.all([t.get(record), t.get(pages)]);
		const { topics, quizzes, earned, attempts, stars, ...rest } = (old.data() ?? {}) as Sheet;
		const { visited, pats } = (oldPages.data() ?? {}) as Sheet;
		const theirs = { topics, quizzes, earned, attempts, stars };
		const next = combine({ ...theirs, visited, pats });
		const scores = {
			topics: next.topics,
			quizzes: next.quizzes,
			earned: next.earned,
			attempts: next.attempts,
			stars: next.stars
		};
		const updatedAt = serverTimestamp();
		if (!old.exists())
			// This browser brings back a record that was lost
			t.set(record, {
				...{ name, email, ...account.place, ...scores, version: 1 },
				joinedAt: updatedAt,
				updatedAt
			});
		else if (plain(scores) !== plain(theirs)) t.update(record, { ...scores, updatedAt });
		const opened = { visited: next.visited, pats: next.pats };
		if (plain(opened) !== plain({ visited, pats })) t.set(pages, { ...opened, updatedAt });
		return toPlace(rest);
	});
}

/** Makes the record of a student, once */
export async function register(place: Place) {
	const user = start().currentUser;
	if (!user) throw new SignInError('network');
	const { uid, name, email } = await claims(user);
	await setDoc(doc(db, 'students', uid), {
		name,
		email,
		...place,
		topics: {},
		attempts: [],
		quizzes: [],
		earned: {},
		stars: {},
		version: 1,
		joinedAt: serverTimestamp(),
		updatedAt: serverTimestamp()
	});
}

/** The records of whole sections, of one batch and department each. Only teachers may read them. */
export async function readSections(places: Place[]) {
	const found = await Promise.all(
		places.map(({ batch, dept, section }) =>
			getDocs(
				query(
					collection(db, 'students'),
					where('batch', '==', batch),
					where('dept', '==', dept),
					where('section', '==', section)
				)
			)
		)
	);
	return found.flatMap(({ docs }) => docs.map((d) => ({ id: d.id, data: d.data() })));
}

/** A teacher corrects where a student belongs */
export const movePlace = (uid: string, { batch, dept, section }: Place) =>
	updateDoc(doc(db, 'students', uid), { batch, dept, section });

export const leave = () => signOut(start());
