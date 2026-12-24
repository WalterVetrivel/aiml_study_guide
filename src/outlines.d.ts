declare module 'virtual:outlines' {
	/** Route id, such as /unit-1/informed-search, to the outline of its page */
	export const outlines: Record<string, PageOutline | undefined>;
}
