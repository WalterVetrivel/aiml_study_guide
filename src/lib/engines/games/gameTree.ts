/**
 * Minimax and alpha-beta pruning on explicit game trees, following Russell and
 * Norvig, chapter 5. The root is a MAX node and levels alternate MAX, MIN.
 */
import type { Step } from '#lib/viz/core/stepper.svelte';

export interface GameNode {
	id: string;
	/** Utility for terminal (leaf) nodes */
	value?: number;
	children?: GameNode[];
	/** Action label on the edge from the parent */
	action?: string;
}

export interface GameStep extends Step {
	current: string | null;
	/** Values worked out so far */
	values: Record<string, number>;
	/** Alpha and beta at each visited node, for alpha-beta */
	bounds: Record<string, [number, number]>;
	/** Nodes whose subtrees were pruned (never examined) */
	pruned: string[];
	visited: string[];
	/** Best move from the root, on the final step */
	best?: string;
}

export interface GameResult {
	value: number;
	bestMove: string | null;
	steps: GameStep[];
	/** Number of nodes examined, including the root */
	examined: number;
	pruned: string[];
}

export type Ordering = 'given' | 'best-first' | 'worst-first';

const isMax = (depth: number) => depth % 2 === 0;
const fmt = (x: number) => (x === Infinity ? '+∞' : x === -Infinity ? '−∞' : String(x));

/** Static value of a subtree, used only to order moves (a stand-in for a cheap evaluation function) */
function staticValue(n: GameNode, depth: number): number {
	if (!n.children?.length) return n.value ?? 0;
	const vs = n.children.map((c) => staticValue(c, depth + 1));
	return isMax(depth) ? Math.max(...vs) : Math.min(...vs);
}

function ordered(n: GameNode, depth: number, ordering: Ordering): GameNode[] {
	const kids = n.children ?? [];
	if (ordering === 'given') return kids;
	const scored = kids.map((c) => ({ c, v: staticValue(c, depth + 1) }));
	const maxNode = isMax(depth);
	const bestFirst = ordering === 'best-first';
	scored.sort((a, b) => (maxNode === bestFirst ? b.v - a.v : a.v - b.v));
	return scored.map((x) => x.c);
}

function allIds(n: GameNode): string[] {
	return [n.id, ...(n.children ?? []).flatMap(allIds)];
}

export function minimax(root: GameNode, ordering: Ordering = 'given'): GameResult {
	return search(root, false, ordering);
}

export function alphaBeta(root: GameNode, ordering: Ordering = 'given'): GameResult {
	return search(root, true, ordering);
}

function search(root: GameNode, prune: boolean, ordering: Ordering): GameResult {
	const steps: GameStep[] = [];
	const values: Record<string, number> = {};
	const bounds: Record<string, [number, number]> = {};
	const pruned: string[] = [];
	const visited: string[] = [];
	let examined = 0;
	const snap = (caption: string, current: string | null, best?: string) =>
		steps.push({
			caption,
			current,
			values: { ...values },
			bounds: { ...bounds },
			pruned: pruned.slice(),
			visited: visited.slice(),
			best
		});

	const visit = (n: GameNode, depth: number, alpha: number, beta: number): number => {
		examined++;
		visited.push(n.id);
		if (!n.children?.length) {
			values[n.id] = n.value ?? 0;
			snap(`${n.id} is a terminal state with utility ${fmt(values[n.id])}.`, n.id);
			return values[n.id];
		}
		const max = isMax(depth);
		let v = max ? -Infinity : Infinity;
		if (prune) bounds[n.id] = [alpha, beta];
		snap(
			prune
				? `Visit ${max ? 'MAX' : 'MIN'} node ${n.id} with α = ${fmt(alpha)}, β = ${fmt(beta)}.`
				: `Visit ${max ? 'MAX' : 'MIN'} node ${n.id}.`,
			n.id
		);
		const kids = ordered(n, depth, ordering);
		for (let i = 0; i < kids.length; i++) {
			const child = kids[i];
			const cv = visit(child, depth + 1, alpha, beta);
			const before = v;
			v = max ? Math.max(v, cv) : Math.min(v, cv);
			values[n.id] = v;
			if (prune) {
				if (max) alpha = Math.max(alpha, v);
				else beta = Math.min(beta, v);
				bounds[n.id] = [alpha, beta];
			}
			const changed =
				v !== before ? `${n.id} now has value ${fmt(v)}` : `${n.id} keeps value ${fmt(v)}`;
			if (prune && alpha >= beta && i < kids.length - 1) {
				const rest = kids.slice(i + 1);
				for (const r of rest) pruned.push(...allIds(r));
				snap(
					`Back at ${n.id}: ${changed}. Now α = ${fmt(alpha)} ≥ β = ${fmt(beta)}, so the remaining children ${rest.map((r) => r.id).join(', ')} are pruned: ${max ? 'MIN above will never let play reach here' : 'MAX above already has a better option'}.`,
					n.id
				);
				return v;
			}
			snap(
				`Back at ${n.id}: ${changed}${prune ? ` (α = ${fmt(alpha)}, β = ${fmt(beta)})` : ''}.`,
				n.id
			);
		}
		return v;
	};

	snap(
		prune
			? 'Start alpha-beta search at the root with α = −∞ and β = +∞.'
			: 'Start minimax search at the root.',
		null
	);
	const value = visit(root, 0, -Infinity, Infinity);
	const bestChild = (root.children ?? []).find((c) => values[c.id] === value) ?? null;
	const bestMove = bestChild ? (bestChild.action ?? bestChild.id) : null;
	snap(
		`The minimax value of the root is ${fmt(value)}. MAX's best move is ${bestMove ?? 'none'}.${prune ? ` ${pruned.length} node${pruned.length === 1 ? ' was' : 's were'} pruned.` : ''}`,
		null,
		bestChild?.id
	);
	return { value, bestMove, steps, examined, pruned };
}

/** Builds a uniform tree from leaf values: branching b, with leaves listed left to right */
export function treeFromLeaves(leaves: number[], branching: number, names?: string[]): GameNode {
	let level: GameNode[] = leaves.map((v, i) => ({ id: `L${i + 1}`, value: v }));
	while (level.length > 1) {
		const next: GameNode[] = [];
		for (let i = 0; i < level.length; i += branching)
			next.push({ id: '', children: level.slice(i, i + branching) });
		level = next;
	}
	// Name internal nodes A, B, C ... in breadth-first order
	const root = level[0];
	const queue = [root];
	let k = 0;
	while (queue.length) {
		const n = queue.shift()!;
		if (n.children) {
			n.id = names?.[k] ?? String.fromCharCode(65 + k);
			k++;
			queue.push(...n.children);
		}
	}
	return root;
}

/** The two-ply game from the textbook (figure 5.2): MAX moves a1..a3, MIN replies */
export const textbookTwoPly: GameNode = {
	id: 'A',
	children: [
		{
			id: 'B',
			action: 'a1',
			children: [
				{ id: 'b1', action: 'b1', value: 3 },
				{ id: 'b2', action: 'b2', value: 12 },
				{ id: 'b3', action: 'b3', value: 8 }
			]
		},
		{
			id: 'C',
			action: 'a2',
			children: [
				{ id: 'c1', action: 'c1', value: 2 },
				{ id: 'c2', action: 'c2', value: 4 },
				{ id: 'c3', action: 'c3', value: 6 }
			]
		},
		{
			id: 'D',
			action: 'a3',
			children: [
				{ id: 'd1', action: 'd1', value: 14 },
				{ id: 'd2', action: 'd2', value: 5 },
				{ id: 'd3', action: 'd3', value: 2 }
			]
		}
	]
};

/** A three-ply example with branching factor 2, good for showing deeper cut-offs */
export const threePly: GameNode = treeFromLeaves([3, 5, 6, 9, 1, 2, 0, -1], 2);

/** The three-ply example in the unit notes: leaves 2, 3 | 5, 9 | 0, 1 | 7, 5 under D, E, F and G. Value 3. */
export const notesThreePly: GameNode = treeFromLeaves([2, 3, 5, 9, 0, 1, 7, 5], 2);
