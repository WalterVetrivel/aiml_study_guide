/** A town for City Courier: junctions in a grid, the roads between them, and what stands in each block. */
import type { SearchProblem } from '#lib/engines/search/types';
import type { Direction } from '../types';

export type Block = 'homes' | 'offices' | 'shops' | 'park' | 'lake';

export interface Road {
	from: string;
	to: string;
	/** Minutes to drive it: 1 is a clear road, more is a traffic jam */
	cost: number;
}

export interface Town {
	cols: number;
	rows: number;
	/** Junction names, row by row */
	junctions: string[];
	roads: Road[];
	/** One row of blocks for each gap between two rows of junctions */
	blocks: Block[][];
	start: string;
	goal: string;
}

const letters: Record<string, Block> = {
	h: 'homes',
	o: 'offices',
	s: 'shops',
	p: 'park',
	l: 'lake'
};

/** The key of a road, the same from both ends */
export const roadKey = (a: string, b: string) => [a, b].sort().join('-');

interface Plan {
	/** Rows of block letters: h homes, o offices, s shops, p park, l lake */
	blocks: string[];
	/** Roads with a jam, such as { 'A-B': 5 } */
	jams?: Record<string, number>;
	closed?: string[];
	start: string;
	goal: string;
}

export function makeTown({ blocks, jams = {}, closed = [], start, goal }: Plan): Town {
	const cols = blocks[0].length + 1;
	const rows = blocks.length + 1;
	const junctions = Array.from({ length: cols * rows }, (_, i) =>
		i < 26 ? String.fromCharCode(65 + i) : `A${String.fromCharCode(39 + i)}`
	);
	const roads: Road[] = [];
	const add = (from: string, to: string) => {
		const key = roadKey(from, to);
		if (!closed.includes(key)) roads.push({ from, to, cost: jams[key] ?? 1 });
	};
	junctions.forEach((name, i) => {
		if ((i + 1) % cols) add(name, junctions[i + 1]);
		if (i + cols < junctions.length) add(name, junctions[i + cols]);
	});
	return {
		cols,
		rows,
		junctions,
		roads,
		blocks: blocks.map((row) => [...row].map((letter) => letters[letter])),
		start,
		goal
	};
}

/** Column and row of a junction */
export function place(town: Town, name: string): [col: number, row: number] {
	const i = town.junctions.indexOf(name);
	return [i % town.cols, Math.floor(i / town.cols)];
}

/** The junction that the van reaches from here, and the cost of the road, for each open direction */
export function exits(town: Town, from: string): Partial<Record<Direction, Road>> {
	const [c, r] = place(town, from);
	const steps: [Direction, number, number][] = [
		['up', 0, -1],
		['left', -1, 0],
		['right', 1, 0],
		['down', 0, 1]
	];
	const found: Partial<Record<Direction, Road>> = {};
	for (const [way, dc, dr] of steps) {
		if (c + dc < 0 || c + dc >= town.cols || r + dr < 0 || r + dr >= town.rows) continue;
		const to = town.junctions[(r + dr) * town.cols + c + dc];
		const road = town.roads.find((x) => roadKey(x.from, x.to) === roadKey(from, to));
		if (road) found[way] = { from, to, cost: road.cost };
	}
	return found;
}

/** Finding a route, for the search engines of the topic pages. The heuristic counts blocks, so it is admissible. */
export function routeProblem(
	town: Town,
	from = town.start,
	to = town.goal,
	/** Minutes that a broken sign adds to the estimate at its junction */
	signs: Partial<Record<string, number>> = {}
): SearchProblem<string> {
	const goal = place(town, to);
	return {
		initial: from,
		isGoal: (name) => name === to,
		successors: (name) =>
			Object.entries(exits(town, name)).map(([action, road]) => ({
				action,
				state: road.to,
				cost: road.cost
			})),
		key: (name) => name,
		h: (name) => {
			const [c, r] = place(town, name);
			const wrong = name === to ? 0 : (signs[name] ?? 0);
			return Math.abs(c - goal[0]) + Math.abs(r - goal[1]) + wrong;
		},
		label: (name) => name
	};
}

/** The town on the artwork page: a jam on the direct road, and a lake with no bridge */
export const sampleTown = makeTown({
	blocks: ['hosh', 'opso', 'sllh', 'hosp'],
	jams: { 'K-L': 5, 'L-M': 5, 'M-N': 5 },
	closed: ['L-Q', 'M-R'],
	start: 'K',
	goal: 'E'
});
