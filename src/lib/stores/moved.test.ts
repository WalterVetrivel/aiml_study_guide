import { describe, expect, it } from 'vitest';
import { LIMIT } from './attempts.svelte';
import { toProgress } from './games.svelte';
import { merge, type Everything } from './merge';
import { contents, toMoved } from './moved';
import { toStudy } from './study.svelte';

const link = (saved: unknown) => encodeURIComponent(JSON.stringify(saved));
const nothing: Everything = { study: toStudy(null), attempts: [], games: toProgress(null) };
const have = (x: Partial<Everything>): Everything => ({ ...nothing, ...x });

describe('progress in a link from the old address', () => {
	const saved = {
		study: { topics: { t01: { score: 9, total: 10, cleared: 5 } }, earned: { 'first-topic': 5 } },
		'quiz-attempts': [{ quiz: 't01', score: 9, total: 10, at: 5 }],
		games: { stars: { 'dust-duty': [3, 2] } },
		name: ' Asha '
	};

	it('is read, and said in words', () => {
		const moved = toMoved(link(saved))!;
		expect(moved.name).toBe('Asha');
		expect(contents(moved)).toEqual([
			'1 topic cleared',
			'1 finished quiz',
			'1 achievement',
			'5 game stars'
		]);
	});

	it.each([null, '', '%', 'x', link(null), link([]), link({ study: {} }), link({ other: 1 })])(
		'is nothing in %j',
		(text) => expect(toMoved(text)).toBeUndefined()
	);

	it('leaves out what does not fit the guide', () => {
		const moved = toMoved(
			link({
				...saved,
				study: { topics: { t99: { score: 1, total: 1 } }, visited: ['https://example.com'] },
				'quiz-attempts': [{ quiz: 't01', score: 'x', total: 10, at: 5 }],
				'last-topic': { topic: 't99' }
			})
		)!;
		expect(moved.study).toEqual(nothing.study);
		expect(moved.attempts).toEqual([]);
		expect(moved.place).toBeUndefined();
	});
});

describe('two browsers put together', () => {
	const topic = (t01: object) =>
		have({ study: { ...nothing.study, topics: { t01: t01 as never } } });

	it('keep the better score and the earlier date', () => {
		const a = topic({ score: 6, total: 10, cleared: 9 });
		const b = topic({ score: 9, total: 10, cleared: 20, improved: true });
		const best = { score: 9, total: 10, cleared: 9, improved: true };
		expect(merge(a, b).study.topics.t01).toEqual(best);
		expect(merge(b, a).study.topics.t01).toEqual(best);
	});

	it('keep every attempt once, the newest first, up to the limit', () => {
		const attempt = (at: number) => ({ quiz: 't01', score: 1, total: 2, at });
		const a = have({ attempts: [attempt(3), attempt(1)] });
		const b = have({ attempts: [attempt(2), attempt(1)] });
		expect(merge(a, b).attempts.map(({ at }) => at)).toEqual([3, 2, 1]);
		const many = have({ attempts: Array.from({ length: LIMIT }, (_, i) => attempt(1000 - i)) });
		expect(merge(a, many).attempts).toHaveLength(LIMIT);
	});

	it('keep the most stars of each level, and the choices of the browser in use', () => {
		const a = have({ games: toProgress({ stars: { 'dust-duty': [1, 3] }, sound: true }) });
		const b = have({
			games: toProgress({ stars: { 'dust-duty': [2, 1] }, last: { game: 'dust-duty', level: 2 } })
		});
		const { stars, sound, last } = merge(a, b).games;
		expect(stars['dust-duty']!.slice(0, 2)).toEqual([2, 3]);
		expect(sound).toBe(true);
		expect(last).toEqual({ game: 'dust-duty', level: 2 });
	});

	it('change nothing the second time', () => {
		const a = have({
			study: toStudy({ visited: ['/'], earned: { 'first-topic': 5 }, pats: 2, quizzes: ['unit-1'] })
		});
		const b = have({
			study: toStudy({ visited: ['/about'], earned: { 'first-topic': 3 }, pats: 1 })
		});
		const once = merge(a, b);
		expect(once.study.earned).toEqual({ 'first-topic': 3 });
		expect(new Set(once.study.visited)).toEqual(new Set(['/', '/about']));
		expect(new Set(merge(once, b).study.visited)).toEqual(new Set(once.study.visited));
		expect(merge(once, b).attempts).toEqual(once.attempts);
	});
});
