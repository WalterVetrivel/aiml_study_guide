/**
 * The stores say here that they saved something, and sync (sync.svelte.ts) listens when
 * a student is signed in. Pages opened are less urgent than scores.
 */
export type Change = 'scores' | 'pages';

let listener: ((change: Change) => void) | undefined;
export const listen = (to: typeof listener) => void (listener = to);
export const changed = (change: Change) => listener?.(change);
