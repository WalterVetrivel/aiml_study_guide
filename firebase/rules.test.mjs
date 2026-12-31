/**
 * Checks firestore.rules in Google's database emulator. Run it with `npm test` in this folder.
 * It needs Java 21, and no Firebase project or login. Every person here is made up.
 */
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import {
	assertFails,
	assertSucceeds,
	initializeTestEnvironment
} from '@firebase/rules-unit-testing';
import {
	collection,
	deleteDoc,
	doc,
	getDoc,
	getDocs,
	query,
	serverTimestamp,
	setDoc,
	setLogLevel,
	updateDoc,
	where
} from 'firebase/firestore';

setLogLevel('silent');

const env = await initializeTestEnvironment({
	projectId: 'demo-study-guide',
	firestore: {
		rules: readFileSync(new URL('firestore.rules', import.meta.url), 'utf8'),
		host: '127.0.0.1',
		port: 8085
	}
});

/** What Google says about a person who signed in */
const token = (email, changes = {}) => ({
	email,
	email_verified: true,
	name: `Name of ${email.split('@')[0].toLowerCase()}`,
	firebase: { sign_in_provider: 'google.com' },
	...changes
});
const signedIn = (uid, email, changes) =>
	env.authenticatedContext(uid, token(email, changes)).firestore();

const student = signedIn('student', 'student@kiot.ac.in');
const classmate = signedIn('classmate', 'classmate@kiot.ac.in');
const newcomer = signedIn('newcomer', 'newcomer@kiot.ac.in');
// Google may give capitals, and the teachers list is in lower case
const teacher = signedIn('teacher', 'Teacher@kiot.ac.in');
const guest = env.unauthenticatedContext().firestore();

/** A correct new record, with changes to make it wrong */
const record = (who, changes = {}) => ({
	name: `Name of ${who}`,
	email: `${who}@kiot.ac.in`,
	batch: 2025,
	dept: 'CSE',
	section: 'A',
	topics: {},
	attempts: [],
	quizzes: [],
	earned: {},
	stars: {},
	version: 1,
	joinedAt: serverTimestamp(),
	updatedAt: serverTimestamp(),
	...changes
});
const pages = (changes = {}) => ({
	visited: ['/'],
	pats: 0,
	updatedAt: serverTimestamp(),
	...changes
});

before(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled((context) =>
		setDoc(doc(context.firestore(), 'teachers/teacher@kiot.ac.in'), {
			name: 'Teacher',
			dept: 'CSE',
			sections: ['A']
		})
	);
	await setDoc(doc(student, 'students/student'), record('student'));
	await setDoc(doc(classmate, 'students/classmate'), record('classmate'));
	await setDoc(doc(student, 'students/student/private/pages'), pages());
});
after(() => env.cleanup());

const allowed = (name, action) => test(`allowed: ${name}`, () => assertSucceeds(action()));
const refused = (name, action) => test(`refused: ${name}`, () => assertFails(action()));

// Who gets in
refused('a guest reads a record', () => getDoc(doc(guest, 'students/student')));
for (const [name, email, changes] of [
	['a Gmail account', 'someone@gmail.com'],
	['a domain that starts like the college', 'someone@kiot.ac.in.example.com'],
	['a domain that ends like the college', 'someone@notkiot.ac.in'],
	['a subdomain of the college', 'someone@mail.kiot.ac.in'],
	['an unverified address', 'someone@kiot.ac.in', { email_verified: false }],
	['a password account', 'someone@kiot.ac.in', { firebase: { sign_in_provider: 'password' } }]
])
	refused(`${name} creates a record`, () =>
		setDoc(
			doc(signedIn('someone', email, changes), 'students/someone'),
			record('someone', { email })
		)
	);

// A new record
refused('a student creates a record for someone else', () =>
	setDoc(doc(student, 'students/other'), record('student'))
);
for (const [name, changes] of [
	['a false name', { name: 'Someone else' }],
	['another person’s email', { email: 'student@kiot.ac.in' }],
	['an extra field', { teacher: true }],
	['an unknown department', { dept: 'ECE' }],
	['a section that is not one letter', { section: 'AA' }],
	['a batch that is text', { batch: '2025' }],
	['a batch far in the past', { batch: 1999 }],
	['more than 200 attempts', { attempts: Array(201).fill(1) }],
	['a made-up time', { updatedAt: new Date(0) }],
	['a made-up joining time', { joinedAt: new Date(0) }],
	['another version', { version: 2 }]
])
	refused(`a new record with ${name}`, () =>
		setDoc(doc(newcomer, 'students/newcomer'), record('newcomer', changes))
	);
refused('a new record with a missing field', () => {
	const short = record('newcomer');
	delete short.stars;
	return setDoc(doc(newcomer, 'students/newcomer'), short);
});
for (const dept of ['CSE', 'IT', 'CSBS'])
	allowed(`a new record in ${dept}`, () => {
		const who = `new-${dept.toLowerCase()}`;
		const db = signedIn(who, `${who}@kiot.ac.in`);
		return setDoc(doc(db, `students/${who}`), record(who, { dept, section: 'B' }));
	});

// What a student can do
allowed('a student reads their record', () => getDoc(doc(student, 'students/student')));
refused('a student reads a classmate', () => getDoc(doc(student, 'students/classmate')));
refused('a student lists students', () => getDocs(collection(student, 'students')));
refused('a student searches their own section', () =>
	getDocs(query(collection(student, 'students'), where('section', '==', 'A')))
);
allowed('a student saves progress', () =>
	updateDoc(doc(student, 'students/student'), {
		topics: { t01: { score: 5, total: 6 } },
		updatedAt: serverTimestamp()
	})
);
for (const [name, changes] of [
	['moves to another section', { section: 'B' }],
	['changes batch', { batch: 2024 }],
	['changes name', { name: 'Someone else' }],
	['changes email', { email: 'classmate@kiot.ac.in' }]
])
	refused(`a student ${name}`, () =>
		updateDoc(doc(student, 'students/student'), { ...changes, updatedAt: serverTimestamp() })
	);
refused('a student changes a classmate', () =>
	updateDoc(doc(student, 'students/classmate'), { topics: {}, updatedAt: serverTimestamp() })
);
refused('a student deletes their record', () => deleteDoc(doc(student, 'students/student')));

// What a teacher can do
allowed('a teacher loads sections of a batch', () =>
	getDocs(
		query(
			collection(teacher, 'students'),
			where('batch', '==', 2025),
			where('dept', '==', 'CSE'),
			where('section', 'in', ['A', 'B'])
		)
	)
);
allowed('a teacher corrects a section', () =>
	updateDoc(doc(teacher, 'students/student'), { section: 'D' })
);
allowed('a student saves progress after being moved', () =>
	updateDoc(doc(student, 'students/student'), {
		topics: { t01: { score: 6, total: 6 } },
		updatedAt: serverTimestamp()
	})
);
refused('a teacher sets a wrong section', () =>
	updateDoc(doc(teacher, 'students/student'), { section: '??' })
);
refused('a teacher changes a score', () =>
	updateDoc(doc(teacher, 'students/student'), { topics: {} })
);
refused('a teacher deletes a student', () => deleteDoc(doc(teacher, 'students/student')));
refused('a teacher creates a student record', () =>
	setDoc(doc(teacher, 'students/teacher'), record('teacher', { email: 'teacher@kiot.ac.in' }))
);

// Pages opened are for the student alone
const list = 'students/student/private/pages';
allowed('a student reads their pages', () => getDoc(doc(student, list)));
allowed('a student saves their pages', () => setDoc(doc(student, list), pages({ pats: 2 })));
refused('a teacher reads a student’s pages', () => getDoc(doc(teacher, list)));
refused('a classmate reads a student’s pages', () => getDoc(doc(classmate, list)));
refused('a student saves more than 300 pages', () =>
	setDoc(doc(student, list), pages({ visited: Array(301).fill('/') }))
);

// The teachers list
allowed('a teacher reads their own entry', () =>
	getDoc(doc(teacher, 'teachers/teacher@kiot.ac.in'))
);
allowed('a student asks if they are a teacher', () =>
	getDoc(doc(student, 'teachers/student@kiot.ac.in'))
);
refused('a student reads a teacher’s entry', () =>
	getDoc(doc(student, 'teachers/teacher@kiot.ac.in'))
);
refused('a student makes themselves a teacher', () =>
	setDoc(doc(student, 'teachers/student@kiot.ac.in'), { name: 'Student' })
);
refused('a teacher adds a teacher', () =>
	setDoc(doc(teacher, 'teachers/classmate@kiot.ac.in'), { name: 'Classmate' })
);
refused('a teacher lists the teachers', () => getDocs(collection(teacher, 'teachers')));
refused('anything outside the known collections', () =>
	setDoc(doc(student, 'other/thing'), { a: 1 })
);
