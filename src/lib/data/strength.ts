/** How well someone knows each topic, worked out from their quiz attempts */
import type { Attempt } from '#lib/stores/attempts.svelte';
import { topics } from './nav';

/** Fewer topics than this say little about what is strong or weak */
export const ENOUGH_TOPICS = 6;

/** Every attempt counts, so a topic that took five tries is weaker than one that took one. Strongest first. */
export const topicStrength = ({ attempts }: { attempts: readonly Attempt[] }) =>
	topics
		.flatMap((topic) => {
			const tries = attempts.filter((a) => a.quiz === topic.id);
			if (!tries.length) return [];
			const sum = (of: (a: Attempt) => number) => tries.reduce((n, a) => n + of(a), 0);
			return [{ topic, tries: tries.length, share: sum((a) => a.score) / sum((a) => a.total) }];
		})
		.sort((a, b) => b.share - a.share || a.tries - b.tries);
