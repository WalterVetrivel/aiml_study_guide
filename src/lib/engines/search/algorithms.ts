/** Registry of search algorithms for the figures' algorithm picker */
import { aStar, greedyBestFirst, idaStar, recursiveBestFirst, smaStar } from './informed';
import {
	bidirectional,
	breadthFirst,
	depthFirst,
	depthLimited,
	iterativeDeepening,
	uniformCost
} from './uninformed';
import type { SearchProblem, SearchResult } from './types';

export type AlgorithmId =
	| 'bfs'
	| 'ucs'
	| 'dfs'
	| 'dls'
	| 'ids'
	| 'bidirectional'
	| 'greedy'
	| 'astar'
	| 'idastar'
	| 'rbfs'
	| 'smastar';

export interface RunOptions<S> {
	/** Depth limit for depth-limited search */
	limit?: number;
	/** Node limit for SMA* */
	memory?: number;
	/** Goal state, needed by bidirectional search */
	goal?: S;
}

export interface AlgorithmInfo {
	id: AlgorithmId;
	name: string;
	informed: boolean;
	/** What the frontier is, in one phrase */
	frontier: string;
	run<S>(p: SearchProblem<S>, o: RunOptions<S>): SearchResult;
}

export const algorithms: AlgorithmInfo[] = [
	{
		id: 'bfs',
		name: 'Breadth-first search',
		informed: false,
		frontier: 'FIFO queue',
		run: (p) => breadthFirst(p)
	},
	{
		id: 'ucs',
		name: 'Uniform-cost search',
		informed: false,
		frontier: 'Priority queue by g(n)',
		run: (p) => uniformCost(p)
	},
	{
		id: 'dfs',
		name: 'Depth-first search',
		informed: false,
		frontier: 'LIFO stack',
		run: (p) => depthFirst(p)
	},
	{
		id: 'dls',
		name: 'Depth-limited search',
		informed: false,
		frontier: 'LIFO stack',
		run: (p, o) => depthLimited(p, o.limit ?? 3)
	},
	{
		id: 'ids',
		name: 'Iterative deepening search',
		informed: false,
		frontier: 'LIFO stack',
		run: (p) => iterativeDeepening(p)
	},
	{
		id: 'bidirectional',
		name: 'Bidirectional search',
		informed: false,
		frontier: 'Two FIFO queues',
		run: (p, o) => (o.goal !== undefined ? bidirectional(p, o.goal) : breadthFirst(p))
	},
	{
		id: 'greedy',
		name: 'Greedy best-first search',
		informed: true,
		frontier: 'Priority queue by h(n)',
		run: (p) => greedyBestFirst(p)
	},
	{
		id: 'astar',
		name: 'A* search',
		informed: true,
		frontier: 'Priority queue by f(n) = g(n) + h(n)',
		run: (p) => aStar(p)
	},
	{
		id: 'idastar',
		name: 'Iterative deepening A* (IDA*)',
		informed: true,
		frontier: 'LIFO stack with an f bound',
		run: (p) => idaStar(p)
	},
	{
		id: 'rbfs',
		name: 'Recursive best-first search (RBFS)',
		informed: true,
		frontier: 'Children of the current path',
		run: (p) => recursiveBestFirst(p)
	},
	{
		id: 'smastar',
		name: 'Simplified memory-bounded A* (SMA*)',
		informed: true,
		frontier: 'Leaves in memory',
		run: (p, o) => smaStar(p, o.memory ?? 8)
	}
];

export const algorithmById = (id: AlgorithmId) => algorithms.find((a) => a.id === id)!;
