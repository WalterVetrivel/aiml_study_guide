/** Finds the topic pages, in other units, that also use a glossary term. Read when the site is built. */
import { glossary, type GlossaryTerm } from './glossary';
import { readyTopics, topicPath, type Topic } from './nav';

const sources = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** A page that only names a term in passing does not count */
const ENOUGH = 3;

/** Words that mean something else, or nothing special, in the other units */
const ORDINARY = new Set([
	'agent',
	'boosting-margin',
	'feature',
	'independence',
	'label',
	'likelihood',
	'margin',
	'model',
	'normalisation',
	'pruning',
	'recall',
	'support'
]);

/** The text of a page, without its settings, code and the names of components */
const textOf = (source: string) =>
	source
		.replace(/^---[\s\S]*?\n---/, '')
		.replace(/<script[\s\S]*?<\/script>/g, '')
		.replace(/<[^>]+>/g, ' ');

/** "Machine learning (ML)" is "machine learning" in a sentence */
const nameOf = (g: GlossaryTerm) =>
	g.term.replace(/ \(.*/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function uses(g: GlossaryTerm, topic: Topic): number {
	const source = sources[`/src/routes${topicPath(topic)}/+page.svx`] ?? '';
	if (source.includes(`<Term id="${g.id}"`)) return Infinity;
	if (ORDINARY.has(g.id)) return 0;
	return textOf(source).match(new RegExp(`\\b${nameOf(g)}s?\\b`, 'gi'))?.length ?? 0;
}

/** Term id to the ids of the topics that use it most, one for each other unit */
export function glossaryUses(): Record<string, string[]> {
	const found: Record<string, string[]> = {};
	for (const g of glossary) {
		const home = Number(/^\/unit-(\d)/.exec(g.taught ?? '')?.[1]);
		const most = new Map<number, { topic: Topic; count: number }>();
		for (const topic of readyTopics()) {
			if (topic.unit === home) continue;
			const count = uses(g, topic);
			if (count >= ENOUGH && count > (most.get(topic.unit)?.count ?? 0))
				most.set(topic.unit, { topic, count });
		}
		if (most.size) found[g.id] = [...most.values()].map(({ topic }) => topic.id);
	}
	return found;
}
