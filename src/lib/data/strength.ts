/** How well someone knows each topic, worked out from their quiz attempts */
import type { Attempt } from '#lib/stores/attempts.svelte';
import { topics } from './nav';

/** Fewer topics than this say little about what is strong or weak */
export const ENOUGH_TOPICS = 6;
/** A topic with fewer answers than this is left out. Unit quizzes ask only one or two on each. */
const ENOUGH_ANSWERS = 3;

/** Every attempt counts, so a topic that took five tries is weaker than one that took one. Strongest first. */
export const topicStrength = ({ attempts }: { attempts: readonly Attempt[] }) =>
	topics
		.flatMap((topic) => {
			// Unit and custom quizzes keep the score of each topic in them
			const tries = attempts.flatMap((a) => {
				if (a.quiz === topic.id) return [[a.score, a.total]];
				const part = a.parts?.[topic.id];
				return part ? [part] : [];
			});
			const right = tries.reduce((n, [score]) => n + score, 0);
			const total = tries.reduce((n, [, of]) => n + of, 0);
			return total < ENOUGH_ANSWERS ? [] : [{ topic, tries: tries.length, share: right / total }];
		})
		.sort((a, b) => b.share - a.share || a.tries - b.tries);
