import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { achievements, isClear, toClear } from '#lib/data/achievements';
import { topics } from '#lib/data/nav';
import { sitePages } from '#lib/data/sitePages';
import type { Attempt } from './attempts.svelte';
import { study, toStudy, withAttempts } from './study.svelte';

const empty = toStudy(null);
const attempt = (quiz: string, score: number, total = 10, at = 1): Attempt => ({
	quiz,
	score,
	total,
	at
});

describe('the pages that count', () => {
	it('are all real, and none is counted twice', () => {
		const paths = sitePages.map(({ path }) => path);
		expect(new Set(paths).size).toBe(paths.length);
		const missing = paths.filter(
			(path) => !['svelte', 'svx'].some((end) => existsSync(`src/routes${path}/+page.${end}`))
		);
		expect(missing).toEqual([]);
		expect(sitePages.every(({ label }) => label)).toBe(true);
	});

	it('are every page except the style guide and the teacher dashboard', () => {
		const routes = Object.keys(import.meta.glob('/src/routes/**/+page.{svelte,svx}'))
			.map((file) => file.replace(/^\/src\/routes|\/\+page\.\w+$/g, '') || '/')
			.filter((path) => !path.startsWith('/styleguide') && path !== '/teacher');
		expect(sitePages.map(({ path }) => path).sort()).toEqual(routes.sort());
	});
});

describe('clearing a quiz', () => {
	it.each([
		[7, 6],
		[10, 8],
		[15, 12]
	])('of %i questions needs %i right answers', (total, needed) => {
		expect(toClear(total)).toBe(needed);
		expect(isClear(needed, total)).toBe(true);
		expect(isClear(needed - 1, total)).toBe(false);
	});
});

describe('what is saved', () => {
	it.each([null, 'x', 3, [], { topics: 'x', visited: 4, earned: [], pats: -1 }])(
		'opens as new with %j',
		(saved) => expect(toStudy(saved)).toEqual(empty)
	);

	it('leaves out topics, pages and achievements that do not exist', () => {
		const saved = toStudy({
			topics: { t01: { score: 9, total: 10, cleared: 5 }, t99: { score: 1, total: 1 }, t02: 3 },
			visited: ['/', '/', '/nowhere'],
			earned: { 'first-topic': 5, other: 5 }
		});
		expect(saved.topics).toEqual({ t01: { score: 9, total: 10, cleared: 5 } });
		expect(saved.visited).toEqual(['/']);
		expect(saved.earned).toEqual({ 'first-topic': 5 });
	});
});

describe('quiz attempts', () => {
	it('keep the best score and the first time a topic was cleared', () => {
		const list = [attempt('t01', 4, 10, 3), attempt('t01', 9, 10, 2), attempt('t01', 5, 10, 1)];
		const saved = withAttempts(empty, list);
		expect(saved.topics.t01).toEqual({ score: 9, total: 10, cleared: 2, improved: true });
		expect(withAttempts(saved, list)).toEqual(saved);
	});

	it('count a custom quiz only with every unit', () => {
		const custom = (units: number[]) => [{ ...attempt('custom', 10), units }];
		expect(withAttempts(empty, custom([1, 2])).quizzes).toEqual([]);
		expect(withAttempts(empty, custom([1, 2, 3, 4, 5])).quizzes).toEqual(['custom']);
	});
});

describe('achievements', () => {
	it('have their own ids, and none is won at the start', () => {
		expect(new Set(achievements.map(({ id }) => id)).size).toBe(achievements.length);
		for (const { count } of achievements) {
			const [done, needed] = count(study.facts);
			expect(done).toBeLessThan(needed);
		}
	});

	it('are given once, for topics and for the last page', () => {
		study.update(topics.map(({ id }) => attempt(id, 8)));
		const ids = () => study.news.map(({ id }) => id);
		expect(ids()).toContain('all-topics');
		expect(ids()).not.toContain('perfect');
		for (const { path } of sitePages.slice(1)) study.visit(path);
		study.update([]);
		expect(ids()).not.toContain('spotless');
		study.visit(sitePages[0].path);
		study.update([]);
		expect(ids().filter((id) => id === 'spotless')).toHaveLength(1);
		study.update([]);
		expect(new Set(ids()).size).toBe(ids().length);
	});
});
