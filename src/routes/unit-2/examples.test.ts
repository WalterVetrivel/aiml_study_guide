import { describe, expect, it } from 'vitest';
import {
	burglary,
	eliminationAsk,
	enumerationAsk,
	sprinkler,
	type BayesNet
} from '#lib/engines/bayes/network';
import { parse } from '#lib/engines/logic/formula';
import { resolution } from '#lib/engines/logic/propositional';
import { bayesRule } from './probability-bayes-rule/bayesRule';
import { proofNodes, proofSteps, tomKb } from './first-order-logic/proof';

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
		const net: BayesNet = {
			nodes: [
				{ name: 'W', parents: [], cpt: { '': 0.3 } },
				{ name: 'S', parents: ['W'], cpt: { T: 0.4, F: 0.1 } },
				{ name: 'F', parents: ['S'], cpt: { T: 0.8, F: 0.05 } }
			]
		};
		expect(enumerationAsk(net, 'F', { W: false }).dist[0]).toBeCloseTo(0.125, 10);
		expect(enumerationAsk(net, 'S', { F: true }).dist[0]).toBeCloseTo(0.79, 2);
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
});
