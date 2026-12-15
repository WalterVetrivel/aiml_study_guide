import type { SearchEntry } from './types';

const KIND_WEIGHT: Record<SearchEntry['kind'], number> = {
	topic: 40,
	page: 30,
	section: 20,
	term: 10
};

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^\p{L}\p{N}*\s]/gu, ' ');

/**
 * Every word of the query must start a word in the title, context or keywords.
 * Title matches rank first, then whole-title prefix matches, then by kind.
 */
export function rank(entries: SearchEntry[], query: string, limit = 20): SearchEntry[] {
	const words = norm(query).split(/\s+/).filter(Boolean);
	if (!words.length) return [];
	const scored: { e: SearchEntry; score: number }[] = [];
	for (const e of entries) {
		const title = norm(e.title);
		const titleWords = title.split(/\s+/);
		const rest = norm(`${e.context} ${e.keywords ?? ''}`).split(/\s+/);
		let score = KIND_WEIGHT[e.kind];
		let ok = true;
		for (const w of words) {
			if (titleWords.some((t) => t.startsWith(w))) score += 100;
			else if (rest.some((t) => t.startsWith(w))) score += 25;
			else if (title.includes(w)) score += 15;
			else {
				ok = false;
				break;
			}
		}
		if (!ok) continue;
		if (title.startsWith(norm(query).trim())) score += 50;
		scored.push({ e, score });
	}
	return scored
		.sort((a, b) => b.score - a.score || a.e.title.length - b.e.title.length)
		.slice(0, limit)
		.map((s) => s.e);
}
