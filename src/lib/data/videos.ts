import type { ExternalLink } from '#lib/components/content/ExploreFurther.svelte';

/**
 * Videos chosen by the course teacher, listed by topic id (see nav.ts).
 * Each topic page shows its list under "Related videos" after the quiz.
 * This is the one place to add, change or remove a video: no page needs editing.
 *
 * To add a video, copy an entry into the topic's list:
 *
 * 	t04: [
 * 		{
 * 			title: 'Breadth-first search, step by step',
 * 			source: 'Channel or course name',
 * 			note: 'Optional: one short line on what it covers.',
 * 			url: 'https://www.youtube.com/watch?v=...'
 * 		}
 * 	],
 *
 * Links must start with https://. Videos open in a new tab; they are never
 * embedded, because the Content Security Policy blocks third-party frames.
 */
export const topicVideos: Record<string, ExternalLink[]> = {};

/** Videos for one topic, in the order listed */
export function videosFor(id: string | undefined): ExternalLink[] {
	return id ? (topicVideos[id] ?? []) : [];
}
