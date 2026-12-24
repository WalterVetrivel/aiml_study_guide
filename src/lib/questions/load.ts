import type { Component } from 'svelte';
import { topicPath, topics } from '#lib/data/nav';
import { answerFile, questionsForTopic, type AnsweredQuestion } from './bank';

const answers = import.meta.glob<Component>('./unit-*/*.svx', { import: 'default' });

/** The exam questions of a topic page, with their sample answers and outlines. Other pages get none. */
export async function topicQuestions(route: string | null): Promise<AnsweredQuestion[]> {
	const topic = topics.find((t) => topicPath(t) === route);
	if (!topic) return [];
	return Promise.all(
		questionsForTopic(topic.id).map(async (q) => ({
			...q,
			Body: await answers[`./${answerFile(q.id)}`]()
		}))
	);
}
