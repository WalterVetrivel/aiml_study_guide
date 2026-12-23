/**
 * Colouring the map of Australia one step at a time, for worked examples that
 * follow a fixed list of choices instead of running a whole search.
 */
import type { Step } from '#lib/viz/core/stepper.svelte';
import { australia, type Assignment, type Value } from './csp';

export interface MapMove {
	caption: string;
	/** Give a region a colour */
	assign?: [region: string, colour: Value];
	/** Delete a colour from the domain of a region */
	remove?: [region: string, colour: Value];
}

export interface MapStep extends Step {
	assignment: Assignment;
	domains: Record<string, Value[]>;
	current?: string;
}

/**
 * Plays the moves. With forward checking, giving a region a colour also deletes
 * that colour from the neighbours that have no colour yet.
 */
export function mapSteps(moves: MapMove[], forwardChecking = true): MapStep[] {
	const map = australia();
	const steps: MapStep[] = [
		{
			caption: 'Every region can still be red, green or blue.',
			assignment: {},
			domains: map.domains
		}
	];
	for (const { caption, assign, remove } of moves) {
		const last = steps[steps.length - 1];
		const assignment = { ...last.assignment };
		const domains = { ...last.domains };
		if (assign) {
			const [region, colour] = assign;
			assignment[region] = colour;
			domains[region] = [colour];
			if (forwardChecking)
				for (const n of map.neighbours[region])
					if (assignment[n] === undefined) domains[n] = domains[n].filter((c) => c !== colour);
		}
		if (remove) domains[remove[0]] = domains[remove[0]].filter((c) => c !== remove[1]);
		steps.push({ caption, assignment, domains, current: (assign ?? remove)?.[0] });
	}
	return steps;
}
