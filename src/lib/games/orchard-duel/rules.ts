/**
 * The rules of Orchard Duel. A tree is a game tree: the student (MAX) moves at the trunk, and then
 * the robot (MIN) and the student take turns. The number at a branch end is the student's mangoes.
 */
import type { GameNode } from '#lib/engines/games/gameTree';

/** Mangoes at the end of each branch. The robot gets the ones that the student does not get. */
export const MANGOES = 10;
/** Minutes that a wrong cut costs. Checking the end of a branch costs 1. */
export const WRONG_CUT = 2;

export type Shape = number | Shape[];

/** Makes a tree from nested lists. Branches get letters from the trunk up, and their ends get numbers: A1, A2. */
export function grow(shape: Shape[]): GameNode {
	const root: GameNode = { id: 'trunk', children: [] };
	const queue: [GameNode, Shape[]][] = [[root, shape]];
	let letters = 0;
	for (const [node, shapes] of queue)
		node.children = shapes.map((part, i) => {
			if (typeof part === 'number') return { id: `${node.id}${i + 1}`, value: part };
			const branch: GameNode = { id: String.fromCharCode(65 + letters++), children: [] };
			queue.push([branch, part]);
			return branch;
		});
	return root;
}

/** What the student gets from here if both play in the best way */
export function worth(node: GameNode, mine: boolean): number {
	if (!node.children) return node.value ?? 0;
	const values = node.children.map((child) => worth(child, !mine));
	return mine ? Math.max(...values) : Math.min(...values);
}

/** The best move, for the student or for the robot */
export function bestMove(node: GameNode, mine: boolean) {
	const target = worth(node, mine);
	return node.children!.find((child) => worth(child, !mine) === target)!;
}

export const allIds = (node: GameNode): string[] => [
	node.id,
	...(node.children ?? []).flatMap(allIds)
];

/* Levels 3 to 5: the student searches the tree with alpha-beta */

interface Frame {
	node: GameNode;
	mine: boolean;
	/** The child that comes next */
	next: number;
	alpha: number;
	beta: number;
}

export interface Search {
	/** From the trunk to the branch where the student is. Empty when the tree is done. */
	stack: Frame[];
	/** The best number so far at each branch, and the mangoes at each end that was checked */
	values: Record<string, number>;
	cut: string[];
	/** Branch ends that were checked */
	checked: number;
	wrong: number;
	/** Checks that could not change the answer */
	wasted: number;
	/** What the last step found, in order */
	news: { id: string; value: number }[];
}

export const minutes = (search: Search) => search.checked + WRONG_CUT * search.wrong;
export const here = (search: Search) => search.stack.at(-1);
/** The rule: cut when alpha is not less than beta */
export const canCut = (search: Search) => {
	const at = here(search);
	return !!at && at.alpha >= at.beta;
};

const copy = (search: Search): Search => ({
	...search,
	stack: search.stack.map((frame) => ({ ...frame })),
	values: { ...search.values },
	cut: [...search.cut],
	news: []
});

const enter = (node: GameNode, mine: boolean, alpha: number, beta: number): Frame => ({
	node,
	mine,
	next: 0,
	alpha,
	beta
});

/** Puts a finished value into the branch below it */
function report(search: Search, value: number) {
	const at = here(search);
	if (!at) return;
	const { id } = at.node;
	const old = search.values[id];
	const best = old === undefined ? value : at.mine ? Math.max(old, value) : Math.min(old, value);
	search.values[id] = best;
	if (at.mine) at.alpha = Math.max(at.alpha, best);
	else at.beta = Math.min(at.beta, best);
}

/** Goes on by itself until there is something to decide. The first child of a branch is always checked. */
function settle(search: Search) {
	for (let at = here(search); at; at = here(search)) {
		const { children = [], id } = at.node;
		if (at.next === children.length) {
			search.stack.pop();
			search.news.push({ id, value: search.values[id] });
			report(search, search.values[id]);
		} else if (at.next === 0) step(search);
		else break;
	}
	return search;
}

function step(search: Search) {
	const at = here(search)!;
	const child = at.node.children![at.next++];
	if (child.children) {
		search.stack.push(enter(child, !at.mine, at.alpha, at.beta));
		return;
	}
	const value = child.value ?? 0;
	search.values[child.id] = value;
	search.checked += 1;
	search.news.push({ id: child.id, value });
	report(search, value);
}

export function startSearch(root: GameNode): Search {
	return settle({
		stack: [enter(root, true, -Infinity, Infinity)],
		values: {},
		cut: [],
		checked: 0,
		wrong: 0,
		wasted: 0,
		news: []
	});
}

/** Looks at the next child of this branch */
export function check(search: Search): Search {
	if (!here(search)) return search;
	const next = copy(search);
	if (canCut(search)) next.wasted += 1;
	step(next);
	return settle(next);
}

/** Cuts the children that are left. A cut that breaks the rule costs time and does nothing. */
export function cut(search: Search): Search {
	const next = copy(search);
	const at = here(next);
	if (!at) return search;
	if (!canCut(search)) {
		next.wrong += 1;
		return next;
	}
	const { children = [] } = at.node;
	next.cut.push(...children.slice(at.next).flatMap(allIds));
	at.next = children.length;
	return settle(next);
}

/** The minutes of a search without a mistake */
export function fastest(root: GameNode) {
	let search = startSearch(root);
	while (here(search)) search = canCut(search) ? cut(search) : check(search);
	return minutes(search);
}

/** The same tree with its big branches in another order */
export const inOrder = (root: GameNode, ids: string[]): GameNode => ({
	...root,
	children: ids.map((id) => root.children!.find((child) => child.id === id)!)
});
