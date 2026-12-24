import { describe, expect, it } from 'vitest';
import { topicById, topicPath, topics } from '#lib/data/nav';
import { pageSections } from '#lib/search/sections';
import {
	answerFile,
	isLong,
	longQuestions,
	partOf,
	questionsForTopic,
	questionsForUnit,
	twoMarks
} from './bank';
import { handwrittenLines } from './length';

const pages = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const files = import.meta.glob<string>('./unit-*/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

const all = [...twoMarks, ...longQuestions];
const answers = twoMarks.map((q) => [q.id, files[`./${answerFile(q.id)}`]]);
const outlines = longQuestions.map((q) => [q.id, files[`./${answerFile(q.id)}`]]);

const sectionsOf = (topicId: string) => {
	const topic = topicById(topicId);
	return topic
		? pageSections(pages[`/src/routes${topicPath(topic)}/+page.svx`]).map((s) => s.id)
		: [];
};

describe('exam questions', () => {
	it('are numbered in order in each unit', () => {
		for (const unit of [1, 2, 3, 4, 5]) {
			for (const part of ['a', 'b', 'p']) {
				const ids = questionsForUnit(unit)
					.map((q) => q.id)
					.filter((id) => partOf(id) === part);
				if (part !== 'p') expect(ids.length).toBeGreaterThan(0);
				expect(ids).toEqual(ids.map((_, i) => `u${unit}-${part}${i + 1}`));
			}
		}
	});

	it('link to a section of a topic, with the first topic in their own unit', () => {
		for (const q of all) {
			expect(topicById(q.topics[0].id)?.unit, q.id).toBe(Number(q.id[1]));
			for (const { id, section } of q.topics) {
				expect.soft(sectionsOf(id), q.id).toContain(section);
			}
		}
	});

	it('are on a topic page, between its key points and its quiz, when the topic has any', () => {
		for (const topic of topics) {
			const source = pages[`/src/routes${topicPath(topic)}/+page.svx`];
			const order = ['</KeyPoints>', '<ExamQuestions />', '<Quiz'].map((s) => source.indexOf(s));
			if (questionsForTopic(topic.id).length) {
				expect.soft(order[1], topic.slug).toBeGreaterThan(order[0]);
				expect.soft(order[1], topic.slug).toBeLessThan(order[2]);
			} else expect.soft(order[1], topic.slug).toBe(-1);
		}
	});
});

describe('sample answers and outlines', () => {
	it('has one file for each question', () => {
		expect(Object.keys(files).sort()).toEqual(all.map((q) => `./${answerFile(q.id)}`).sort());
	});

	it('do not say how marks are given', () => {
		for (const [file, source] of Object.entries(files))
			expect.soft(source, file).not.toMatch(/\bmarks? (for|each)\b|\b(one|two|half|1|2) marks?\b/i);
	});

	it('fit in 10 handwritten lines for two marks, not counting the diagram', () => {
		for (const [id, source] of answers)
			expect.soft(handwrittenLines(source), id).toBeLessThanOrEqual(10);
	});
});

describe('sample outlines', () => {
	it('are only for 16-mark questions', () => {
		for (const q of all)
			expect.soft(files[`./${answerFile(q.id)}`].includes('<OutlinePart'), q.id).toBe(isLong(q.id));
	});

	it('have definitions, sub-topics, diagrams and examples', () => {
		for (const [id, source] of outlines)
			for (const kind of ['definitions', 'cover', 'diagrams', 'examples'])
				expect.soft(source, id).toContain(`<OutlinePart kind="${kind}">`);
	});

	it('plan 5 pages', () => {
		for (const [id, source] of outlines) {
			const pages = Array.from(source.matchAll(/\* \((\d*)(½?) pages?\)/g), ([, whole, half]) => {
				return Number(whole) + (half ? 0.5 : 0);
			});
			expect
				.soft(
					pages.reduce((a, b) => a + b, 0),
					id
				)
				.toBe(5);
		}
	});

	it('link to sections that exist', () => {
		for (const [id, source] of outlines) {
			const links = Array.from(source.matchAll(/<See at="([^#"]+)#([^"]+)">/g));
			expect.soft(links.length, id).toBeGreaterThan(0);
			for (const [, topic, section] of links)
				expect.soft(sectionsOf(topic), `${id} ${topic}`).toContain(section);
		}
	});
});
