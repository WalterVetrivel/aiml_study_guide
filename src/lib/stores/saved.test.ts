import { describe, expect, it } from 'vitest';
import { attemptName, best, toAttempts } from './attempts.svelte';
import { progress, toProgress } from './games.svelte';
import { toPlace } from './reading.svelte';

describe('the last topic', () => {
	it('opens the topic at the section', () => {
		const place = toPlace({ topic: 't01', section: { id: 'key-terms', text: 'Key terms' } });
		expect(place?.path).toBe('/unit-1/what-is-ai#key-terms');
	});

	it('opens the top of the topic without a section', () => {
		expect(toPlace({ topic: 't01' })?.path).toBe('/unit-1/what-is-ai');
	});

	it.each([null, 'x', {}, { topic: 't99' }, { topic: 3 }])('ignores %j', (saved) => {
		expect(toPlace(saved)).toBeUndefined();
	});
});

describe('quiz attempts', () => {
	const good = { quiz: 'unit-2', score: 7, total: 10, at: 1 };

	it('leaves out what is not an attempt', () => {
		expect(toAttempts([good, null, {}, { ...good, total: 0 }, { ...good, units: 'x' }])).toEqual([
			good
		]);
		expect(toAttempts('x')).toEqual([]);
	});

	it('finds the best share of right answers, and the newest of equals', () => {
		const list = [good, { ...good, score: 14, total: 20 }, { ...good, score: 15, total: 50 }];
		expect(best(list)).toBe(good);
		expect(best([])).toBeUndefined();
	});

	it('names the quiz', () => {
		expect(attemptName(good)).toBe('Unit 2 quiz');
		expect(attemptName({ ...good, quiz: 't01' })).toBe('What is AI');
		expect(attemptName({ ...good, quiz: 'custom', units: [1, 3] })).toBe('Custom quiz: Units 1, 3');
	});
});

describe('the stars of the games', () => {
	it.each([null, 'x', 3, [], { stars: null }, { stars: { 'dust-duty': 'x' } }, { last: 1 }])(
		'opens as new with %j',
		(saved) => {
			expect(toProgress(saved)).toEqual({ version: 1, stars: {}, sound: false });
		}
	);

	it('keeps what is right and leaves out the rest', () => {
		const saved = {
			stars: { 'dust-duty': [3, 7, 1, 2], other: [1] },
			last: { game: 'dust-duty', level: 9 },
			sound: true
		};
		expect(toProgress(saved)).toEqual({
			version: 1,
			stars: { 'dust-duty': [3, 0, 1, 2, 0] },
			sound: true
		});
	});

	it('never lowers the stars, and a win opens the next level', () => {
		expect(progress.isOpen('dust-duty', 1)).toBe(true);
		expect(progress.isOpen('dust-duty', 2)).toBe(false);
		progress.won('dust-duty', 1, 3);
		progress.won('dust-duty', 1, 1);
		expect(progress.stars('dust-duty', 1)).toBe(3);
		expect(progress.isOpen('dust-duty', 2)).toBe(true);
		expect(progress.next('dust-duty')).toBe(2);
		expect(progress.hasBadge('dust-duty')).toBe(false);
		progress.clear();
		expect(progress.any).toBe(false);
	});
});
