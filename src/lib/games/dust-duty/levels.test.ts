import { describe, expect, it } from 'vitest';
import { pageSections } from '#lib/search/sections';
import { games } from '../games';
import { cards, toCards } from './cards';
import { levels, outcome, reason } from './levels';
import { act, run, start, step } from './rules';

/** The program that each level is made for, and the trap that the level warns about */
const intended = [
	['clean', 'right', 'left'],
	['clean', 'stop-all', 'right', 'left'],
	['clean', 'new-room', 'stop-all'],
	['clean', 'right', 'left'],
	['clean', 'utility']
];
const traps = [
	['right', 'clean', 'left'],
	['clean', 'right', 'left'],
	['clean', 'wander'],
	['clean', 'stop-all', 'right', 'left'],
	['clean', 'nearest']
];
const last = (level: number, ids: string[]) => run(levels[level].house, toCards(ids)).at(-1)!;

/** Every order of every choice of the cards */
function programs(ids: string[], chosen: string[] = []): string[][] {
	return [
		chosen,
		...ids.flatMap((id) =>
			programs(
				ids.filter((x) => x !== id),
				[...chosen, id]
			)
		)
	];
}

const topicPages = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

describe('Dust Duty', () => {
	it('has a name for every level', () => {
		expect(games[0].levels).toHaveLength(levels.length);
	});

	describe.each(levels.map((level, i) => ({ level, i })))('level $i', ({ level, i }) => {
		const ends = programs(level.cards).map((ids) => last(i, ids));

		it('is won with the star score by the intended program, and lost by the trap', () => {
			const good = last(i, intended[i]);
			expect(outcome(level, good)).toBe('won');
			expect(good.score).toBe(level.star);
			expect(outcome(level, last(i, traps[i]))).toBe('lost');
		});

		it('has no program that wins with more than the star score', () => {
			const wins = ends.filter((end) => outcome(level, end) === 'won');
			expect(Math.max(...wins.map((end) => end.score))).toBe(level.star);
		});

		it('gives a reason for every end', () => {
			for (const end of ends) expect(reason(level, end)).toMatch(/\.$/);
		});

		it('uses cards, answers and lessons that exist', () => {
			for (const id of level.cards) expect(cards.has(id), id).toBe(true);
			for (const puzzle of level.puzzles) expect(puzzle.options[puzzle.answer]).toBeTruthy();
			const [path, id] = level.lesson.path.split('#');
			const section = pageSections(topicPages[`/src/routes${path}/+page.svx`]).find(
				(s) => s.id === id
			);
			expect(section?.text).toBe(level.lesson.title);
		});
	});

	it('gives no points for cleaning a clean room, and stops at an empty battery', () => {
		const { house } = levels[0];
		let state = act(house, start(house), 'clean');
		expect(state.score).toBe(10);
		state = act(house, state, 'clean');
		expect(state.score).toBe(9);
		while (!state.end) state = act(house, state, 'clean');
		expect(state).toMatchObject({ battery: 0, end: 'empty', score: -1 });
		expect(act(house, state, 'right')).toBe(state);
	});

	it('is stuck when no card matches', () => {
		const { house } = levels[0];
		expect(step(house, start(house), []).end).toBe('stuck');
	});
});
