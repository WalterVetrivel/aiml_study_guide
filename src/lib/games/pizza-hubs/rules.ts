/**
 * The rules of Pizza Hubs. The houses are the points, and the hubs are the centroids. The k-means
 * engine of the topic page does the work, so the map always shows what the algorithm does.
 */
import { kMeans, type KMeansStep } from '#lib/engines/ml/unsupervised';

export type Point = [x: number, y: number];

/** The map in kilometres */
export const WIDTH = 20;
export const HEIGHT = 15;
/** A pizza is late when the house is further from its hub than this */
export const REACH = 2.5;
/** What a day costs, in rupees */
export const RENT = 4000;
export const COURIER = 2000;
export const PER_ERROR = 100;

export const distance = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export interface Plan {
	houses: Point[];
	/** Where the hubs start */
	hubs: Point[];
	/** The house that gets its own courier, and is not a part of the clusters */
	apart?: number;
}

export interface Day {
	/** Each assignment and each move, in order. The first one has only the hubs. */
	steps: KMeansStep[];
	/** The hub of each house at the end. The house with its own courier has none. */
	hubOf: (number | undefined)[];
	late: number[];
	/** The sum of the squared distances */
	error: number;
	cost: number;
}

/** Runs k-means until no house changes its hub */
export function run({ houses, hubs, apart }: Plan): Day {
	const kept = houses.flatMap((_, i) => (i === apart ? [] : [i]));
	const { steps } = kMeans(
		kept.map((i) => houses[i]),
		hubs.length,
		() => 0,
		50,
		hubs
	);
	// The assignments of the engine count without the house that is apart
	const full = steps.map((step) => ({
		...step,
		assignments: houses.map((_, i) => (i === apart ? -1 : step.assignments[kept.indexOf(i)]))
	}));
	const last = full[full.length - 1];
	const late = kept.filter((i) => distance(houses[i], last.centroids[last.assignments[i]]) > REACH);
	return {
		steps: full,
		hubOf: last.assignments.map((hub) => (hub < 0 ? undefined : hub)),
		late,
		error: last.sse,
		cost:
			hubs.length * RENT + (apart === undefined ? 0 : COURIER) + Math.round(last.sse * PER_ERROR)
	};
}

/** Starting points that are far apart: each new one is the house that is furthest from the others */
export function spread(houses: Point[], count: number): Point[] {
	const found = [houses[0]];
	while (found.length < count) {
		const gap = (house: Point) => Math.min(...found.map((other) => distance(house, other)));
		found.push(houses.reduce((far, house) => (gap(house) > gap(far) ? house : far)));
	}
	return found;
}

export const letter = (hub: number) => 'ABCDEFG'[hub];
