/** The sections of every topic in a unit, for the unit page. Read when the site is built. */
import { topicPath, topicsForUnit } from './nav';
import { pageSections, type Section } from '#lib/search/sections';

const sources = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** Topic id to its sections, in page order */
export function unitSections(unit: number): Record<string, Section[]> {
	return Object.fromEntries(
		topicsForUnit(unit).map((topic) => [
			topic.id,
			pageSections(sources[`/src/routes${topicPath(topic)}/+page.svx`] ?? '')
		])
	);
}
