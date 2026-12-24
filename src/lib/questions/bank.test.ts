import { describe, expect, it } from 'vitest';
import { topicById, topicPath, topics } from '#lib/data/nav';
import { pageSections } from '#lib/search/sections';
import { answerFile, questionsForTopic, questionsForUnit, twoMarks } from './bank';
import { handwrittenLines } from './length';

const pages = import.meta.glob<string>('/src/routes/unit-*/*/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});
const answers = import.meta.glob<string>('./unit-*/*.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

describe('two-mark questions', () => {
	it('are numbered in order in each unit', () => {
		for (const unit of [1, 2, 3, 4, 5]) {
			const ids = questionsForUnit(unit).map((q) => q.id);
			expect(ids.length).toBeGreaterThan(0);
			expect(ids).toEqual(ids.map((_, i) => `u${unit}-a${i + 1}`));
		}
	});

	it('link to a section of a topic, with the first topic in their own unit', () => {
		for (const q of twoMarks) {
			expect(topicById(q.topics[0].id)?.unit, q.id).toBe(Number(q.id[1]));
			for (const { id, section } of q.topics) {
				const source = pages[`/src/routes${topicPath(topicById(id)!)}/+page.svx`];
				expect
					.soft(
						pageSections(source).map((s) => s.id),
						q.id
					)
					.toContain(section);
			}
		}
	});

	it('are on a topic page, between its key points and its quiz, when the topic has any', () => {
		for (const topic of topics) {
			const source = pages[`/src/routes${topicPath(topic)}/+page.svx`];
			const order = ['</KeyPoints>', '<TwoMarkQuestions />', '<Quiz'].map((s) => source.indexOf(s));
			if (questionsForTopic(topic.id).length) {
				expect.soft(order[1], topic.slug).toBeGreaterThan(order[0]);
				expect.soft(order[1], topic.slug).toBeLessThan(order[2]);
			} else expect.soft(order[1], topic.slug).toBe(-1);
		}
	});
});

describe('sample answers', () => {
	it('has one file for each question', () => {
		expect(Object.keys(answers).sort()).toEqual(
			twoMarks.map((q) => `./${answerFile(q.id)}`).sort()
		);
	});

	it('fit in 10 handwritten lines, not counting the diagram', () => {
		for (const [file, source] of Object.entries(answers))
			expect.soft(handwrittenLines(source), file).toBeLessThanOrEqual(10);
	});

	it('do not say how marks are given', () => {
		for (const [file, source] of Object.entries(answers))
			expect.soft(source, file).not.toMatch(/\bmarks? (for|each)\b|\b(one|two|half|1|2) marks?\b/i);
	});
});
