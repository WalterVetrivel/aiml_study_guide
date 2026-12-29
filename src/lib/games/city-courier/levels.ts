/** The four levels of City Courier. levels.test.ts proves which algorithm wins each one. */
import type { SearchStep } from '#lib/engines/search';
import type { Mark } from '../city/scene';
import { makeTown } from '../city/town';
import type { Lesson, Puzzle } from '../types';
import { find, follow, type Choice, type Job, type State } from './rules';

export interface MapPuzzle extends Puzzle {
	/** What the map shows while the question is open */
	map?: { from: string; to: string; marks: Marks };
}

export type Marks = Partial<Record<string, Mark>>;

export interface Level extends Job {
	brief: string;
	options: Choice[];
	/** The choice that fits this level */
	right: Choice;
	/** Minutes that the right choice needs. It is the score for the third star. */
	best: number;
	/** Said after a win with the right choice */
	why: string;
	lesson: Lesson;
	puzzles: MapPuzzle[];
}

export const choiceText: Record<Choice, { name: string; how: string; truth: string }> = {
	bfs: {
		name: 'Breadth-first search',
		how: 'Expands the junctions that are the fewest roads away first.',
		truth:
			'Breadth-first search counts roads, not minutes. It does not see that a road has a traffic jam.'
	},
	dfs: {
		name: 'Depth-first search',
		how: 'Follows one way as far as it can, then comes back.',
		truth:
			'Depth-first search takes the first route that it finds, and that route can be a long one.'
	},
	ucs: {
		name: 'Uniform-cost search',
		how: 'Expands the junction with the fewest minutes so far, g.',
		truth:
			'Uniform-cost search finds the cheapest route, but it has no estimate of the distance to the goal. So it searches in every direction, and that takes time.'
	},
	greedy: {
		name: 'Greedy best-first search',
		how: 'Expands the junction that looks closest to the goal, h.',
		truth:
			'Greedy best-first search is quick, but it looks only at the distance that is left. It drives straight into the traffic jams.'
	},
	astar: {
		name: 'A* search',
		how: 'Expands the junction with the lowest f = g + h.',
		truth: 'A* finds the cheapest route when its estimates are never too high.'
	},
	signs: {
		name: 'A* with the broken signs',
		how: 'Takes h from the road signs. Some are too high.',
		truth:
			'The broken signs give estimates that are too high. A* then stays away from good roads, and its route is not the cheapest.'
	}
};

/** What the map shows at one step of a search */
export function marksOf(step: SearchStep | undefined): Marks {
	const marks: Marks = {};
	for (const { key } of step?.frontier ?? []) marks[key] = 'waiting';
	for (const key of step?.explored ?? []) marks[key] = 'searched';
	for (const key of step?.path ?? []) marks[key] = 'route';
	return marks;
}

const list = (words: string[]) => `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

const ask: Partial<
	Record<Choice, { text: (all: string) => string; say: (g: number, h: number) => string }>
> = {
	bfs: {
		text: (all) =>
			`Breadth-first search has these junctions in its queue, from first to last: ${all}. Which one does it expand next?`,
		say: () => ''
	},
	ucs: {
		text: (all) => `Uniform-cost search can expand ${all}. Which one does it expand next?`,
		say: (g) => ` (g = ${g})`
	},
	astar: {
		text: (all) => `A* can expand ${all}. Which one does it expand next?`,
		say: (g, h) => ` (g = ${g}, h = ${h})`
	}
};

/** "Which junction is next?", taken from a real search of the level, at a step with one clear answer */
export function nextPuzzle(job: Job, choice: 'bfs' | 'ucs' | 'astar', parcel: number): MapPuzzle {
	const [from, to] = [job.stops[parcel - 1], job.stops[parcel]];
	const { steps } = find(job, choice, from, to);
	const at = steps.findIndex(
		({ frontier }, i) =>
			i > 1 &&
			frontier.length >= 3 &&
			frontier.length <= 5 &&
			(choice === 'bfs' || frontier[0].f < frontier[1].f)
	);
	const { frontier } = steps[at];
	const { text, say } = ask[choice]!;
	const shown =
		choice === 'bfs' ? frontier : frontier.toSorted((a, b) => a.key.localeCompare(b.key));
	const names = shown.map(({ key }) => key).sort();
	const next = frontier[0];
	const why = {
		bfs: `The queue is first in, first out. ${next.key} came in first, so it goes out first.`,
		ucs: `${next.key} has the lowest path cost, g = ${next.g}.`,
		astar: `f = g + h. ${next.key} has the lowest f: ${next.g} + ${next.h} = ${next.f}.`
	};
	return {
		question: text(list(shown.map(({ key, g, h }) => key + say(g, h)))),
		options: names,
		answer: names.indexOf(next.key),
		why: why[choice],
		map: { from, to, marks: marksOf(steps[at]) }
	};
}

type Plan = Omit<Level, 'town' | 'clock' | 'best' | 'puzzles'> & {
	plan: Omit<Parameters<typeof makeTown>[0], 'start' | 'goal'>;
	/** Minutes on the clock above the best time */
	spare: number;
	next: ['bfs' | 'ucs' | 'astar', parcel: number];
	puzzle: Puzzle;
};

function makeLevel({ plan, spare, next, puzzle, ...level }: Plan): Level {
	const { stops, right } = level;
	const town = makeTown({ ...plan, start: stops[0], goal: stops[1] });
	const job = { ...level, town, clock: 1000 };
	const best =
		1000 -
		follow(
			job,
			stops.slice(1).map(() => right)
		).left;
	return { ...job, best, clock: best + spare, puzzles: [nextPuzzle(job, ...next), puzzle] };
}

const blind = '/unit-1/uninformed-search';
const informed = '/unit-1/informed-search';

export const levels: Level[] = [
	makeLevel({
		brief:
			'Take the parcel to the red pin before the clock runs out. Every road takes 1 minute, so which algorithm finds the shortest route?',
		plan: { blocks: ['hol', 'pop', 'hlh'], closed: ['J-K', 'N-O'] },
		stops: ['M', 'P'],
		searchCost: 0,
		options: ['dfs', 'bfs'],
		right: 'bfs',
		spare: 1,
		why: 'Every road takes 1 minute, so the route with the fewest roads is the fastest one. Breadth-first search always finds it.',
		lesson: { path: `${blind}#breadth-first-search`, title: 'Breadth-first search' },
		next: ['bfs', 1],
		puzzle: {
			question: 'Why can depth-first search give a long route?',
			options: [
				'It follows one path to the end before it tries the others',
				'It uses more memory than breadth-first search',
				'It can never find the goal',
				'It counts the minutes of each road'
			],
			answer: 0,
			why: 'It stops at the first goal it finds, and the path that it followed may be a long one.'
		}
	}),
	makeLevel({
		brief:
			'Two parcels, and it is rush hour. A dashed red road has a traffic jam, and its number is the minutes it takes.',
		plan: {
			blocks: ['holp', 'lohh', 'osop'],
			jams: { 'P-Q': 4, 'F-K': 4, 'D-E': 5, 'H-M': 4, 'M-R': 4, 'N-S': 4, 'L-Q': 4 },
			closed: ['L-M', 'G-H']
		},
		stops: ['C', 'K', 'E'],
		searchCost: 0,
		options: ['bfs', 'dfs', 'ucs'],
		right: 'ucs',
		spare: 1,
		why: 'Uniform-cost search adds up the minutes, not the roads. It went around the traffic jams, and its routes were the cheapest.',
		lesson: { path: `${blind}#uniform-cost-search`, title: 'Uniform-cost search' },
		next: ['ucs', 2],
		puzzle: {
			question: 'When does breadth-first search find the cheapest route?',
			options: [
				'When every road has the same cost',
				'When there are many traffic jams',
				'When the goal is far away',
				'Always'
			],
			answer: 0,
			why: 'It finds the route with the fewest roads. That is the cheapest route only when all roads cost the same.'
		}
	}),
	makeLevel({
		brief:
			'Three parcels. Now searching takes time too: half a minute for each junction that is expanded.',
		plan: {
			blocks: ['ohho', 'phll', 'hhhl', 'oooo'],
			jams: {
				'A-B': 5,
				'B-C': 5,
				'E-J': 3,
				'G-H': 4,
				'J-O': 5,
				'K-P': 3,
				'L-Q': 3,
				'M-N': 5,
				'Q-R': 4,
				'Q-V': 3,
				'S-X': 5
			},
			closed: ['S-T']
		},
		stops: ['C', 'V', 'H', 'U'],
		searchCost: 0.5,
		options: ['ucs', 'greedy', 'astar'],
		right: 'astar',
		spare: 2,
		why: 'A* uses the minutes so far and the estimate of what is left. It found the cheapest routes, and it expanded few junctions.',
		lesson: {
			path: `${informed}#greedy-best-first-search-versus-a`,
			title: 'Greedy best-first search versus A*'
		},
		next: ['astar', 1],
		puzzle: {
			question: 'Greedy best-first search uses only h. What does it forget?',
			options: [
				'The cost of the road so far, g',
				'The place of the goal',
				'The names of the junctions',
				'The estimate of the distance'
			],
			answer: 0,
			why: 'Greedy best-first search uses f = h. A* also adds g, the cost so far, so it can see that a short way is slow.'
		}
	}),
	makeLevel({
		brief:
			'Some road signs are broken. A yellow label shows how many minutes too high the sign is. Searching still takes half a minute for each junction.',
		plan: {
			blocks: ['hllh', 'ohpo', 'pllh', 'hlpo'],
			jams: {
				'B-G': 4,
				'E-J': 3,
				'F-G': 5,
				'F-K': 5,
				'H-I': 5,
				'L-M': 5,
				'O-T': 4,
				'P-U': 5,
				'Q-V': 3,
				'R-S': 3,
				'X-Y': 5
			},
			closed: ['I-N', 'S-X']
		},
		signs: { J: 6, P: 6, R: 6, W: 6 },
		stops: ['A', 'X', 'C', 'W'],
		searchCost: 0.5,
		options: ['signs', 'ucs', 'astar'],
		right: 'astar',
		spare: 1,
		why: 'Counting the roads to the goal never gives too much, because every road takes at least 1 minute. This estimate is admissible, so A* found the cheapest routes.',
		lesson: { path: `${informed}#when-is-a-optimal`, title: 'When is A* optimal?' },
		next: ['astar', 2],
		puzzle: {
			question: 'What must be true of h, so that A* always finds the cheapest route?',
			options: [
				'It is never higher than the real cost',
				'It is never lower than the real cost',
				'It is always 0',
				'It is the same at every junction'
			],
			answer: 0,
			why: 'An estimate that is never too high is called admissible. A* with an admissible h finds the cheapest route.'
		}
	})
];

export const minutes = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`;

/** Why the level ended as it did */
export function reason(level: Level, state: State): string {
	const other = state.choices.find((choice) => choice !== level.right);
	if (state.end === 'done')
		return other ? `You won, and your own driving helped. ${choiceText[other].truth}` : level.why;
	if (other) return `The clock ran out. ${choiceText[other].truth}`;
	return 'The clock ran out. Your algorithm was right, but you left its route. Follow the solid junctions on the map.';
}
