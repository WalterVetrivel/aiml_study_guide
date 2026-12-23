/** The missionaries and cannibals problem, with three of each and a boat for two. */
import type { SearchProblem } from '../types';

/** Missionaries, cannibals and boats (1 or 0) on the left bank */
export type LeftBank = [missionaries: number, cannibals: number, boat: number];

/** The five possible boat loads */
const loads: [number, number][] = [
	[1, 0],
	[0, 1],
	[2, 0],
	[0, 2],
	[1, 1]
];

/** Missionaries are safe on a bank if they are not outnumbered, or if none are there */
const safe = (m: number, c: number) => m === 0 || m >= c;

const name = ([m, c]: [number, number]) => [m && `${m}M`, c && `${c}C`].filter(Boolean).join(', ');

export function riverCrossing(): SearchProblem<LeftBank> {
	return {
		initial: [3, 3, 1],
		isGoal: ([m, c, boat]) => m + c + boat === 0,
		successors: ([m, c, boat]) => {
			const way = boat ? -1 : 1;
			return loads
				.map((load) => ({
					action: name(load),
					state: [m + way * load[0], c + way * load[1], 1 - boat] as LeftBank,
					cost: 1
				}))
				.filter(
					({ state: [x, y] }) =>
						x >= 0 && x <= 3 && y >= 0 && y <= 3 && safe(x, y) && safe(3 - x, 3 - y)
				);
		},
		key: (s) => s.join()
	};
}

/** The solution in the unit notes: the left bank at the start and after each crossing */
export const crossings: LeftBank[] = [
	[3, 3, 1],
	[2, 2, 0],
	[3, 2, 1],
	[3, 0, 0],
	[3, 1, 1],
	[1, 1, 0],
	[2, 2, 1],
	[0, 2, 0],
	[0, 3, 1],
	[0, 1, 0],
	[0, 2, 1],
	[0, 0, 0]
];

/** Who crosses to get from one state to the next, such as "1M, 1C" */
export const crossingLoad = (from: LeftBank, to: LeftBank) =>
	name([Math.abs(from[0] - to[0]), Math.abs(from[1] - to[1])]);
