/** Every page of the guide, in groups. The floor plan on the progress page has one tile for each. */
import { labPath, labs } from './labs';
import { pages, topicPath, topicsForUnit, units } from './nav';

export interface SitePage {
	path: string;
	label: string;
}

export interface PageGroup {
	label: string;
	pages: SitePage[];
}

/** Pages made for whoever builds the site, not for students */
const NOT_COUNTED = ['/styleguide', '/teacher'];

const page = (path: string): SitePage => ({ path, label: pages[path] });
/** A page and the pages in its folder */
const folder = (path: string) =>
	Object.keys(pages)
		.filter((p) => p === path || p.startsWith(`${path}/`))
		.map(page);

const unitGroups: PageGroup[] = units.map((unit) => ({
	label: `Unit ${unit.number}`,
	pages: [
		{ path: `/${unit.slug}`, label: `Unit ${unit.number}: ${unit.title}` },
		...topicsForUnit(unit.number)
			.filter((topic) => topic.status === 'ready')
			.map((topic) => ({ path: topicPath(topic), label: topic.title }))
	]
}));

const folders: PageGroup[] = [
	{ label: 'Revision', pages: folder('/revision') },
	{ label: 'Problems', pages: folder('/problems') },
	{ label: 'Question bank', pages: folder('/questions') },
	{ label: 'Quizzes', pages: folder('/quiz') },
	{
		label: 'Labs',
		pages: [
			page('/labs'),
			...labs.map((lab) => ({ path: labPath(lab), label: `Exercise ${lab.no}: ${lab.title}` }))
		]
	},
	{ label: 'Games', pages: folder('/games') }
];

const grouped = new Set([...unitGroups, ...folders].flatMap((g) => g.pages.map((p) => p.path)));

export const pageGroups: PageGroup[] = [
	...unitGroups,
	...folders,
	{
		label: 'Hall',
		// Whatever is left, so that a new page is never missed
		pages: [
			{ path: '/', label: 'Home' },
			...Object.keys(pages)
				.filter((path) => !grouped.has(path) && !NOT_COUNTED.includes(path))
				.map(page)
		]
	}
];

export const sitePages: SitePage[] = pageGroups.flatMap((group) => group.pages);
const paths = new Set(sitePages.map(({ path }) => path));
export const isSitePage = (path: string) => paths.has(path);
