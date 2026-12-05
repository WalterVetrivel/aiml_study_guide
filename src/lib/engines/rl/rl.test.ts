import { describe, expect, it } from 'vitest';
import { mulberry32 } from '#lib/viz/core/random';
import { policyIteration, standardGrid, tdControl, valueIteration } from './gridworld';

const textbook: Record<string, number> = {
	'1,1': 0.705,
	'2,1': 0.655,
	'3,1': 0.611,
	'4,1': 0.388,
	'1,2': 0.762,
	'3,2': 0.66,
	'1,3': 0.812,
	'2,3': 0.868,
	'3,3': 0.918
};

describe('4 × 3 gridworld', () => {
	it('value iteration matches the textbook utilities', () => {
		const { U } = valueIteration(standardGrid(), 1e-6, 500);
		for (const [s, u] of Object.entries(textbook)) expect(U[s]).toBeCloseTo(u, 2);
	});

	it('value iteration gives the textbook policy', () => {
		const { policy } = valueIteration(standardGrid(), 1e-6, 500);
		expect(policy).toMatchObject({
			'1,1': 'Up',
			'1,2': 'Up',
			'1,3': 'Right',
			'2,3': 'Right',
			'3,3': 'Right',
			'3,2': 'Up',
			'2,1': 'Left',
			'3,1': 'Left',
			'4,1': 'Left'
		});
	});

	it('policy iteration reaches the same policy', () => {
		const vi = valueIteration(standardGrid(), 1e-6, 500).policy;
		expect(policyIteration(standardGrid()).policy).toEqual(vi);
	});

	it('Q-learning and SARSA learn a policy that heads for +1 from the start', () => {
		for (const m of ['q-learning', 'sarsa'] as const) {
			const r = tdControl(standardGrid(), m, {
				episodes: 3000,
				alpha: 0.1,
				epsilon: 0.1,
				rand: mulberry32(5)
			});
			const last = r.steps.at(-1)!;
			expect(['Up', 'Right']).toContain(last.policy['1,3']);
			expect(last.policy['3,3']).toBe('Right');
			expect(last.U['3,3']).toBeGreaterThan(0.5);
		}
	});
});
