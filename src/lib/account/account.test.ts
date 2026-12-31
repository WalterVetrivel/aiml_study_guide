import { describe, expect, it } from 'vitest';
import { toAccount } from '../stores/session.svelte';
import { batchesOn, batchName, toPlace } from './college';
import { messageFor, problemOf, SignInError } from './errors';

describe('batches', () => {
	it('has the four batches at the college, and a new one in July', () => {
		expect(batchesOn(new Date(2026, 11, 31)).map(batchName)).toEqual([
			'2026-30',
			'2025-29',
			'2024-28',
			'2023-27'
		]);
		expect(batchesOn(new Date(2027, 5, 30))[0]).toBe(2026);
		expect(batchesOn(new Date(2027, 6, 1))[0]).toBe(2027);
	});
});

describe('what was saved', () => {
	const place = { batch: 2025, dept: 'IT', section: 'A' };
	const student = {
		uid: 'u1',
		name: 'Asha',
		email: 'student@kiot.ac.in',
		teacher: false,
		place
	};

	it('keeps a good place, and refuses the rest', () => {
		expect(toPlace({ ...place, more: 1 })).toEqual(place);
		for (const wrong of [{ batch: '2025' }, { dept: 'toString' }, { section: 'AB' }]) {
			expect(toPlace({ ...place, ...wrong })).toBeUndefined();
		}
		expect(toPlace(null)).toBeUndefined();
	});

	it('knows an account, and refuses a student without a place', () => {
		expect(toAccount(student)).toEqual(student);
		expect(toAccount({ ...student, place: undefined })).toBeNull();
		expect(toAccount({ ...student, teacher: true, place: undefined })?.teacher).toBe(true);
		expect(toAccount({ ...student, email: 5 })).toBeNull();
		expect(toAccount('x')).toBeNull();
	});
});

describe('messages', () => {
	it('says nothing when the reader closed the window', () => {
		expect(messageFor({ code: 'auth/popup-closed-by-user' })).toBe('');
	});
	it('names the account that cannot be used', () => {
		expect(messageFor(new SignInError('account', 'someone@example.com'))).toMatch(/^someone@/);
	});
	it('takes anything unknown as a service that cannot be reached', () => {
		expect(problemOf({ code: 'auth/internal-error' })).toBe('network');
		expect(problemOf(new TypeError('Failed to fetch'))).toBe('network');
		expect(problemOf(undefined)).toBe('network');
	});
});
