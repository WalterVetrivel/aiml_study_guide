/** The glossary with its topics, filtered and put in groups. Pure, so it is unit tested. */
import { glossary, type GlossaryTerm } from './glossary';
import { topicById, topicPath, topics, units, type Topic } from './nav';

export type GroupBy = 'letter' | 'unit';

export interface Entry extends GlossaryTerm {
	/** The topic that teaches the term */
	topic?: Topic;
	/** Topics in other units that use it */
	also: Topic[];
	/** Every unit it belongs to */
	units: number[];
}

export interface Group {
	/** The id of its heading on the page */
	id: string;
	/** What the index shows: a letter or a unit number */
	short: string;
	title: string;
	/** The colours of the unit */
	accent?: string;
	entries: Entry[];
}

/** The letter that a term is listed under: "ε-greedy strategy" is said "epsilon-greedy" */
export const letterOf = (term: string) =>
	term.charAt(0).replace('ε', 'e').normalize('NFD').charAt(0).toUpperCase();

export function toEntries(uses: Record<string, string[]>): Entry[] {
	return glossary
		.map((g) => {
			const page = g.taught?.split('#')[0];
			const topic = topics.find((t) => topicPath(t) === page && t.status === 'ready');
			const also = (uses[g.id] ?? []).flatMap((id) => topicById(id) ?? []);
			const all = [topic, ...also].flatMap((t) => t?.unit ?? []);
			return { ...g, topic, also, units: [...new Set(all)] };
		})
		.sort(
			(a, b) => letterOf(a.term).localeCompare(letterOf(b.term)) || a.term.localeCompare(b.term)
		);
}

/** The terms with the words in their name or meaning, from one unit, or from every unit with 0 */
export function find(entries: Entry[], words: string, unit: number): Entry[] {
	const query = words.trim().toLowerCase();
	return entries.filter(
		(g) =>
			(!unit || g.units.includes(unit)) && `${g.term} ${g.definition}`.toLowerCase().includes(query)
	);
}

/** A term that belongs to several units is in the group of each */
export function group(entries: Entry[], by: GroupBy, unit: number): Group[] {
	if (by === 'unit')
		return units
			.filter((u) => !unit || u.number === unit)
			.map((u) => ({
				id: `terms-${u.slug}`,
				short: String(u.number),
				title: `Unit ${u.number}: ${u.title}`,
				accent: u.accent,
				entries: entries.filter((g) => g.units.includes(u.number))
			}))
			.filter((g) => g.entries.length);

	const letters = Map.groupBy(entries, (g) => letterOf(g.term));
	return [...letters].map(([letter, list]) => ({
		id: `letter-${letter.toLowerCase()}`,
		short: letter,
		title: letter,
		entries: list
	}));
}
