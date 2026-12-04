import { describe, expect, it } from 'vitest';
import { mulberry32 } from '#lib/viz/core/random';
import {
	beliefPropagation,
	burglary,
	directSampling,
	eliminationAsk,
	enumerationAsk,
	fullJoint,
	gibbsSampling,
	jointProbability,
	likelihoodWeighting,
	rejectionSampling,
	sprinkler
} from './network';

const jm = { J: true, M: true };

describe('burglary network', () => {
	it('P(j, m, a, ¬b, ¬e) is about 0.000628', () => {
		expect(
			jointProbability(burglary, { J: true, M: true, A: true, B: false, E: false })
		).toBeCloseTo(0.000628, 6);
	});

	it('full joint sums to 1', () => {
		expect(fullJoint(burglary).reduce((s, r) => s + r.p, 0)).toBeCloseTo(1, 10);
	});

	it('P(B | j, m) is about <0.284, 0.716> by enumeration, elimination and belief propagation', () => {
		expect(enumerationAsk(burglary, 'B', jm).dist[0]).toBeCloseTo(0.2842, 3);
		expect(eliminationAsk(burglary, 'B', jm).dist[0]).toBeCloseTo(0.2842, 3);
		expect(beliefPropagation(burglary, 'B', jm)[0]).toBeCloseTo(0.2842, 3);
	});
});

describe('sprinkler network', () => {
	it('P(Rain | Sprinkler = true) = 0.3 exactly', () => {
		expect(enumerationAsk(sprinkler, 'R', { S: true }).dist[0]).toBeCloseTo(0.3, 10);
	});

	it('sampling methods approach the exact answer', () => {
		const exact = enumerationAsk(sprinkler, 'R', { S: true, W: true }).dist[0];
		const n = 20000;
		expect(
			rejectionSampling(sprinkler, 'R', { S: true, W: true }, n, mulberry32(1)).dist[0]
		).toBeCloseTo(exact, 1);
		expect(
			likelihoodWeighting(sprinkler, 'R', { S: true, W: true }, n, mulberry32(2)).dist[0]
		).toBeCloseTo(exact, 1);
		expect(
			gibbsSampling(sprinkler, 'R', { S: true, W: true }, n, mulberry32(3)).dist[0]
		).toBeCloseTo(exact, 1);
		expect(directSampling(sprinkler, 'C', n, mulberry32(4)).dist[0]).toBeCloseTo(0.5, 1);
	});
});
