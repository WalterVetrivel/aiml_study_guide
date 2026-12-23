import { describe, expect, it } from 'vitest';
import { unitProblems } from '#lib/data/problems.server';
import { pageSections } from '#lib/search/sections';
import type { QuizQuestion } from '#lib/components/quiz/types';

const pages = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const examples = import.meta.glob<string>('./unit-*/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const revision = import.meta.glob<string>('/src/lib/revision/unit-*/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const quizzes = import.meta.glob<{ quiz: QuizQuestion[] }>('/src/routes/unit-*/*/quiz.ts', {
	eager: true
});

const topics = Object.entries(pages).map(([path, source]) => {
	const [, unit, slug] = /(unit-\d)\/([^/]+)\//.exec(path)!;
	return {
		unit,
		slug,
		source,
		id: /^id: (t\d+)$/m.exec(source)![1],
		sections: pageSections(source).map((s) => s.id),
		quiz: quizzes[`/src/routes/${unit}/${slug}/quiz.ts`].quiz
	};
});

describe.each([1, 2, 3, 4, 5])('Unit %i pages', (n) => {
	const unit = `unit-${n}`;
	const inUnit = topics.filter((t) => t.unit === unit);

	it('every quiz question links to a section on its page', () => {
		for (const t of inUnit)
			for (const q of t.quiz) expect.soft(t.sections, q.id).toContain(q.section?.slice(1));
	});

	it('has at least 75 quiz questions with different ids', () => {
		const ids = inUnit.flatMap((t) => t.quiz.map((q) => q.id));
		expect(ids.length).toBeGreaterThanOrEqual(75);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('every worked example is used once, and links to the section that shows it', () => {
		const files = Object.entries(examples).filter(([file]) => file.includes(`/${unit}/`));
		expect(files.length).toBeGreaterThan(0);
		for (const [file, source] of files) {
			const topic = inUnit.find((t) => t.source.includes(file.slice(2)))!;
			expect(topic, file).toBeDefined();
			expect(topic.id, file).toBe(/^topic: (t\d+)$/m.exec(source)![1]);
			expect(topic.sections, file).toContain(/^section: '?([^'\n]+)'?$/m.exec(source)![1]);
			expect(
				inUnit.filter((t) => t.source.includes(file.slice(2))),
				file
			).toHaveLength(1);
			for (const part of ['question', 'method', 'answer'])
				expect(source, file).toContain(`<ExamplePart kind="${part}">`);
		}
	});

	it('every worked example is on the worked problems page, with its solution closed', () => {
		const files = Object.entries(examples).filter(([file]) => file.includes(`/${unit}/`));
		const problems = unitProblems(n).flatMap((group) => group.problems);
		expect(problems.map((p) => `./${unit}/${p.slug}.svx`).sort()).toEqual(
			files.map(([file]) => file).sort()
		);
		for (const p of problems) {
			expect.soft(p.title, p.slug).not.toBe('');
			expect.soft(p.path, p.slug).toMatch(/^\/unit-\d\/[\w-]+#[^\s#]+$/);
		}
		for (const [file, source] of files) {
			const [question, solution] = source.split('<Solution>');
			expect.soft(question, file).toContain('kind="question"');
			expect.soft(solution, file).toContain('kind="method"');
			expect.soft(solution, file).toMatch(/<\/Solution>\s*$/);
		}
	});

	it('every topic has a key points file', () => {
		for (const t of inUnit)
			expect(revision, t.slug).toHaveProperty([`/src/lib/revision/${unit}/${t.slug}.svx`]);
	});
});
