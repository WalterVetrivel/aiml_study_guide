import { describe, expect, it } from 'vitest';
import { customerGroups, examPass, housePrices, rings, sineCurve, spamScores } from './index';
import { leastSquares } from '#lib/engines/ml/regression';

describe('datasets', () => {
	it('have the expected sizes', () => {
		expect(housePrices.x).toHaveLength(30);
		expect(sineCurve.x).toHaveLength(20);
		expect(examPass.points).toHaveLength(40);
		expect(rings.points).toHaveLength(60);
		expect(customerGroups.points).toHaveLength(60);
		expect(spamScores.items).toHaveLength(40);
	});
	it('house prices have a positive slope near 1.8', () => {
		const w = leastSquares(
			housePrices.x.map((v) => [v]),
			housePrices.y
		);
		expect(w[1]).toBeGreaterThan(1.4);
		expect(w[1]).toBeLessThan(2.2);
	});
});
