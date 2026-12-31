import { describe, expect, it } from 'vitest';
import { toTeaches } from '#lib/account/college';
import { ENOUGH_TOPICS, topicStrength } from '#lib/data/strength';
import { averageBest, clearedCount, daysSince, lastQuiz, toRow, toStudent } from './students';

const DAY = 864e5;
const now = Date.now();
const record = {
	...{ name: 'Asha Example', email: 'student@kiot.ac.in', batch: 2025, dept: 'CSE', section: 'A' },
	topics: { t01: { score: 6, total: 6, cleared: now - 3 * DAY, improved: false } },
	attempts: [
		{ quiz: 't01', score: 6, total: 6, at: now - 3 * DAY },
		{ quiz: 't02', score: 2, total: 6, at: now - DAY }
	],
	quizzes: [],
	earned: {},
	stars: { 'dust-duty': [0, 0, 0, 0, 0] }
};

describe('a record on the dashboard', () => {
	it('is read, with the newest quiz first', () => {
		const student = toStudent('x', record)!;
		expect(student.attempts.map((a) => a.quiz)).toEqual(['t02', 't01']);
		expect(clearedCount(student)).toBe(1);
		expect(averageBest(student)).toBe(1);
		expect(lastQuiz(student)).toBe(1);
	});

	it('is left out without a name or a place', () => {
		expect(toStudent('x', { ...record, name: 5 })).toBeUndefined();
		expect(toStudent('x', { ...record, dept: 'MECH' })).toBeUndefined();
	});

	it('loses every value that does not fit', () => {
		const student = toStudent('x', {
			...record,
			topics: { t01: { score: 90, total: 6 }, nonsense: { score: 1, total: 1 } },
			attempts: [
				{ quiz: 't01', score: 900, total: 1, at: 5 },
				{ quiz: 't01', score: 1, total: 6, at: now + 400 * DAY },
				'text',
				null
			],
			earned: { nonsense: 1 },
			stars: { nonsense: [9], 'dust-duty': 'many' }
		})!;
		expect(student.attempts).toEqual([]);
		expect(student.study).toMatchObject({ topics: {}, earned: {} });
		expect(student.plays).toEqual({});
	});

	it('counts a game as played after any star', () => {
		expect(toStudent('x', record)!.plays).toEqual({});
		const played = { ...record, stars: { 'dust-duty': [1, 0, 0, 0, 0] } };
		expect(toStudent('x', played)!.plays).toEqual({ 'dust-duty': true });
	});
});

it('a time from a clock that is ahead is today', () => {
	expect(daysSince(now + DAY)).toBe(0);
});

it('no cell of the copy can be a formula or start another cell', () => {
	expect(toRow(['=1+1', '+1', '-1', '@x', ' =1', 'a\tb\nc', 5, -5])).toBe(
		"'=1+1\t'+1\t'-1\t'@x\t' =1\ta b c\t5\t-5"
	);
});

it('what a teacher teaches has to fit the college', () => {
	expect(toTeaches({ dept: 'IT', sections: ['B', 'D'] })).toEqual({ dept: 'IT', sections: ['B'] });
	for (const odd of [undefined, {}, { dept: 'IT', sections: 'B' }, { dept: 'X', sections: ['A'] }])
		expect(toTeaches(odd)).toBeUndefined();
});

describe('strong and weak topics', () => {
	const at = now;
	it('count every attempt, and the parts of unit quizzes', () => {
		const list = topicStrength({
			attempts: [
				{ quiz: 't01', score: 3, total: 6, at },
				{ quiz: 'unit-1', score: 4, total: 5, at, parts: { t01: [3, 3], t02: [1, 2] } },
				{ quiz: 't03', score: 6, total: 6, at }
			]
		});
		expect(list.map(({ topic, tries, share }) => [topic.id, tries, share])).toEqual([
			['t03', 1, 1],
			['t01', 2, 6 / 9]
		]);
		expect(list.length).toBeLessThan(ENOUGH_TOPICS);
	});
});
