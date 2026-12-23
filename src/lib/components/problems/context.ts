/**
 * Worked examples are shown on topic pages and on the worked problems pages.
 * A problems page calls showAsProblems(), so that each example hides its
 * solution at first and also shows the data that the topic page has elsewhere.
 */
import { getContext, setContext } from 'svelte';

const KEY = Symbol('problems');

export const showAsProblems = () => setContext(KEY, true);
export const isProblem = () => getContext<true | undefined>(KEY) ?? false;
