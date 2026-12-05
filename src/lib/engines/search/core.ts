import type { FrontierEntry, SearchNode, SearchProblem } from './types';

export function rootNode<S>(p: SearchProblem<S>): SearchNode<S> {
	return { state: p.initial, key: p.key(p.initial), parent: null, action: null, g: 0, depth: 0 };
}

export function childNodes<S>(p: SearchProblem<S>, node: SearchNode<S>): SearchNode<S>[] {
	return p.successors(node.state).map((s) => ({
		state: s.state,
		key: p.key(s.state),
		parent: node,
		action: s.action,
		g: node.g + s.cost,
		depth: node.depth + 1
	}));
}

export function pathOf<S>(node: SearchNode<S>): SearchNode<S>[] {
	const out: SearchNode<S>[] = [];
	for (let n: SearchNode<S> | null = node; n; n = n.parent) out.unshift(n);
	return out;
}

export function entry<S>(p: SearchProblem<S>, n: SearchNode<S>, f?: number): FrontierEntry {
	const h = p.h ? p.h(n.state) : 0;
	return { key: n.key, g: n.g, h, f: f ?? n.g + h, depth: n.depth };
}

export function nameOf<S>(p: SearchProblem<S>, n: SearchNode<S>): string {
	return p.label ? p.label(n.state) : n.key;
}

/** Lists names as "A, B and C" */
export function listNames(names: string[]): string {
	if (names.length === 0) return 'nothing';
	if (names.length === 1) return names[0];
	return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Records the search tree as child-to-parent edges, without duplicates */
export class TreeLog {
	edges: [string, string][] = [];
	#seen = new Set<string>();
	add<S>(n: SearchNode<S>) {
		if (!n.parent) return;
		const id = `${n.key}<${n.parent.key}`;
		if (this.#seen.has(id)) return;
		this.#seen.add(id);
		this.edges.push([n.key, n.parent.key]);
	}
	snapshot(): [string, string][] {
		return this.edges.slice();
	}
}

/** A stable priority queue: lower priority first, ties in insertion order */
export class PriorityQueue<T> {
	#items: { item: T; priority: number; order: number }[] = [];
	#counter = 0;
	push(item: T, priority: number) {
		this.#items.push({ item, priority, order: this.#counter++ });
		this.#items.sort((a, b) => a.priority - b.priority || a.order - b.order);
	}
	pop(): T | undefined {
		return this.#items.shift()?.item;
	}
	remove(match: (item: T) => boolean) {
		this.#items = this.#items.filter((x) => !match(x.item));
	}
	get size() {
		return this.#items.length;
	}
	items(): T[] {
		return this.#items.map((x) => x.item);
	}
}

/** Figures replay at most this many steps; longer searches still run to the end */
export const MAX_RECORDED_STEPS = 400;

/** Keeps recording until the cap, but always records the final step with the solution */
export function recordable(count: number, path: string[] | null): boolean {
	return count < MAX_RECORDED_STEPS || path !== null;
}
