export type SearchKind = 'topic' | 'section' | 'term' | 'page';

export interface SearchEntry {
	kind: SearchKind;
	title: string;
	/** Where the entry lives, for example "Unit 1 · Uninformed search" */
	context: string;
	/** Extra words that should match but are not shown */
	keywords?: string;
	/** Root-relative path, with an #anchor for sections and terms */
	path: string;
}
