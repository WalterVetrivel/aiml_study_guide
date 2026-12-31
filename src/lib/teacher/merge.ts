/** What is saved for one student, and how two devices are put together: the best of both */
import { toAttempts, type Attempt } from '#lib/stores/attempts.svelte';
import { toProgress } from '#lib/stores/games.svelte';
import { toStudy, type Saved } from '#lib/stores/study.svelte';

export interface Progress { study: Saved; attempts: Attempt[]; games: ReturnType<typeof toProgress> }

export const fold = (x: { study?: unknown; attempts?: unknown; games?: unknown }): Progress => ({
	study: toStudy(x.study), attempts: toAttempts(x.attempts), games: toProgress(x.games)
});

export function merge(a: Progress, b: Progress): Progress {
	const topics = { ...a.study.topics };
	for (const [id, r] of Object.entries(b.study.topics)) {
		const t = topics[id];
		const best = !t || r.score / r.total > t.score / t.total ? r : t;
		const cleared = Math.min(t?.cleared ?? Infinity, r.cleared ?? Infinity);
		topics[id] = { score: best.score, total: best.total };
		if (cleared < Infinity) topics[id].cleared = cleared;
		if (t?.improved || r.improved) topics[id].improved = true;
	}
	const earned = { ...a.study.earned };
	for (const [id, at] of Object.entries(b.study.earned)) earned[id] = Math.min(earned[id] ?? Infinity, at);
	const seen = new Set(a.attempts.map((x) => `${x.quiz} ${x.at}`));
	const stars = { ...a.games.stars };
	for (const [id, list] of Object.entries(b.games.stars) as [keyof typeof stars, (0 | 1 | 2 | 3)[]][])
		stars[id] = list.map((n, i) => Math.max(n, stars[id]?.[i] ?? 0) as 0 | 1 | 2 | 3);
	return {
		study: {
			version: 1, topics, earned,
			visited: [...new Set([...a.study.visited, ...b.study.visited])],
			pats: Math.max(a.study.pats, b.study.pats),
			quizzes: [...new Set([...a.study.quizzes, ...b.study.quizzes])]
		},
		attempts: [...a.attempts, ...b.attempts.filter((x) => !seen.has(`${x.quiz} ${x.at}`))].sort((x, y) => y.at - x.at),
		games: { ...b.games, stars }
	};
}
