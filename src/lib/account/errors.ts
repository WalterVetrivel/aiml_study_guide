/** What a failed sign-in tells the reader */
import { DOMAIN } from './college';

export type Problem = 'account' | 'blocked' | 'closed' | 'disabled' | 'gone' | 'network';

export class SignInError extends Error {
	constructor(
		readonly problem: Problem,
		readonly email = ''
	) {
		super(problem);
	}
}

/** The kind of problem in an error of Firebase, or of the browser */
export function problemOf(error: unknown): Problem {
	if (error instanceof SignInError) return error.problem;
	const { code } = (error ?? {}) as { code?: unknown };
	switch (code) {
		case 'auth/popup-blocked':
			return 'blocked';
		case 'auth/popup-closed-by-user':
		case 'auth/cancelled-popup-request':
		case 'auth/user-cancelled':
			return 'closed';
		case 'auth/user-disabled':
			return 'disabled';
		// The account was removed
		case 'auth/user-not-found':
		case 'auth/user-token-expired':
			return 'gone';
		case 'auth/admin-restricted-operation':
		case 'permission-denied':
			return 'account';
		default:
			return 'network';
	}
}

export function messageFor(error: unknown): string {
	switch (problemOf(error)) {
		case 'closed':
			return '';
		case 'blocked':
			return 'Your browser blocked the Google window. Allow pop-ups for this site, usually from the end of the address bar, and try again.';
		case 'account': {
			const email = error instanceof SignInError ? error.email : '';
			return `${email || 'That account'} cannot be used here. Choose the college account that ends in ${DOMAIN}.`;
		}
		case 'disabled':
			return 'This account has been switched off. Ask your teacher about it.';
		case 'gone':
			return 'You are signed out. Sign in again.';
		case 'network':
			return 'We could not reach the sign-in service. Try again, or continue without signing in. The rest of the guide works as usual.';
	}
}

export const TIME_LIMIT = 15_000;

/** Fails when the work takes too long. The work itself cannot be stopped. */
export function inTime<T>(work: Promise<T>, limit = TIME_LIMIT): Promise<T> {
	let timer: ReturnType<typeof setTimeout>;
	const late = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new SignInError('network')), limit);
	});
	return Promise.race([work, late]).finally(() => clearTimeout(timer));
}
