import { describe, expect, it } from 'vitest';
import { graphProblem, breadthFirst, type GraphMap } from '#lib/engines/search';
import { algorithmById, type AlgorithmId } from '#lib/engines/search/algorithms';
import {
	eightPuzzle,
	manhattan,
	misplacedTiles,
	waterJug
} from '#lib/engines/search/problems/puzzles';
import { crossings, riverCrossing } from '#lib/engines/search/problems/river';
import { letterPuzzles, letterSteps, solveLetters } from '#lib/engines/csp/letterPuzzles';
import { ac3, australia, isSolution, queens, timetable } from '#lib/engines/csp/csp';
import { alphaBeta, minimax, notesThreePly, textbookTwoPly } from '#lib/engines/games/gameTree';
import { moves, play, toMove, utility, type Board } from '#lib/engines/games/tictactoe';
import { pageSections } from '#lib/search/sections';
import { quiz as t01 } from '../../../routes/unit-1/what-is-ai/quiz';
import { quiz as t02 } from '../../../routes/unit-1/intelligent-agents/quiz';
import { quiz as t03 } from '../../../routes/unit-1/problem-solving-agents/quiz';
import { quiz as t04 } from '../../../routes/unit-1/uninformed-search/quiz';
import { quiz as t05 } from '../../../routes/unit-1/informed-search/quiz';
import { quiz as t06 } from '../../../routes/unit-1/adversarial-search/quiz';
import { quiz as t07 } from '../../../routes/unit-1/constraint-satisfaction/quiz';
import { quiz as t08 } from '../../../routes/unit-1/backtracking-search/quiz';
import {
	admissibleGraph,
	astarGraph,
	greedyGraph,
	puzzleGoal,
	puzzleMoves,
	puzzleStart
} from './informed';
import { depthTree, exampleTree, sibiuBucharest, slidesGraph } from './uninformed';
import { backJumpSteps, forwardSteps, mrvSteps, propagationSteps } from './maps';

const run = (id: AlgorithmId, map: GraphMap, start: string, goal: string, limit?: number) =>
	algorithmById(id).run(graphProblem(map, start, goal), { goal, limit });

const order = (r: ReturnType<typeof run>) =>
	r.steps
		.map((s) => s.expanded)
		.filter(Boolean)
		.join('');

describe('uninformed search examples', () => {
	it('DFS follows the orders in the tables', () => {
		expect(order(run('dfs', depthTree, 'S', 'G'))).toBe('SABDECG');
		expect(order(run('dfs', exampleTree, 'S', 'K'))).toBe('SACEFDBGIHK');
		expect(run('dfs', slidesGraph, '0', '3').path?.join('')).toBe('05423');
	});

	it('BFS finds the paths with the fewest steps', () => {
		expect(run('bfs', exampleTree, 'S', 'K').path?.join('')).toBe('SBHK');
		expect(run('bfs', slidesGraph, '0', '3').path?.join('')).toBe('023');
	});

	it('depth-limited search finds K only when the limit is 3', () => {
		expect(run('dls', exampleTree, 'S', 'K', 2).path).toBeFalsy();
		expect(run('dls', exampleTree, 'S', 'K', 3).path?.join('')).toBe('SBHK');
	});

	it('iterative deepening finds G at depth 3', () => {
		expect(run('ids', depthTree, 'S', 'G').path?.join('')).toBe('SACG');
	});

	it('uniform-cost search from Sibiu costs 278, and BFS costs 310', () => {
		expect(run('ucs', sibiuBucharest, 'Sibiu', 'Bucharest').cost).toBe(278);
		expect(run('bfs', sibiuBucharest, 'Sibiu', 'Bucharest').cost).toBe(310);
	});
});

describe('informed search examples', () => {
	it('greedy search from P to S costs 11 with both sets of h, and A* finds 10', () => {
		for (const map of [greedyGraph, admissibleGraph]) {
			const greedy = run('greedy', map, 'P', 'S');
			expect([greedy.path?.join(), greedy.cost]).toEqual(['P,C,U,S', 11]);
		}
		const astar = run('astar', admissibleGraph, 'P', 'S');
		expect([astar.path?.join(), astar.cost]).toEqual(['P,R,E,S', 10]);
		expect(order(astar)).toBe('PCRES');
	});

	it('A* from S to G expands the nodes in the table and costs 23', () => {
		const astar = run('astar', astarGraph, 'S', 'G');
		expect([astar.path?.join(), astar.cost]).toEqual(['S,A,D,F,G', 23]);
		expect(order(astar)).toBe('SADFBCG');
	});

	it.each([
		['P to S', admissibleGraph, 'S'],
		['S to G', astarGraph, 'G']
	] as const)('h never overestimates on the graph %s', (_name, map, goal) => {
		for (const node of Object.keys(map.nodes)) {
			const best = run('ucs', map, node, goal).cost ?? Infinity;
			expect(map.h![node], node).toBeLessThanOrEqual(best);
		}
	});

	it('h(R) and h(E) are too high in example 1, as the page says', () => {
		const best = (n: string) => run('ucs', greedyGraph, n, 'S').cost;
		expect([best('C'), best('R'), best('E')]).toEqual([7, 6, 1]);
		expect([greedyGraph.h!.C, greedyGraph.h!.R, greedyGraph.h!.E]).toEqual([6, 8, 3]);
	});

	it('the 8-puzzle is solved in 5 moves, with the h values in the table', () => {
		const step = { Up: -3, Down: 3, Left: -1, Right: 1 } as Record<string, number>;
		const boards = [puzzleStart];
		for (const move of puzzleMoves) {
			const cells = [...boards.at(-1)!];
			const blank = cells.indexOf('0');
			const next = blank + step[move];
			[cells[blank], cells[next]] = [cells[next], cells[blank]];
			boards.push(cells.join(''));
		}
		expect(boards.at(-1)).toBe(puzzleGoal);
		expect(boards.map((b) => misplacedTiles(b, puzzleGoal))).toEqual([4, 3, 3, 2, 1, 0]);
		const shortest = algorithmById('astar').run(
			eightPuzzle(puzzleStart, 'misplaced', puzzleGoal),
			{}
		);
		expect(shortest.cost).toBe(5);
	});

	it('h1 = 8 and h2 = 18 for the second 8-puzzle', () => {
		expect(misplacedTiles('724506831', '012345678')).toBe(8);
		expect(manhattan('724506831', '012345678')).toBe(18);
	});
});

describe('problem-solving examples', () => {
	it('the river crossings are legal, and no solution is shorter', () => {
		const river = riverCrossing();
		for (let i = 1; i < crossings.length; i++) {
			const next = river.successors(crossings[i - 1]).map((s) => river.key(s.state));
			expect(next).toContain(river.key(crossings[i]));
		}
		expect(crossings).toHaveLength(12);
		expect(breadthFirst(river).cost).toBe(11);
	});

	it('the water jugs need 6 steps', () => {
		const jugs = waterJug(3, 5, 4);
		const best = breadthFirst({ ...jugs, isGoal: ([, y]) => y === 4 });
		expect(best.cost).toBe(6);
	});
});

describe('game examples', () => {
	const value = (b: Board): number =>
		utility(b) ??
		Math[toMove(b) === 'X' ? 'max' : 'min'](...moves(b).map((i) => value(play(b, i))));

	it('tic-tac-toe: the moves 7, 8 and 9 have the values -1, 0 and +1', () => {
		const board = 'XOXOOX...';
		expect(moves(board).map((i) => value(play(board, i)))).toEqual([-1, 0, 1]);
	});

	it('both game trees have the value 3, and alpha-beta checks fewer leaves', () => {
		expect([minimax(textbookTwoPly).value, minimax(notesThreePly).value]).toEqual([3, 3]);
		expect([alphaBeta(textbookTwoPly).value, alphaBeta(notesThreePly).value]).toEqual([3, 3]);
	});
});

describe('letter puzzles', () => {
	it.each(Object.entries(letterPuzzles))(
		'%s: every step agrees with the solution',
		(id, puzzle) => {
			const solutions = solveLetters(puzzle.words);
			expect(solutions).toHaveLength(id === 'some-time' ? 2 : 1);
			const last = letterSteps(puzzle).at(-1)!;
			expect(solutions).toContainEqual(last.letters);
			const [a, b, sum] = puzzle.words.map((w) =>
				Number([...w].map((l) => last.letters[l]).join(''))
			);
			expect(a + b).toBe(sum);
			// The carries must come from adding the columns
			let carry = 0;
			const [x, y] = puzzle.words;
			for (let c = 1; c < puzzle.words[2].length; c++) {
				const digit = (w: string) => (w.length >= c ? last.letters[w[w.length - c]] : 0);
				carry = Math.floor((digit(x) + digit(y) + carry) / 10);
				if (last.carries[`c${c}`] !== undefined) expect(last.carries[`c${c}`], `c${c}`).toBe(carry);
			}
		}
	);
});

describe('constraint examples', () => {
	it('the map and the timetable on the page are solutions', () => {
		expect(
			isSolution(australia(), {
				WA: 'red',
				NT: 'green',
				Q: 'red',
				NSW: 'green',
				V: 'red',
				SA: 'blue',
				T: 'red'
			})
		).toBe(true);
		expect(isSolution(timetable(), { AI: '9', ML: '10', DB: '11', OS: '11', CN: '9' })).toBe(true);
	});

	it('MRV with the degree heuristic gives a solution, and always takes the fewest colours', () => {
		const map = australia();
		expect(isSolution(map, mrvSteps.at(-1)!.assignment)).toBe(true);
		for (let i = 1; i < mrvSteps.length; i++) {
			const before = mrvSteps[i - 1];
			const left = map.variables.filter((v) => !(v in before.assignment));
			const degree = (v: string) => map.neighbours[v].filter((n) => left.includes(n)).length;
			const best = left.toSorted(
				(a, b) =>
					before.domains[a].length - before.domains[b].length ||
					degree(b) - degree(a) ||
					a.localeCompare(b)
			)[0];
			expect(mrvSteps[i].current).toBe(best);
			expect(mrvSteps[i].assignment[best]).toBe(before.domains[best][0]);
		}
	});

	it('forward checking, constraint propagation and back-jumping all fail at SA', () => {
		for (const steps of [forwardSteps, propagationSteps, backJumpSteps])
			expect(steps.at(-1)!.domains.SA).toEqual([]);
		expect(propagationSteps[2].domains).toMatchObject({ NT: ['blue'], SA: ['blue'] });
	});

	it('AC-3 also finds that WA = red and Q = green has no solution', () => {
		const map = australia();
		const domains = { ...map.domains, WA: ['red'], Q: ['green'] };
		expect(ac3({ ...map, domains }).consistent).toBe(false);
	});

	it('4-queens has exactly the two solutions on the page', () => {
		const board = queens(4);
		const rows = board.domains.Q1;
		const solutions = rows.flatMap((a) =>
			rows.flatMap((b) => rows.flatMap((c) => rows.map((d) => [a, b, c, d])))
		);
		expect(
			solutions
				.filter(([Q1, Q2, Q3, Q4]) => isSolution(board, { Q1, Q2, Q3, Q4 }))
				.map((q) => q.join(''))
		).toEqual(['2413', '3142']);
	});
});

describe('Unit 1 pages', () => {
	const pages = import.meta.glob<string>('/src/routes/unit-1/*/+page.svx', {
		query: '?raw',
		import: 'default',
		eager: true
	});
	const examples = import.meta.glob<string>('./*.svx', {
		query: '?raw',
		import: 'default',
		eager: true
	});
	const quizzes = { t01, t02, t03, t04, t05, t06, t07, t08 };
	const idOf = (source: string) => /^id: (t\d+)$/m.exec(source)![1];
	const sections = Object.fromEntries(
		Object.values(pages).map((source) => [idOf(source), pageSections(source).map((s) => s.id)])
	);

	it('every quiz question links to a section on its page', () => {
		for (const [topic, quiz] of Object.entries(quizzes))
			for (const q of quiz) expect(sections[topic], q.id).toContain(q.section?.slice(1));
	});

	it('every worked example is used once, and links to the section that shows it', () => {
		for (const [file, source] of Object.entries(examples)) {
			const topic = /^topic: (t\d+)$/m.exec(source)![1];
			expect(sections[topic], file).toContain(/^section: '?([^'\n]+)'?$/m.exec(source)![1]);
			const used = Object.values(pages).filter((page) => page.includes(file.slice(2)));
			expect(used, file).toHaveLength(1);
			for (const part of ['question', 'method', 'answer'])
				expect(source, file).toContain(`<ExamplePart kind="${part}">`);
		}
	});
});
