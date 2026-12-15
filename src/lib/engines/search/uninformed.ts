/**
 * Uninformed (blind) search strategies, following Russell and Norvig, chapter 3.
 * Each function returns every step, so a figure can replay the search exactly.
 */
import {
	recordable,
	childNodes,
	entry,
	listNames,
	nameOf,
	pathOf,
	PriorityQueue,
	rootNode,
	TreeLog
} from './core';
import type { FrontierEntry, SearchNode, SearchProblem, SearchResult, SearchStep } from './types';

function solution<S>(node: SearchNode<S>) {
	const nodes = pathOf(node);
	return {
		path: nodes.map((n) => n.key),
		actions: nodes.slice(1).map((n) => n.action ?? ''),
		cost: node.g
	};
}

const none = { path: null, actions: null, cost: null };

/**
 * Breadth-first search: expand the shallowest node first, using a FIFO queue.
 * The goal test is applied when a node is generated (early goal test), which is
 * safe because every step costs the same.
 */
export function breadthFirst<S>(p: SearchProblem<S>): SearchResult {
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const root = rootNode(p);
	const frontier: SearchNode<S>[] = [root];
	const reached = new Set([root.key]);
	const explored: string[] = [];
	let expanded = 0;
	let maxFrontier = 1;
	const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
		recordable(steps.length, path) &&
		steps.push({
			caption,
			expanded: exp,
			frontier: frontier.map((n) => entry(p, n)),
			explored: explored.slice(),
			tree: tree.snapshot(),
			path
		});

	if (p.isGoal(root.state)) {
		snap(`The start state ${nameOf(p, root)} is already a goal.`, null, [root.key]);
		return { steps, outcome: 'found', ...solution(root), expanded, maxFrontier };
	}
	snap(`Start: put ${nameOf(p, root)} on the frontier (a FIFO queue).`, null);
	while (frontier.length) {
		const node = frontier.shift()!;
		explored.push(node.key);
		expanded++;
		const added: string[] = [];
		for (const child of childNodes(p, node)) {
			if (reached.has(child.key)) continue;
			tree.add(child);
			if (p.isGoal(child.state)) {
				snap(
					`Expand ${nameOf(p, node)}. Its child ${nameOf(p, child)} is a goal, so the search stops. Path cost ${child.g}.`,
					node.key,
					pathOf(child).map((n) => n.key)
				);
				return { steps, outcome: 'found', ...solution(child), expanded, maxFrontier };
			}
			reached.add(child.key);
			frontier.push(child);
			added.push(nameOf(p, child));
		}
		maxFrontier = Math.max(maxFrontier, frontier.length);
		snap(
			`Expand ${nameOf(p, node)}, the oldest node on the frontier. ${added.length ? `Add ${listNames(added)} to the back of the queue.` : 'It has no new children.'}`,
			node.key
		);
	}
	snap('The frontier is empty, so there is no solution.', null);
	return { steps, outcome: 'failure', ...none, expanded, maxFrontier };
}

/**
 * Uniform-cost search: expand the node with the lowest path cost g(n).
 * The goal test is applied when a node is expanded, so the first goal found is optimal.
 */
export function uniformCost<S>(p: SearchProblem<S>): SearchResult {
	return bestFirst(p, (n) => n.g, 'g(n)', 'uniform-cost');
}

/**
 * Best-first graph search used by uniform-cost, greedy and A*. A child is added
 * when its state has not been reached, or has been reached by a more costly path.
 */
export function bestFirst<S>(
	p: SearchProblem<S>,
	f: (n: SearchNode<S>) => number,
	fName: string,
	name: string
): SearchResult {
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const root = rootNode(p);
	const frontier = new PriorityQueue<SearchNode<S>>();
	frontier.push(root, f(root));
	const reached = new Map<string, SearchNode<S>>([[root.key, root]]);
	const explored: string[] = [];
	let expanded = 0;
	let maxFrontier = 1;
	const fmt = (n: SearchNode<S>) => `${nameOf(p, n)} (${fName} = ${round(f(n))})`;
	const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
		recordable(steps.length, path) &&
		steps.push({
			caption,
			expanded: exp,
			frontier: frontier.items().map((n) => entry(p, n, f(n))),
			explored: explored.slice(),
			tree: tree.snapshot(),
			path
		});

	snap(`Start: put ${fmt(root)} on the frontier, a priority queue ordered by ${fName}.`, null);
	while (frontier.size) {
		const node = frontier.pop()!;
		if (p.isGoal(node.state)) {
			explored.push(node.key);
			snap(
				`Take ${fmt(node)} from the frontier. It is a goal, so the search stops. Path cost ${round(node.g)}.`,
				node.key,
				pathOf(node).map((n) => n.key)
			);
			return { steps, outcome: 'found', ...solution(node), expanded, maxFrontier };
		}
		explored.push(node.key);
		expanded++;
		const added: string[] = [];
		const replaced: string[] = [];
		for (const child of childNodes(p, node)) {
			const old = reached.get(child.key);
			if (old && old.g <= child.g) continue;
			if (old) {
				frontier.remove((n) => n.key === child.key);
				replaced.push(nameOf(p, child));
			} else {
				added.push(fmt(child));
			}
			reached.set(child.key, child);
			tree.add(child);
			frontier.push(child, f(child));
		}
		maxFrontier = Math.max(maxFrontier, frontier.size);
		const parts = [`Expand ${fmt(node)}, the lowest ${fName} on the frontier.`];
		if (added.length) parts.push(`Add ${listNames(added)}.`);
		if (replaced.length)
			parts.push(`Found a cheaper path to ${listNames(replaced)}, so replace the old entry.`);
		if (!added.length && !replaced.length) parts.push('No new or cheaper children.');
		snap(parts.join(' '), node.key);
	}
	snap(`The frontier is empty, so ${name} search finds no solution.`, null);
	return { steps, outcome: 'failure', ...none, expanded, maxFrontier };
}

/**
 * Depth-first search: expand the deepest node first, using a LIFO stack.
 * Graph-search version: a state is expanded at most once, checked when it is popped.
 */
export function depthFirst<S>(p: SearchProblem<S>): SearchResult {
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const root = rootNode(p);
	const frontier: SearchNode<S>[] = [root];
	const explored: string[] = [];
	const exploredSet = new Set<string>();
	let expanded = 0;
	let maxFrontier = 1;
	// Show the stack top first
	const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
		recordable(steps.length, path) &&
		steps.push({
			caption,
			expanded: exp,
			frontier: frontier
				.slice()
				.reverse()
				.map((n) => entry(p, n)),
			explored: explored.slice(),
			tree: tree.snapshot(),
			path
		});

	snap(`Start: push ${nameOf(p, root)} onto the frontier (a LIFO stack).`, null);
	while (frontier.length) {
		const node = frontier.pop()!;
		if (p.isGoal(node.state)) {
			explored.push(node.key);
			snap(
				`Pop ${nameOf(p, node)}. It is a goal, so the search stops. Path cost ${node.g}.`,
				node.key,
				pathOf(node).map((n) => n.key)
			);
			return { steps, outcome: 'found', ...solution(node), expanded, maxFrontier };
		}
		if (exploredSet.has(node.key)) continue;
		exploredSet.add(node.key);
		explored.push(node.key);
		expanded++;
		// Only explored states are skipped. A state already on the stack may be pushed
		// again by a deeper node, as in recursive DFS; the copy popped second is skipped.
		const children = childNodes(p, node).filter((c) => !exploredSet.has(c.key));
		// Push in reverse so the first child is expanded next
		for (const c of children.slice().reverse()) {
			frontier.push(c);
			tree.add(c);
		}
		maxFrontier = Math.max(maxFrontier, frontier.length);
		snap(
			`Pop ${nameOf(p, node)}, the newest node, and expand it. ${children.length ? `Push ${listNames(children.map((c) => nameOf(p, c)))}; the first of them goes deepest next.` : 'It has no new children, so the search backs up.'}`,
			node.key
		);
	}
	snap('The frontier is empty, so there is no solution.', null);
	return { steps, outcome: 'failure', ...none, expanded, maxFrontier };
}

interface DlsState {
	steps: SearchStep[];
	tree: TreeLog;
	explored: string[];
	expanded: number;
	maxFrontier: number;
}

/**
 * Depth-limited search: depth-first search that treats nodes at depth l as if
 * they had no children. Returns cutoff when the limit stopped it, failure when
 * no solution exists at any depth. Checks for cycles along the current path.
 */
export function depthLimited<S>(p: SearchProblem<S>, limit: number, prefix = ''): SearchResult {
	const st: DlsState = {
		steps: [],
		tree: new TreeLog(),
		explored: [],
		expanded: 0,
		maxFrontier: 1
	};
	const root = rootNode(p);
	const stack: SearchNode<S>[] = [root];
	let cutoff = false;
	const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
		recordable(st.steps.length, path) &&
		st.steps.push({
			caption: prefix + caption,
			expanded: exp,
			frontier: stack
				.slice()
				.reverse()
				.map((n) => entry(p, n)),
			explored: st.explored.slice(),
			tree: st.tree.snapshot(),
			path,
			limit
		});
	snap(`Start depth-limited search with limit l = ${limit}. Push ${nameOf(p, root)}.`, null);
	while (stack.length) {
		const node = stack.pop()!;
		st.explored.push(node.key);
		if (p.isGoal(node.state)) {
			snap(
				`Pop ${nameOf(p, node)}. It is a goal, so the search stops. Path cost ${node.g}.`,
				node.key,
				pathOf(node).map((n) => n.key)
			);
			return {
				steps: st.steps,
				outcome: 'found',
				...solution(node),
				expanded: st.expanded,
				maxFrontier: st.maxFrontier
			};
		}
		if (node.depth >= limit) {
			cutoff = true;
			snap(
				`Pop ${nameOf(p, node)}. It is at the depth limit ${limit}, so it is not expanded (cutoff).`,
				node.key
			);
			continue;
		}
		st.expanded++;
		const onPath = new Set(pathOf(node).map((n) => n.key));
		const children = childNodes(p, node).filter((c) => !onPath.has(c.key));
		for (const c of children.slice().reverse()) {
			stack.push(c);
			st.tree.add(c);
		}
		st.maxFrontier = Math.max(st.maxFrontier, stack.length);
		snap(
			`Pop ${nameOf(p, node)} at depth ${node.depth} and expand it. ${children.length ? `Push ${listNames(children.map((c) => nameOf(p, c)))}.` : 'No children off the current path.'}`,
			node.key
		);
	}
	const outcome = cutoff ? 'cutoff' : 'failure';
	snap(
		cutoff
			? `No goal within depth ${limit}. The result is cutoff: a deeper goal may exist.`
			: 'No goal at any depth: the result is failure.',
		null
	);
	return { steps: st.steps, outcome, ...none, expanded: st.expanded, maxFrontier: st.maxFrontier };
}

/** Iterative deepening: run depth-limited search with l = 0, 1, 2, ... until it does not return cutoff */
export function iterativeDeepening<S>(p: SearchProblem<S>, maxDepth = 50): SearchResult {
	const steps: SearchStep[] = [];
	let expanded = 0;
	let maxFrontier = 0;
	for (let l = 0; l <= maxDepth; l++) {
		const r = depthLimited(p, l, `Iteration ${l + 1}, limit ${l}. `);
		steps.push(...r.steps);
		expanded += r.expanded;
		maxFrontier = Math.max(maxFrontier, r.maxFrontier);
		if (r.outcome !== 'cutoff') return { ...r, steps, expanded, maxFrontier };
	}
	return { steps, outcome: 'cutoff', ...none, expanded, maxFrontier };
}

/**
 * Bidirectional breadth-first search: grow one frontier from the start and one
 * from the goal, one level at a time, and stop when they meet. Needs a single
 * known goal state and reversible actions (true for undirected road maps).
 */
export function bidirectional<S>(p: SearchProblem<S>, goal: S): SearchResult {
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const start = rootNode(p);
	const end: SearchNode<S> = {
		state: goal,
		key: p.key(goal),
		parent: null,
		action: null,
		g: 0,
		depth: 0
	};
	const fwd = {
		frontier: [start],
		reached: new Map([[start.key, start]]),
		explored: [] as string[]
	};
	const bwd = { frontier: [end], reached: new Map([[end.key, end]]), explored: [] as string[] };
	let expanded = 0;
	let maxFrontier = 2;
	const asEntries = (ns: SearchNode<S>[]): FrontierEntry[] => ns.map((n) => entry(p, n));
	const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
		recordable(steps.length, path) &&
		steps.push({
			caption,
			expanded: exp,
			frontier: asEntries(fwd.frontier),
			explored: fwd.explored.slice(),
			tree: tree.snapshot(),
			path,
			back: { frontier: asEntries(bwd.frontier), explored: bwd.explored.slice() }
		});

	const join = (a: SearchNode<S>, b: SearchNode<S>) => {
		const front = pathOf(a);
		const back = pathOf(b).reverse();
		const keys = [...front.map((n) => n.key), ...back.slice(1).map((n) => n.key)];
		return { path: keys, actions: null, cost: a.g + b.g };
	};

	if (start.key === end.key) {
		snap('The start is the goal.', null, [start.key]);
		return {
			steps,
			outcome: 'found',
			path: [start.key],
			actions: [],
			cost: 0,
			expanded,
			maxFrontier
		};
	}
	snap(`Start one search from ${nameOf(p, start)} and one backwards from ${nameOf(p, end)}.`, null);
	let turn: 'forward' | 'backward' = 'forward';
	while (fwd.frontier.length && bwd.frontier.length) {
		const side = turn === 'forward' ? fwd : bwd;
		const other = turn === 'forward' ? bwd : fwd;
		const node = side.frontier.shift()!;
		side.explored.push(node.key);
		expanded++;
		const added: string[] = [];
		for (const child of childNodes(p, node)) {
			if (side.reached.has(child.key)) continue;
			side.reached.set(child.key, child);
			side.frontier.push(child);
			if (turn === 'forward') tree.add(child);
			added.push(nameOf(p, child));
			const meet = other.reached.get(child.key);
			if (meet) {
				const sol = turn === 'forward' ? join(child, meet) : join(meet, child);
				snap(
					`Expand ${nameOf(p, node)} in the ${turn} search. Its child ${nameOf(p, child)} was already reached by the other search, so the two searches meet. Path cost ${sol.cost}.`,
					node.key,
					sol.path
				);
				return { steps, outcome: 'found', ...sol, expanded, maxFrontier };
			}
		}
		maxFrontier = Math.max(maxFrontier, fwd.frontier.length + bwd.frontier.length);
		snap(
			`Expand ${nameOf(p, node)} in the ${turn} search. ${added.length ? `Add ${listNames(added)}.` : 'No new children.'}`,
			node.key
		);
		turn = turn === 'forward' ? 'backward' : 'forward';
	}
	snap('One frontier is empty, so there is no solution.', null);
	return { steps, outcome: 'failure', ...none, expanded, maxFrontier };
}

export function round(x: number) {
	return Math.round(x * 100) / 100;
}
