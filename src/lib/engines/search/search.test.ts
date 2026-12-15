import { describe, expect, it } from 'vitest';
import {
	aStar,
	bidirectional,
	breadthFirst,
	depthFirst,
	depthLimited,
	eightPuzzle,
	graphProblem,
	type GraphMap,
	greedyBestFirst,
	gridProblem,
	idaStar,
	iterativeDeepening,
	manhattan,
	misplacedTiles,
	parseGrid,
	recursiveBestFirst,
	romania,
	sampleGrid,
	smaStar,
	uniformCost,
	waterJug,
	type SearchResult
} from './index';

const toBucharest = () => graphProblem(romania, 'Arad', 'Bucharest');
const optimal = ['Arad', 'Sibiu', 'Rimnicu Vilcea', 'Pitesti', 'Bucharest'];
const viaFagaras = ['Arad', 'Sibiu', 'Fagaras', 'Bucharest'];

/** Every consecutive pair on the path must be a road */
function isRoadPath(path: string[]) {
	return path.every(
		(c, i) =>
			i === 0 ||
			romania.edges.some(
				([a, b]) => (a === path[i - 1] && b === c) || (b === path[i - 1] && a === c)
			)
	);
}

const expandedOrder = (r: SearchResult) => r.steps.map((s) => s.expanded).filter((x) => x !== null);

describe('Romania (textbook figures)', () => {
	it('BFS finds the fewest-steps path, which is not the cheapest', () => {
		const r = breadthFirst(toBucharest());
		expect(r.path).toEqual(viaFagaras);
		expect(r.cost).toBe(450);
	});

	it('uniform-cost search finds the cheapest path, 418 km', () => {
		const r = uniformCost(toBucharest());
		expect(r.path).toEqual(optimal);
		expect(r.cost).toBe(418);
	});

	it('A* finds 418 km and expands nodes in the textbook order', () => {
		const r = aStar(toBucharest());
		expect(r.path).toEqual(optimal);
		expect(r.cost).toBe(418);
		expect(expandedOrder(r)).toEqual([
			'Arad',
			'Sibiu',
			'Rimnicu Vilcea',
			'Fagaras',
			'Pitesti',
			'Bucharest'
		]);
	});

	it('A* frontier values match the textbook: Sibiu 393, Timisoara 447, Zerind 449', () => {
		const r = aStar(toBucharest());
		const afterArad = r.steps[1].frontier.map((e) => [e.key, e.f]);
		expect(afterArad).toEqual([
			['Sibiu', 393],
			['Timisoara', 447],
			['Zerind', 449]
		]);
	});

	it('greedy best-first goes via Fagaras (450 km) and expands only 3 nodes', () => {
		const r = greedyBestFirst(toBucharest());
		expect(r.path).toEqual(viaFagaras);
		expect(r.expanded).toBe(3);
	});

	it('DFS finds some valid path', () => {
		const r = depthFirst(toBucharest());
		expect(r.outcome).toBe('found');
		expect(isRoadPath(r.path!)).toBe(true);
	});

	it('depth-limited search reports cutoff below the solution depth', () => {
		expect(depthLimited(toBucharest(), 2).outcome).toBe('cutoff');
		expect(depthLimited(toBucharest(), 3).outcome).toBe('found');
	});

	it('iterative deepening finds the shallowest solution', () => {
		const r = iterativeDeepening(toBucharest());
		expect(r.path).toEqual(viaFagaras);
		expect(r.steps.some((s) => s.caption.startsWith('Iteration 4'))).toBe(true);
	});

	it('bidirectional search meets in the middle with a valid path', () => {
		const r = bidirectional(toBucharest(), 'Bucharest');
		expect(r.outcome).toBe('found');
		expect(r.path![0]).toBe('Arad');
		expect(r.path!.at(-1)).toBe('Bucharest');
		expect(isRoadPath(r.path!)).toBe(true);
	});

	it('IDA*, RBFS and SMA* find the optimal 418 km path', () => {
		for (const r of [
			idaStar(toBucharest()),
			recursiveBestFirst(toBucharest()),
			smaStar(toBucharest(), 20)
		]) {
			expect(r.path).toEqual(optimal);
			expect(r.cost).toBe(418);
		}
	});

	it('RBFS backs up the value 417 to Rimnicu Vilcea, as in the textbook', () => {
		const r = recursiveBestFirst(toBucharest());
		expect(r.steps.some((s) => s.caption.includes('back up 417'))).toBe(true);
	});

	it('SMA* still finds a solution when memory is tight', () => {
		const r = smaStar(toBucharest(), 6);
		expect(r.outcome).toBe('found');
		expect(isRoadPath(r.path!)).toBe(true);
	});
});

describe('8-puzzle', () => {
	it('matches the textbook heuristic values for the example start state', () => {
		// Start 7 2 4 / 5 _ 6 / 8 3 1 with goal _ 1 2 / 3 4 5 / 6 7 8
		expect(misplacedTiles('724506831', '012345678')).toBe(8);
		expect(manhattan('724506831', '012345678')).toBe(18);
	});

	it('A* and BFS solve a two-move puzzle in two moves', () => {
		const p = eightPuzzle('123405786');
		expect(aStar(p).cost).toBe(2);
		expect(breadthFirst(p).path!.length).toBe(3);
	});

	it('A* with Manhattan distance expands fewer nodes than with misplaced tiles', () => {
		// Scramble the goal with a fixed sequence of blank moves
		let start = '123456780';
		const p0 = eightPuzzle(start);
		for (const i of [0, 3, 0, 2, 1, 3, 1, 2, 0, 3, 0, 3, 1, 2, 1, 2, 0, 3]) {
			const succ = p0.successors(start);
			start = succ[i % succ.length].state;
		}
		const a = aStar(eightPuzzle(start, 'manhattan'));
		const b = aStar(eightPuzzle(start, 'misplaced'));
		expect(a.cost).toBe(b.cost);
		expect(a.expanded).toBeLessThan(b.expanded);
	}, 20000);
});

describe('Water jug', () => {
	it('BFS measures 2 litres with a 4 and a 3 litre jug in 4 steps', () => {
		const r = breadthFirst(waterJug(4, 3, 2));
		expect(r.cost).toBe(4);
		expect(r.path!.at(-1)).toBe('(4,2)');
	});
});

describe('Grid', () => {
	it('A* and BFS find equally short paths; A* expands fewer cells', () => {
		const p = gridProblem(parseGrid(sampleGrid));
		const a = aStar(p);
		const b = breadthFirst(p);
		expect(a.cost).toBe(b.path!.length - 1);
		expect(a.expanded).toBeLessThan(b.expanded);
	});
});

describe('directed graphs in the given order', () => {
	// The example graph from the unit slides: 0 is the start, 3 the goal
	const slides: GraphMap = {
		nodes: { '0': [0, 0], '5': [1, 0], '2': [0, 1], '4': [1, 1], '3': [0, 2], '1': [1, 2] },
		edges: [
			['0', '5', 1],
			['0', '2', 1],
			['5', '4', 1],
			['2', '4', 1],
			['2', '3', 1],
			['4', '1', 1],
			['4', '2', 1]
		],
		directed: true,
		ordered: true
	};

	it('BFS finds 0, 2, 3', () => {
		expect(breadthFirst(graphProblem(slides, '0', '3')).path).toEqual(['0', '2', '3']);
	});

	it('DFS follows the first successor down: 0, 5, 4, 2, 3', () => {
		expect(depthFirst(graphProblem(slides, '0', '3')).path).toEqual(['0', '5', '4', '2', '3']);
	});

	it('does not travel an edge backwards', () => {
		expect(breadthFirst(graphProblem(slides, '3', '0')).outcome).toBe('failure');
	});
});

describe('informed search on the small example graph', () => {
	const small: GraphMap = {
		nodes: { S: [0, 0], A: [0, 0], B: [0, 0], C: [0, 0], G: [0, 0] },
		edges: [
			['S', 'A', 1],
			['S', 'B', 4],
			['A', 'B', 2],
			['A', 'C', 5],
			['A', 'G', 12],
			['B', 'C', 2],
			['C', 'G', 3]
		],
		h: { S: 7, A: 6, B: 4, C: 2, G: 0 }
	};

	it('greedy best-first returns S, B, C, G with cost 9', () => {
		const r = greedyBestFirst(graphProblem(small, 'S', 'G'));
		expect(r.path).toEqual(['S', 'B', 'C', 'G']);
		expect(r.cost).toBe(9);
	});

	it('A* returns the optimal S, A, B, C, G with cost 8', () => {
		const r = aStar(graphProblem(small, 'S', 'G'));
		expect(r.path).toEqual(['S', 'A', 'B', 'C', 'G']);
		expect(r.cost).toBe(8);
	});
});
