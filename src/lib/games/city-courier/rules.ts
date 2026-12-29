/** The rules of City Courier: search for a route, drive it, deliver, and watch the clock. No drawing here. */
import { algorithmById, type AlgorithmId, type SearchResult } from '#lib/engines/search';
import { exits, routeProblem, type Town } from '../city/town';
import type { Direction } from '../types';

/** The algorithms that a student can choose. "signs" is A* that trusts the broken signs. */
export type Choice = 'bfs' | 'dfs' | 'ucs' | 'greedy' | 'astar' | 'signs';

export interface Job {
	town: Town;
	/** The van starts at the first junction, and takes a parcel to each of the others in turn */
	stops: string[];
	/** Minutes for each junction that a search expands */
	searchCost: number;
	/** Minutes that the broken signs add to the estimates */
	signs?: Partial<Record<string, number>>;
	/** Minutes on the clock */
	clock: number;
}

export interface State {
	at: string;
	left: number;
	/** Parcels delivered so far */
	delivered: number;
	/** The algorithm chosen for each parcel */
	choices: Choice[];
	end?: 'done' | 'late';
}

export const start = (job: Job): State => ({
	at: job.stops[0],
	left: job.clock,
	delivered: 0,
	choices: []
});

/** Where the parcel in the van goes. After the last delivery, it stays the last stop. */
export const goalOf = (job: Job, state: State) =>
	job.stops[Math.min(state.delivered + 1, job.stops.length - 1)];

/** What an algorithm finds between two junctions */
export function find(job: Job, choice: Choice, from: string, to: string): SearchResult {
	const id: AlgorithmId = choice === 'signs' ? 'astar' : choice;
	const signs = choice === 'signs' ? job.signs : undefined;
	return algorithmById(id).run(routeProblem(job.town, from, to, signs), {});
}

export const searchTime = (job: Job, result: SearchResult) => result.expanded * job.searchCost;

/** The clock may show 0 only when the van is already at the last stop */
function spend(job: Job, state: State, minutes: number): State {
	const left = state.left - minutes;
	const last = state.delivered === job.stops.length - 2 && state.at === goalOf(job, state);
	const late = left < 0 || (left === 0 && !last);
	return { ...state, left: Math.max(0, left), end: late ? 'late' : undefined };
}

export function search(job: Job, state: State, choice: Choice) {
	const result = find(job, choice, state.at, goalOf(job, state));
	const next = spend(job, state, searchTime(job, result));
	return { result, next: { ...next, choices: [...state.choices, choice] } };
}

export function drive(job: Job, state: State, way: Direction): State {
	const road = exits(job.town, state.at)[way];
	if (!road || state.end) return state;
	return spend(job, { ...state, at: road.to }, road.cost);
}

export function deliver(job: Job, state: State): State {
	if (state.end || state.at !== goalOf(job, state)) return state;
	const delivered = state.delivered + 1;
	return { ...state, delivered, end: delivered === job.stops.length - 1 ? 'done' : undefined };
}

/** Uses these algorithms, one for each parcel, and drives exactly what they find */
export function follow(job: Job, choices: Choice[]): State {
	let state = start(job);
	for (const choice of choices) {
		const { result, next } = search(job, state, choice);
		state = next;
		for (const way of result.actions ?? []) state = drive(job, state, way as Direction);
		state = deliver(job, state);
		if (state.end) break;
	}
	return state;
}
