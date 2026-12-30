import { describe, expect, it } from 'vitest';
import { alphaBeta, minimax, type GameNode } from '#lib/engines/games/gameTree';
import { gameById } from '../games';
import { levels, type Saw } from './levels';
import {
	allIds,
	bestMove,
	canCut,
	check,
	cut,
	fastest,
	grow,
	here,
	inOrder,
	MANGOES,
	minutes,
	startSearch,
	worth,
	type Search
} from './rules';

const trees = levels.flatMap((level) => level.trees);
const saws = levels.filter((level): level is Saw => level.kind === 'saw');
const climbs = levels.filter((level) => level.kind === 'climb');

/** Plays a tree to its end. The robot always plays in the best way. */
function climb(node: GameNode, choose: (node: GameNode) => GameNode, mine = true): number {
	if (!node.children) return node.value!;
	return climb(mine ? choose(node) : bestMove(node, false), choose, !mine);
}
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
const largest = (node: GameNode): number =>
	node.children ? Math.max(...node.children.map(largest)) : node.value!;

/** Every way to search a tree without a wrong cut */
function* searches(search: Search): Generator<Search> {
	if (!here(search)) {
		yield search;
		return;
	}
	yield* searches(check(search));
	if (canCut(search)) yield* searches(cut(search));
}

/** Searches with one rule for every decision, and gives the minutes */
function use(level: Saw, rule: (search: Search) => boolean, order = (tree: GameNode) => tree) {
	return sum(
		level.trees.map((tree) => {
			let search = startSearch(order(tree));
			while (here(search)) {
				const next = rule(search) ? cut(search) : check(search);
				// After a wrong cut, the student goes on
				search = next.wrong > search.wrong ? check(next) : next;
			}
			return minutes(search);
		})
	);
}

describe('Orchard Duel', () => {
	it('has a name for every level', () => {
		expect(gameById('orchard-duel').levels).toHaveLength(levels.length);
	});

	it('names the branches from the trunk up', () => {
		expect(allIds(grow([[[1, 2]], [[3]]]))).toEqual([
			'trunk',
			'A',
			'C',
			'C1',
			'C2',
			'B',
			'D',
			'D1'
		]);
	});

	it('has 0 to 10 mangoes at every end', () => {
		for (const tree of trees) {
			const { values } = minimax(tree).steps.at(-1)!;
			for (const value of Object.values(values)) {
				expect(value).toBeGreaterThanOrEqual(0);
				expect(value).toBeLessThanOrEqual(MANGOES);
			}
		}
	});

	it('agrees with minimax on the value and the best move', () => {
		for (const tree of trees) {
			const { value, bestMove: move } = minimax(tree);
			expect(worth(tree, true)).toBe(value);
			expect(bestMove(tree, true).id).toBe(move);
		}
	});

	it('cuts the same branches as alpha-beta when nothing is wasted', () => {
		for (const tree of trees) {
			const result = alphaBeta(tree);
			let search = startSearch(tree);
			while (here(search)) search = canCut(search) ? cut(search) : check(search);
			expect(search.cut).toEqual(result.pruned);
			expect(search.values.trunk).toBe(result.value);
			expect(search.wasted).toBe(0);
		}
	});

	it('finds the right answer in every search without a wrong cut', () => {
		for (const tree of trees)
			for (const search of searches(startSearch(tree))) {
				expect(search.values.trunk).toBe(worth(tree, true));
				expect(minutes(search)).toBeGreaterThanOrEqual(fastest(tree));
			}
	});

	it('takes 2 minutes for a wrong cut, and keeps the branch', () => {
		const start = startSearch(levels[2].trees[0]);
		const after = cut(start);
		expect(canCut(start)).toBe(false);
		expect(after.cut).toEqual([]);
		expect(minutes(after)).toBe(minutes(start) + 2);
	});

	it('is won by minimax, and lost by a student who follows the largest number', () => {
		for (const { trees } of climbs) {
			const half = (trees.length * MANGOES) / 2;
			const best = trees.map((tree) => climb(tree, (node) => bestMove(node, true)));
			const greedy = trees.map((tree) =>
				climb(tree, ({ children }) => children!.reduce((a, b) => (largest(b) > largest(a) ? b : a)))
			);
			expect(sum(best)).toBeGreaterThan(half);
			expect(sum(greedy)).toBeLessThan(half);
		}
	});

	it('leaves time for one wrong cut, but not for no cuts or for cuts everywhere', () => {
		for (const level of saws.slice(0, 2)) {
			expect(use(level, canCut) + 2).toBeLessThanOrEqual(level.minutes);
			expect(use(level, () => false)).toBeGreaterThan(level.minutes);
			expect(use(level, () => true)).toBeGreaterThan(level.minutes);
		}
	});

	it('needs a good order in the last level', () => {
		const level = saws[2];
		const by = (sign: number) => (tree: GameNode) => {
			const guess = level.guesses![level.trees.indexOf(tree)];
			return inOrder(
				tree,
				Object.keys(guess).sort((a, b) => sign * (guess[b] - guess[a]))
			);
		};
		expect(use(level, canCut, by(1))).toBe(10);
		expect(use(level, canCut, by(-1))).toBeGreaterThan(level.minutes);
		expect(use(level, canCut)).toBeGreaterThan(level.minutes);
		for (const tree of level.trees)
			expect(bestMove(tree, true).id).toBe(by(1)(tree).children![0].id);
	});

	it('has puzzles with one right answer', () => {
		for (const { puzzles } of levels)
			for (const { options, answer } of puzzles) {
				expect(new Set(options).size).toBe(options.length);
				expect(options[answer]).toBeTruthy();
			}
	});
});
