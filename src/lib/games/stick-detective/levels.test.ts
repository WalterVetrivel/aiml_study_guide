import { describe, expect, it } from 'vitest';
import { bayesRule } from '#lib/engines/bayes/bayesRule';
import { gameById } from '../games';
import { levels } from './levels';
import {
	buyClue,
	chance,
	decide,
	isSharp,
	judgeGuess,
	matching,
	percent,
	startTrial,
	SURE,
	tonesOf,
	trialEnd,
	type Case,
	type TrialState
} from './rules';

const cases: Case[] = levels.flatMap((level) =>
	'trial' in level ? level.trial.suspects : level.questions.map(({ one }) => one)
);
const last = levels[3];
if (!('trial' in last)) throw new Error('Level 4 has no trial');
const { trial } = last;

describe('Stick Detective', () => {
	it('has a name for every level', () => {
		expect(gameById('stick-detective').levels).toHaveLength(levels.length);
	});

	it('agrees with the Bayes’ rule of the topic page, one clue at a time', () => {
		for (const one of cases) {
			let prior = one.guilty / one.size;
			one.findings.forEach(({ guilty, others, found }, i) => {
				const before = matching(one, i);
				const [a, b] = [guilty / before.guilty, others / before.others];
				prior = bayesRule(prior, found ? a : 1 - a, found ? b : 1 - b).posterior;
				expect(chance(matching(one, i + 1))).toBeCloseTo(prior, 10);
			});
		}
	});

	it('has the answers of the specification', () => {
		const answers = levels.map((level) =>
			'questions' in level
				? level.questions.map(({ one, clues }) => percent(chance(matching(one, clues))))
				: level.trial.suspects.map((one) => percent(chance(matching(one, one.findings.length))))
		);
		expect(answers).toEqual([
			[33, 75],
			[60, 75],
			[8.3, 90],
			[75, 90, 43, 50]
		]);
	});

	it('draws as many figures as the numbers say', () => {
		for (const one of cases)
			for (let clues = 1; clues <= one.findings.length; clues++) {
				const tones = tonesOf(one, clues);
				const now = matching(one, clues);
				expect(tones).toHaveLength(one.size);
				expect(tones.filter((tone) => tone === 'guilty')).toHaveLength(now.guilty);
				expect(tones.filter((tone) => tone === 'match')).toHaveLength(now.others);
			}
		expect(new Set(tonesOf(cases[0], 0))).toEqual(new Set(['plain']));
	});

	it('takes trust for a guess that is 10 points away, also where the slider starts', () => {
		const [first] = cases;
		expect(judgeGuess(first, 1, 90)).toBe('high');
		expect(judgeGuess(first, 1, 20)).toBe('low');
		expect(judgeGuess(first, 1, 40)).toBe('right');
		expect([isSharp(first, 1, 40), isSharp(first, 1, 35)]).toEqual([false, true]);
		for (const level of levels)
			if ('questions' in level)
				for (const { one, clues } of level.questions)
					expect(judgeGuess(one, clues, 50)).not.toBe('right');
	});

	describe('level 4', () => {
		/** Every way to play it */
		function* games(
			state: TrialState = startTrial(trial),
			perfect = true
		): Generator<{ state: TrialState; perfect: boolean; end: string }> {
			const end = trialEnd(trial, state);
			if (end) {
				yield { state, perfect, end };
				return;
			}
			for (const accuse of [true, false]) {
				const next = decide(trial, state, accuse);
				yield* games(next, perfect && next.trust === state.trust);
			}
			const more = buyClue(trial, state);
			if (more !== state) yield* games(more, perfect);
		}
		const all = [...games()];

		it('can be won with every star, and lost by trust or by points', () => {
			expect(all.some(({ end, perfect, state }) => end === 'won' && perfect && state.coins)).toBe(
				true
			);
			expect(new Set(all.map(({ end }) => end))).toEqual(new Set(['won', 'trust', 'points']));
		});

		it('is lost without clues', () => {
			const blind = (accuse: boolean) => {
				let state = startTrial(trial);
				while (!trialEnd(trial, state)) state = decide(trial, state, accuse);
				return trialEnd(trial, state);
			};
			expect([blind(true), blind(false)]).toEqual(['trust', 'points']);
		});

		it('has not enough coins for every clue', () => {
			const clues = trial.suspects.reduce((sum, { findings }) => sum + findings.length, 0);
			expect(clues).toBeGreaterThan(trial.coins);
			expect(SURE).toBe(0.75);
		});
	});

	it('has puzzles with one right answer', () => {
		for (const { puzzles } of levels)
			for (const { options, answer } of puzzles) {
				expect(new Set(options).size).toBe(options.length);
				expect(options[answer]).toBeTruthy();
			}
	});
});
