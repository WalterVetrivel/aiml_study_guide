import { getContext, setContext } from 'svelte';

const KEY = Symbol('heading-prefix');

/** Call this where several parts are on one page, so that their headings have different ids */
export const prefixHeadings = (prefix: string) => setContext(KEY, prefix);

export const headingPrefix = () => getContext<string | undefined>(KEY);
