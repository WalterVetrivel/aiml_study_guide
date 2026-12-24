/**
 * The search tree in the scenery: breadth-first search from the start S to the goal G.
 * Each node has its turn in the search, and scenery timing in CSS counts in these turns.
 */
interface Place {
	name: string;
	x: number;
	y: number;
	r: number;
	parent?: string;
	/** The width of the branch that leads here */
	branch: number;
}

/** In the order in which the search visits them. N is never visited: the search stops at G. */
const places: Place[] = [
	{ name: 'S', x: 360, y: 442, r: 30, branch: 24 },
	{ name: 'A', x: 196, y: 356, r: 26, parent: 'S', branch: 13 },
	{ name: 'B', x: 352, y: 312, r: 26, parent: 'S', branch: 12 },
	{ name: 'C', x: 520, y: 350, r: 26, parent: 'S', branch: 13 },
	{ name: 'D', x: 88, y: 262, r: 23, parent: 'A', branch: 8 },
	{ name: 'E', x: 222, y: 226, r: 23, parent: 'A', branch: 8 },
	{ name: 'F', x: 352, y: 184, r: 23, parent: 'B', branch: 8 },
	{ name: 'H', x: 494, y: 214, r: 23, parent: 'C', branch: 8 },
	{ name: 'I', x: 632, y: 254, r: 23, parent: 'C', branch: 8 },
	{ name: 'J', x: 36, y: 160, r: 19, parent: 'D', branch: 5 },
	{ name: 'K', x: 142, y: 132, r: 19, parent: 'D', branch: 5 },
	{ name: 'L', x: 276, y: 84, r: 19, parent: 'E', branch: 5 },
	{ name: 'M', x: 406, y: 70, r: 19, parent: 'F', branch: 5 },
	{ name: 'G', x: 532, y: 82, r: 27, parent: 'H', branch: 5 },
	{ name: 'N', x: 664, y: 146, r: 19, parent: 'I', branch: 5 }
];

const at = (name: string) => places.findIndex((p) => p.name === name);

/** A branch, drawn from the parent, or from the child when it is part of the way back */
function curve(child: Place, back = false): string {
	const from = places[at(child.parent!)];
	const bend = `${Math.round(from.x * 0.35 + child.x * 0.65)} ${from.y - 22}`;
	return back
		? `M${child.x} ${child.y}Q${bend} ${from.x} ${from.y}`
		: `M${from.x} ${from.y}Q${bend} ${child.x} ${child.y}`;
}

export const goal = places[at('G')];

/** From the goal back to the start */
const route: Place[] = [goal];
while (route[0].parent) route.unshift(places[at(route[0].parent)]);
route.reverse();

export const nodes = places.map((p, turn) => ({
	...p,
	turn,
	parentTurn: p.parent ? at(p.parent) : -1,
	/** Its place on the way back from the goal, or -1 */
	back: route.indexOf(p)
}));

export const branches = nodes
	.filter((n) => n.parent)
	.map((n) => ({ d: curve(n), width: n.branch, turn: n.parentTurn }));

export const trail = route
	.filter((p) => p.parent)
	.map((p, step) => ({ d: curve(p, true), width: p.branch + 1, step }));
