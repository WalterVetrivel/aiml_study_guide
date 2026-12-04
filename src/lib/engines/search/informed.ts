/**
 * Informed (heuristic) search strategies, following Russell and Norvig, chapter 3.
 */
import {
	recordable,
	childNodes,
	entry,
	listNames,
	nameOf,
	pathOf,
	rootNode,
	TreeLog
} from './core';
import { bestFirst, round } from './uninformed';
import type { SearchNode, SearchProblem, SearchResult, SearchStep } from './types';

const hOf = <S>(p: SearchProblem<S>, s: S) => (p.h ? p.h(s) : 0);

/** Greedy best-first search: expand the node that looks closest to the goal, f(n) = h(n) */
export function greedyBestFirst<S>(p: SearchProblem<S>): SearchResult {
	return bestFirst(p, (n) => hOf(p, n.state), 'h(n)', 'greedy best-first');
}

/** A* search: expand the node with the lowest f(n) = g(n) + h(n) */
export function aStar<S>(p: SearchProblem<S>): SearchResult {
	return bestFirst(p, (n) => n.g + hOf(p, n.state), 'f(n)', 'A*');
}

function done<S>(node: SearchNode<S>) {
	const nodes = pathOf(node);
	return {
		path: nodes.map((n) => n.key),
		actions: nodes.slice(1).map((n) => n.action ?? ''),
		cost: node.g
	};
}

/**
 * Iterative deepening A*: depth-first search that cuts off any node whose
 * f = g + h exceeds the current bound. The next bound is the smallest f that
 * was cut off in the previous iteration.
 */
export function idaStar<S>(p: SearchProblem<S>, maxIterations = 100): SearchResult {
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const explored: string[] = [];
	let expanded = 0;
	let maxFrontier = 0;
	const root = rootNode(p);
	let bound = hOf(p, root.state);
	const f = (n: SearchNode<S>) => n.g + hOf(p, n.state);

	for (let it = 1; it <= maxIterations; it++) {
		const stack: SearchNode<S>[] = [root];
		let next = Infinity;
		explored.length = 0;
		const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
			recordable(steps.length, path) &&
			steps.push({
				caption: `Iteration ${it}, bound ${round(bound)}. ${caption}`,
				expanded: exp,
				frontier: stack
					.slice()
					.reverse()
					.map((n) => entry(p, n)),
				explored: explored.slice(),
				tree: tree.snapshot(),
				path,
				limit: bound
			});
		snap(
			`Start depth-first from ${nameOf(p, root)}, cutting off nodes with f above ${round(bound)}.`,
			null
		);
		while (stack.length) {
			const node = stack.pop()!;
			const fn = f(node);
			if (fn > bound) {
				next = Math.min(next, fn);
				snap(
					`${nameOf(p, node)} has f = ${round(fn)}, above the bound, so it is cut off.`,
					node.key
				);
				continue;
			}
			explored.push(node.key);
			if (p.isGoal(node.state)) {
				snap(
					`${nameOf(p, node)} is a goal with f = ${round(fn)}. Path cost ${round(node.g)}.`,
					node.key,
					pathOf(node).map((n) => n.key)
				);
				return { steps, outcome: 'found', ...done(node), expanded, maxFrontier };
			}
			expanded++;
			const onPath = new Set(pathOf(node).map((n) => n.key));
			const children = childNodes(p, node).filter((c) => !onPath.has(c.key));
			for (const c of children.slice().reverse()) {
				stack.push(c);
				tree.add(c);
			}
			maxFrontier = Math.max(maxFrontier, stack.length);
			snap(
				`Expand ${nameOf(p, node)} (f = ${round(fn)}). Push ${listNames(children.map((c) => `${nameOf(p, c)} (f = ${round(f(c))})`))}.`,
				node.key
			);
		}
		if (next === Infinity) {
			snap('Nothing was cut off and no goal was found, so there is no solution.', null);
			return {
				steps,
				outcome: 'failure',
				path: null,
				actions: null,
				cost: null,
				expanded,
				maxFrontier
			};
		}
		snap(
			`No goal within this bound. The smallest f cut off was ${round(next)}, which becomes the new bound.`,
			null
		);
		bound = next;
	}
	return { steps, outcome: 'cutoff', path: null, actions: null, cost: null, expanded, maxFrontier };
}

/**
 * Recursive best-first search: best-first search in linear space. It keeps the
 * f-value of the best alternative path, and when the current path exceeds it,
 * unwinds and replaces each node's f with the best f of its children (backed-up value).
 */
export function recursiveBestFirst<S>(p: SearchProblem<S>, maxSteps = 500): SearchResult {
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const explored: string[] = [];
	let expanded = 0;
	let maxFrontier = 0;
	const root = rootNode(p);
	type FNode = SearchNode<S> & { f: number };
	const rootF: FNode = { ...root, f: hOf(p, root.state) };
	let found: FNode | null = null;
	let shown: FNode[] = [rootF];

	const snap = (caption: string, exp: string | null, limit: number, path: string[] | null = null) =>
		recordable(steps.length, path) &&
		steps.push({
			caption,
			expanded: exp,
			frontier: shown.map((n) => entry(p, n, n.f)),
			explored: explored.slice(),
			tree: tree.snapshot(),
			path,
			limit: Number.isFinite(limit) ? limit : undefined
		});

	const fmt = (n: FNode) => `${nameOf(p, n)} (${round(n.f)})`;

	let calls = 0;
	function rbfs(node: FNode, fLimit: number): number {
		if (++calls > maxSteps) return Infinity;
		explored.push(node.key);
		if (p.isGoal(node.state)) {
			found = node;
			return node.f;
		}
		const onPath = new Set(pathOf(node).map((n) => n.key));
		const successors: FNode[] = childNodes(p, node)
			.filter((c) => !onPath.has(c.key))
			.map((c) => ({ ...c, f: Math.max(c.g + hOf(p, c.state), node.f) }));
		expanded++;
		if (!successors.length) {
			snap(
				`${nameOf(p, node)} has no children off the path, so its value becomes infinity.`,
				node.key,
				fLimit
			);
			return Infinity;
		}
		successors.forEach((c) => tree.add(c));
		for (;;) {
			successors.sort((a, b) => a.f - b.f);
			const best = successors[0];
			const alternative = successors[1]?.f ?? Infinity;
			shown = successors.slice();
			maxFrontier = Math.max(maxFrontier, successors.length);
			if (best.f > fLimit) {
				snap(
					`At ${nameOf(p, node)}: the best child ${fmt(best)} is above the f-limit ${round(fLimit)}. Unwind and back up ${round(best.f)} as the new value of ${nameOf(p, node)}.`,
					node.key,
					fLimit
				);
				return best.f;
			}
			const limit = Math.min(fLimit, alternative);
			snap(
				`At ${nameOf(p, node)}: children ${listNames(successors.map(fmt))}. Follow the best, ${nameOf(p, best)}, with f-limit ${round(limit)} (the smaller of ${round(fLimit)} and the best alternative ${round(alternative)}).`,
				node.key,
				limit
			);
			best.f = rbfs(best, limit);
			if (found) return best.f;
		}
	}

	snap(`Start at ${fmt(rootF)} with an f-limit of infinity.`, null, Infinity);
	rbfs(rootF, Infinity);
	if (found) {
		const g = found as FNode;
		shown = [];
		snap(
			`${nameOf(p, g)} is a goal. Path cost ${round(g.g)}.`,
			g.key,
			Infinity,
			pathOf(g).map((n) => n.key)
		);
		return { steps, outcome: 'found', ...done(g), expanded, maxFrontier };
	}
	snap('No solution found.', null, Infinity);
	return {
		steps,
		outcome: 'failure',
		path: null,
		actions: null,
		cost: null,
		expanded,
		maxFrontier
	};
}

/**
 * Simplified memory-bounded A* (SMA*): A* that keeps at most `memory` nodes.
 * When memory is full it drops the worst leaf (highest f, oldest on ties) and
 * remembers its f in the parent, so the parent is regenerated only when it
 * becomes the best choice again.
 */
export function smaStar<S>(p: SearchProblem<S>, memory: number, maxSteps = 400): SearchResult {
	interface MNode {
		node: SearchNode<S>;
		f: number;
		parent: MNode | null;
		children: MNode[];
		/** Successors not yet generated (by index into the successor list) */
		next: number;
		total: number;
		/** Best f of children that were forgotten */
		forgotten: number;
		id: number;
	}
	const steps: SearchStep[] = [];
	const tree = new TreeLog();
	const explored: string[] = [];
	let expanded = 0;
	let maxFrontier = 0;
	let ids = 0;
	const f = (n: SearchNode<S>) => n.g + hOf(p, n.state);
	const root = rootNode(p);
	const rootM: MNode = {
		node: root,
		f: f(root),
		parent: null,
		children: [],
		next: 0,
		total: -1,
		forgotten: Infinity,
		id: ids++
	};
	const inMemory = new Set<MNode>([rootM]);
	const leaves = () =>
		[...inMemory].filter(
			(m) => m.children.length === 0 || m.next < m.total || m.forgotten < Infinity
		);
	const snap = (caption: string, exp: string | null, path: string[] | null = null) =>
		recordable(steps.length, path) &&
		steps.push({
			caption,
			expanded: exp,
			frontier: leaves()
				.sort((a, b) => a.f - b.f)
				.map((m) => entry(p, m.node, m.f)),
			explored: explored.slice(),
			tree: tree.snapshot(),
			path
		});

	const succCache = new Map<MNode, SearchNode<S>[]>();
	const successorsOf = (m: MNode) => {
		let s = succCache.get(m);
		if (!s) {
			const onPath = new Set(pathOf(m.node).map((n) => n.key));
			s = childNodes(p, m.node).filter((c) => !onPath.has(c.key));
			succCache.set(m, s);
			m.total = s.length;
		}
		return s;
	};
	const depthOf = (m: MNode) => m.node.depth;

	snap(
		`Start with ${nameOf(p, root)} (f = ${round(rootM.f)}). Memory holds ${memory} nodes.`,
		null
	);
	for (let iter = 0; iter < maxSteps; iter++) {
		const open = leaves();
		if (!open.length) break;
		// Best: lowest f, deepest on ties
		open.sort((a, b) => a.f - b.f || depthOf(b) - depthOf(a));
		const best = open[0];
		if (best.f === Infinity) break;
		if (p.isGoal(best.node.state)) {
			explored.push(best.node.key);
			snap(
				`${nameOf(p, best.node)} is a goal with f = ${round(best.f)}. Path cost ${round(best.node.g)}.`,
				best.node.key,
				pathOf(best.node).map((n) => n.key)
			);
			return { steps, outcome: 'found', ...done(best.node), expanded, maxFrontier };
		}
		const succ = successorsOf(best);
		if (best.next >= best.total && best.forgotten < Infinity) {
			// Regenerate forgotten children
			best.next = 0;
			best.forgotten = Infinity;
		}
		// Skip children that are still in memory
		while (best.next < best.total && best.children.some((c) => c.node.key === succ[best.next].key))
			best.next++;
		let caption: string;
		if (best.next < best.total) {
			const child = succ[best.next++];
			const isDeadEnd = !p.isGoal(child.state) && depthOf(best) + 1 >= memory - 1;
			const cf = isDeadEnd ? Infinity : Math.max(best.f, f(child));
			const cm: MNode = {
				node: child,
				f: cf,
				parent: best,
				children: [],
				next: 0,
				total: -1,
				forgotten: Infinity,
				id: ids++
			};
			best.children.push(cm);
			inMemory.add(cm);
			tree.add(child);
			explored.push(best.node.key);
			expanded++;
			caption = `Generate ${nameOf(p, child)} from ${nameOf(p, best.node)}, the best leaf. Its f is ${cf === Infinity ? 'infinity, because memory is too small to go deeper' : round(cf)}.`;
		} else {
			caption = `${nameOf(p, best.node)} has no more children to generate.`;
		}
		// When all children are generated, update the parent's f to the best child (backed-up value)
		for (let m: MNode | null = best; m; m = m.parent) {
			if (m.next >= m.total && m.total >= 0) {
				const bestChild = Math.min(...m.children.map((c) => c.f), m.forgotten);
				if (bestChild > m.f) m.f = bestChild;
			}
		}
		// Drop the worst leaf when memory is over the limit
		while (inMemory.size > memory) {
			const candidates = [...inMemory].filter((m) => m.children.length === 0 && m !== rootM);
			candidates.sort((a, b) => b.f - a.f || depthOf(a) - depthOf(b));
			const worst = candidates[0];
			if (!worst || !worst.parent) break;
			const parent = worst.parent;
			parent.children = parent.children.filter((c) => c !== worst);
			parent.forgotten = Math.min(parent.forgotten, worst.f);
			inMemory.delete(worst);
			caption += ` Memory is full, so forget ${nameOf(p, worst.node)} (f = ${round(worst.f)}) and remember its f in ${nameOf(p, parent.node)}.`;
		}
		maxFrontier = Math.max(maxFrontier, inMemory.size);
		snap(caption, best.node.key);
	}
	snap('No solution fits in the available memory.', null);
	return {
		steps,
		outcome: 'failure',
		path: null,
		actions: null,
		cost: null,
		expanded,
		maxFrontier
	};
}
