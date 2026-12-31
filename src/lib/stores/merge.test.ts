import { describe, expect, it } from 'vitest';
import { toAttempts } from './attempts.svelte';
import { isWorthAsking } from './everything';
import { merge, type Everything } from './merge';
import { fromSheet, toSheet } from './sync.svelte';

const phone = fromSheet({
	topics: { t01: { score: 5, total: 6, cleared: 200 }, t02: { score: 2, total: 6 } },
	quizzes: ['unit-1'],
	earned: { 'first-topic': 500 },
	attempts: [
		{ quiz: 'unit-1', score: 12, total: 15, at: 300, parts: { t01: [2, 3] } },
		{ quiz: 't01', score: 5, total: 6, at: 200 }
	],
	stars: { 'dust-duty': [3, 1, 0, 0, 0] },
	visited: ['/', '/quiz'],
	pats: 2
});
const lab = fromSheet({
	topics: { t01: { score: 6, total: 6, cleared: 900, improved: true } },
	quizzes: ['custom'],
	earned: { 'first-topic': 400 },
	attempts: [
		{ quiz: 't01', score: 6, total: 6, at: 900 },
		{ quiz: 't01', score: 5, total: 6, at: 200 }
	],
	stars: { 'dust-duty': [1, 2, 0, 0, 0] },
	visited: ['/', '/games'],
	pats: 5
});
/** Without the order, which can differ between two devices */
const settled = (x: Everything) => {
	const sheet = toSheet(x);
	return { ...sheet, visited: sheet.visited.toSorted(), quizzes: sheet.quizzes.toSorted() };
};

describe('two devices', () => {
	const both = merge(phone, lab);

	it('keep the best of each', () => {
		expect(settled(both)).toEqual({
			topics: {
				t01: { score: 6, total: 6, cleared: 200, improved: true },
				t02: { score: 2, total: 6 }
			},
			quizzes: ['custom', 'unit-1'],
			earned: { 'first-topic': 400 },
			attempts: [
				{ quiz: 't01', score: 6, total: 6, at: 900 },
				{ quiz: 'unit-1', score: 12, total: 15, at: 300, parts: { t01: [2, 3] } },
				{ quiz: 't01', score: 5, total: 6, at: 200 }
			],
			stars: { 'dust-duty': [3, 2, 0, 0, 0] },
			visited: ['/', '/games', '/quiz'],
			pats: 5
		});
	});

	it('end up the same, whichever is first', () => {
		expect(settled(merge(lab, phone))).toEqual(settled(both));
	});

	it('change nothing the second time', () => {
		expect(settled(merge(both, lab))).toEqual(settled(both));
		expect(settled(merge(phone, both))).toEqual(settled(both));
		expect(merge(both, both)).toEqual(both);
	});

	it('keep the newest 200 attempts', () => {
		const many = (from: number) =>
			fromSheet({
				attempts: Array.from({ length: 150 }, (_, i) => ({
					quiz: 't01',
					score: 1,
					total: 6,
					at: from + 150 - i
				}))
			});
		const { attempts } = merge(many(0), many(1000));
		expect(attempts).toHaveLength(200);
		expect(attempts[0].at).toBe(1150);
		expect(attempts.at(-1)?.at).toBe(101);
	});
});

describe('a record', () => {
	it('is the same after a journey to the database', () => {
		expect(settled(fromSheet(JSON.parse(JSON.stringify(toSheet(phone))) as object))).toEqual(
			settled(phone)
		);
	});

	it('that is damaged gives nothing', () => {
		const nothing = settled(fromSheet({}));
		for (const x of ['x', 5, null, [null, 'x', {}], { t99: 'x' }])
			expect(
				settled(
					fromSheet({
						topics: x,
						quizzes: null,
						earned: x,
						attempts: x,
						stars: x,
						visited: null,
						pats: x === 5 ? -1 : x
					})
				)
			).toEqual(nothing);
	});
});

describe('attempts', () => {
	it('keep good scores for each topic, and work without them', () => {
		const attempt = { quiz: 'unit-1', score: 1, total: 2, at: 1 };
		expect(toAttempts([attempt])).toEqual([attempt]);
		const parts = { t01: [1, 2], t02: [3, 2], t99: [1, 1], t03: 'x' };
		expect(toAttempts([{ ...attempt, parts, more: 1 }])).toEqual([
			{ ...attempt, parts: { t01: [1, 2] } }
		]);
	});
});

describe('the question if progress is yours', () => {
	it('is about scores, not about opened pages', () => {
		expect(isWorthAsking(phone)).toBe(true);
		expect(isWorthAsking(fromSheet({ visited: ['/'], pats: 3 }))).toBe(false);
	});
});
