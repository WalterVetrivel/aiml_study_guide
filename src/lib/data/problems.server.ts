/** The worked problems of a unit, for the worked problems pages. Read when the site is built. */
import { topicPath, topicsForUnit } from './nav';

const pages = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const examples = import.meta.glob<string>('/src/lib/examples/unit-*/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

export interface Problem {
	/** The name of its file, which is also its id on the page */
	slug: string;
	title: string;
	/** The section of the topic page that shows the same example */
	path: string;
}

export interface ProblemGroup {
	topic: string;
	id: string;
	problems: Problem[];
}

const field = (source: string, name: string) =>
	new RegExp(`^${name}: '(.+)'$`, 'm').exec(source)?.[1].replaceAll("''", "'") ?? '';

/** The problems of each topic, in the order the topic page shows them */
export function unitProblems(unit: number): ProblemGroup[] {
	return topicsForUnit(unit).flatMap((topic) => {
		const page = pages[`/src/routes${topicPath(topic)}/+page.svx`] ?? '';
		const imports = page.matchAll(/import (\w+) from '#lib\/examples\/(unit-\d)\/([\w-]+)\.svx'/g);
		const problems = [...imports]
			.map(([, name, folder, slug]) => {
				const source = examples[`/src/lib/examples/${folder}/${slug}.svx`];
				return {
					order: page.search(new RegExp(`<${name}\\b`)),
					slug,
					title: field(source, 'title'),
					path: `${topicPath(topic)}#${field(source, 'section')}`
				};
			})
			.sort((a, b) => a.order - b.order)
			.map(({ slug, title, path }) => ({ slug, title, path }));
		return problems.length ? [{ topic: topic.title, id: topic.slug, problems }] : [];
	});
}
