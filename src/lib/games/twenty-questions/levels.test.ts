import { describe, expect, it } from 'vitest';
import { gameById } from '../games';
import { levels, type Level } from './levels';
import {
	answer,
	best,
	classOf,
	gain,
	grow,
	hardest,
	mixed,
	names,
	open,
	pure,
	ratio,
	split,
	type Node,
	type Question
} from './rules';

/** How many questions a level takes with this way to choose the next one */
function play({ animals, target, tree }: Level, choose: (left: Node['animals']) => Question) {
	let root: Node = { animals };
	let left: Node | undefined = root;
	const asked: Question[] = [];
	while (left && !pure(left.animals, target) && asked.length < 30) {
		const question = choose(left.animals);
		asked.push(question);
		if (tree) {
			root = grow(root, left, question);
			left = open(root, target);
		} else left = hardest(split(left.animals, question), target).node;
	}
	return asked;
}
const known = (level: Level) => level.questions.filter((question) => question !== 'tag');
const greedy = (level: Level) => play(level, (left) => best(left, known(level), level.target));

/** The number of questions with every useful order */
function every(level: Level, left = level.animals): number[] {
	if (pure(left, level.target)) return [0];
	return known(level).flatMap((question) => {
		const node = split(left, question);
		if (node.branches!.length < 2) return [];
		return every(level, hardest(node, level.target).node.animals).map((n) => n + 1);
	});
}

describe('the levels of Twenty Questions', () => {
	it('there is one for each name, with different animals and options', () => {
		expect(levels).toHaveLength(gameById('twenty-questions').levels!.length);
		for (const { animals, puzzles, budget, goal } of levels) {
			expect(new Set(animals).size).toBe(animals.length);
			expect(goal).toBeLessThanOrEqual(budget);
			for (const { options } of puzzles) expect(new Set(options).size).toBe(options.length);
		}
	});

	it('the highest information gain wins every level with the second star', () => {
		for (const level of levels) expect(greedy(level).length).toBeLessThanOrEqual(level.goal);
	});

	it('many other orders lose, but every animal can always be found', () => {
		for (const level of levels.filter((level) => !level.tree)) {
			const all = every(level);
			expect(Math.min(...all)).toBe(level.goal);
			expect(all.filter((n) => n > level.budget).length / all.length).toBeGreaterThan(0.3);
		}
	});

	it('1: the first question can cut the group exactly in half, and "the lion" cannot', () => {
		const { animals, target } = levels[0];
		expect(mixed(animals, target)).toBeCloseTo(3);
		expect(gain(animals, 'fur', target)).toBeCloseTo(1);
		expect(gain(animals, 'lion', target)).toBeLessThan(0.6);
	});

	it('2: the question with three answers is worth more than 1 bit', () => {
		const { animals, questions, target } = levels[1];
		expect(best(animals, questions, target)).toBe('legs');
		expect(gain(animals, 'legs', target)).toBeGreaterThan(1.4);
	});

	it('3: the question that cuts in half is nearly the worst one', () => {
		const { animals, target } = levels[2];
		const sizes = split(animals, 'fur').branches!.map((branch) => branch.node.animals.length);
		expect(Math.abs(sizes[0] - sizes[1])).toBeLessThanOrEqual(1);
		expect(gain(animals, 'fur', target)).toBeLessThan(0.1);
		expect(gain(animals, 'flies', target)).toBeGreaterThan(0.4);
	});

	it('4: the tag has the highest gain and the lowest gain ratio of the good questions', () => {
		const { animals, questions, target } = levels[3];
		expect(best(animals, questions, target)).toBe('tag');
		expect(ratio(animals, 'tag', target)).toBeLessThan(ratio(animals, 'horns', target));
		expect(best(animals, known(levels[3]), target)).toBe('horns');
	});

	it('5: a bad root needs more questions than there are', () => {
		const level = levels[4];
		const first = (question: Question) => {
			let start = true;
			return play(level, (left) => {
				if (!start) return best(left, level.questions, level.target);
				start = false;
				return question;
			}).length;
		};
		expect(greedy(level)).toHaveLength(4);
		expect(greedy(level)[0]).toBe('fur');
		expect(first('horns')).toBeGreaterThan(level.goal);
		expect(first('heavy')).toBeGreaterThan(level.budget);
	});
});

describe('the rules of Twenty Questions', () => {
	it('every two animals have a different answer to some question', () => {
		const line = (name: (typeof names)[number]) =>
			(['legs', 'fur', 'flies', 'water', 'horns', 'heavy', 'meat'] as const)
				.map((question) => answer(name, question))
				.join();
		expect(new Set(names.map(line)).size).toBe(names.length);
	});

	it('a split keeps every animal once, and yes comes first', () => {
		const { branches } = split(names, 'flies');
		expect(branches!.map((branch) => branch.answer)).toEqual(['Yes', 'No']);
		expect(branches!.flatMap((branch) => branch.node.animals).sort()).toEqual([...names].sort());
	});

	it('the hardest answer keeps the larger group', () => {
		expect(hardest(split(levels[0].animals, 'lion'), 'name').answer).toBe('No');
		expect(classOf('lion', 'food')).toBe('Meat');
		expect(classOf('bat', 'food')).toBe('Plants');
	});
});
