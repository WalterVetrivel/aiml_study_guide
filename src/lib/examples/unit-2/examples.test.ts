import { describe, expect, it } from 'vitest';
import {
	burglary,
	eliminationAsk,
	enumerationAsk,
	fever,
	jointProbability,
	sprinkler
} from '#lib/engines/bayes/network';
import { parse } from '#lib/engines/logic/formula';
import { equivalent, isSatisfiable, isValid, resolution } from '#lib/engines/logic/propositional';
import { bayesRule } from '#lib/engines/bayes/bayesRule';
import { proofNodes, proofSteps, tomKb } from '#lib/engines/logic/proof';

/** The numbers printed in the Unit 2 worked examples */
describe('Unit 2 worked examples', () => {
	it('spam email: P(offer) = 0.23 and P(spam | offer) is about 0.87', () => {
		const r = bayesRule(0.4, 0.5, 0.05);
		expect(r.evidence).toBeCloseTo(0.23, 10);
		expect(r.posterior).toBeCloseTo(0.87, 2);
	});

	it('burglary: P(b | j) is about 0.016', () => {
		expect(enumerationAsk(burglary, 'B', { J: true }).dist[0]).toBeCloseTo(0.0163, 4);
		expect(eliminationAsk(burglary, 'B', { J: true }).dist[0]).toBeCloseTo(0.0163, 4);
	});

	it('weather, sickness and fever: P(f | ¬w) = 0.125 and P(s | f) is about 0.79', () => {
		expect(enumerationAsk(fever, 'F', { W: false }).dist[0]).toBeCloseTo(0.125, 10);
		expect(enumerationAsk(fever, 'S', { F: true }).dist[0]).toBeCloseTo(0.79, 2);
	});

	it('sprinkler: P(Rain) = 0.5 and P(Rain | Sprinkler, WetGrass) is about 0.32', () => {
		expect(enumerationAsk(sprinkler, 'R', {}).dist[0]).toBeCloseTo(0.5, 10);
		expect(enumerationAsk(sprinkler, 'R', { S: true, W: true }).dist[0]).toBeCloseTo(0.32, 2);
	});

	it('resolution proves Animal(Tom)', () => {
		expect(resolution(tomKb.map(parse), parse('Animal(Tom)')).proved).toBe(true);
	});

	it('the West proof ends with every node proved', () => {
		expect([...proofSteps.at(-1)!.known].sort()).toEqual(proofNodes.map((n) => n.id).sort());
	});

	it('the truth tables: a tautology, a contradiction, a contingency and an equivalence', () => {
		expect(isValid(parse('(P ⇒ Q) ⇔ (¬P ∨ Q)'))).toBe(true);
		expect(isSatisfiable(parse('(P ∧ Q) ∧ ¬P'))).toBe(false);
		const contingency = parse('P ⇒ (P ∧ Q)');
		expect([isValid(contingency), isSatisfiable(contingency)]).toEqual([false, true]);
		expect(equivalent(parse('S ⇒ T'), parse('¬S ∨ T'))).toBe(true);
	});

	it('Bayes rule: meningitis 0.0014 and the word "discount" 0.75', () => {
		expect((0.7 * (1 / 50000)) / 0.01).toBeCloseTo(0.0014, 10);
		expect(bayesRule(1 / 3, 0.6, 0.1).evidence).toBeCloseTo(0.2667, 4);
		expect(bayesRule(1 / 3, 0.6, 0.1).posterior).toBeCloseTo(0.75, 10);
	});

	it('burglary: the four kinds of questions', () => {
		const ask = (X: string, e: Record<string, boolean>) => enumerationAsk(burglary, X, e).dist[0];
		expect(ask('A', { B: true })).toBeCloseTo(0.94002, 5);
		expect(ask('A', { B: false })).toBeCloseTo(0.001578, 6);
		expect(ask('J', { B: true })).toBeCloseTo(0.849, 3);
		expect(ask('B', { A: true })).toBeCloseTo(0.374, 3);
		expect(ask('B', { A: true, E: true })).toBeCloseTo(0.003, 3);
		expect(ask('B', { J: true, M: true })).toBeCloseTo(0.284, 3);
		const all = { J: true, M: true, A: true, B: false, E: false };
		expect(jointProbability(burglary, all)).toBeCloseTo(0.000628, 6);
	});

	it('burglary: the factors f1 and f2', () => {
		const f1 = (a: number) => a * 0.9 + (1 - a) * 0.05;
		const rows = [0.95, 0.94, 0.29, 0.001].map(f1);
		[0.8575, 0.849, 0.2965, 0.05085].forEach((v, i) => expect(rows[i]).toBeCloseTo(v, 10));
		expect(0.002 * rows[0] + 0.998 * rows[1]).toBeCloseTo(0.84902, 5);
		expect(0.002 * rows[2] + 0.998 * rows[3]).toBeCloseTo(0.05134, 5);
	});

	it('sampling: one sample, rejection, likelihood weighting and Gibbs', () => {
		expect(jointProbability(sprinkler, { C: true, S: false, R: true, W: true })).toBeCloseTo(
			0.324,
			10
		);
		expect(8 / 27).toBeCloseTo(0.296, 3);
		expect(enumerationAsk(sprinkler, 'R', { S: true }).dist[0]).toBeCloseTo(0.3, 10);
		const yes = 4 * 0.1 * 0.99 + 0.5 * 0.99;
		const no = 0.1 * 0.9 + 4 * 0.5 * 0.9;
		expect([yes, no]).toEqual([expect.closeTo(0.891, 10), expect.closeTo(1.89, 10)]);
		expect(yes / (yes + no)).toBeCloseTo(0.32, 2);
		const cloudy = enumerationAsk(sprinkler, 'C', { S: true, R: false }).dist[0];
		const rain = enumerationAsk(sprinkler, 'R', { C: false, S: true, W: true }).dist[0];
		expect(cloudy).toBeCloseTo(0.048, 3);
		expect(rain).toBeCloseTo(0.216, 3);
	});
});
