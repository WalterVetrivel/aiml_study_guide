/**
 * Shared types for the search engine. A problem is described by its successor
 * function, so the same algorithms run on road maps, grids and puzzles.
 */
import type { Step } from '#lib/viz/core/stepper.svelte';

export interface Successor<S> {
	action: string;
	state: S;
	cost: number;
}

export interface SearchProblem<S> {
	initial: S;
	isGoal(state: S): boolean;
	successors(state: S): Successor<S>[];
	/** A unique string for a state, used for the explored set */
	key(state: S): string;
	/** Heuristic estimate h(n) of the cost to the nearest goal */
	h?(state: S): number;
	/** Short name for captions; defaults to the key */
	label?(state: S): string;
}

export interface SearchNode<S> {
	state: S;
	key: string;
	parent: SearchNode<S> | null;
	action: string | null;
	/** Path cost from the start, g(n) */
	g: number;
	depth: number;
}

export interface FrontierEntry {
	key: string;
	g: number;
	h: number;
	f: number;
	depth: number;
}

export interface SearchStep extends Step {
	/** Node expanded in this step, if any */
	expanded: string | null;
	frontier: FrontierEntry[];
	explored: string[];
	/** Search tree edges found so far: child key to parent key */
	tree: [string, string][];
	/** Solution path, set on the final step when one is found */
	path: string[] | null;
	/** Depth limit (DLS, IDS) or f-cost bound (IDA*, RBFS) in force, if any */
	limit?: number;
	/** Second frontier and explored set, for bidirectional search */
	back?: { frontier: FrontierEntry[]; explored: string[] };
}

export type Outcome = 'found' | 'failure' | 'cutoff';

export interface SearchResult {
	steps: SearchStep[];
	outcome: Outcome;
	/** Keys from start to goal */
	path: string[] | null;
	actions: string[] | null;
	cost: number | null;
	/** Number of node expansions */
	expanded: number;
	/** Largest number of nodes held on the frontier at one time */
	maxFrontier: number;
}
