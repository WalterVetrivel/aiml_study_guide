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
	connectFirestoreEmulator,
	doc,
	getDoc,
	getFirestore,
	serverTimestamp,
	setDoc
} from 'firebase/firestore/lite';
import { DOMAIN, toPlace, type Place } from './college';
import { emulator, firebaseConfig } from './config';
import { SignInError } from './errors';

export interface Account {
	uid: string;
	name: string;
	email: string;
	teacher: boolean;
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
	if (teacher.exists()) return { uid, name, email, teacher: true };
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

export const leave = () => signOut(start());
