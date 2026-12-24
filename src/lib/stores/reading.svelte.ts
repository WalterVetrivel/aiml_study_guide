/**
 * The topic, and the section in it, that the reader had open last. The home page
 * offers to continue there. It stays in this browser.
 */
import { topicById, topicPath, type Topic } from '#lib/data/nav';
import { readSaved, writeSaved } from './saved';

const KEY = 'last-topic';

export interface Section {
	id: string;
	text: string;
}

interface Place {
	topic: Topic;
	/** Not given at the start of the page */
	section?: Section;
	/** The address of the topic, and of the section in it */
	path: string;
}

/** Checks what was saved: a topic can be renamed or removed after it was saved */
export function toPlace(saved: unknown): Place | undefined {
	if (typeof saved !== 'object' || !saved) return;
	const { topic: id, section } = saved as { topic?: unknown; section?: Partial<Section> };
	const topic = typeof id === 'string' ? topicById(id) : undefined;
	if (topic?.status !== 'ready') return;
	const path = topicPath(topic);
	if (typeof section?.id !== 'string' || typeof section.text !== 'string') return { topic, path };
	return {
		topic,
		section: { id: section.id, text: section.text },
		path: `${path}#${section.id}`
	};
}

class Reading {
	last = $state.raw<Place>();

	/** Called when the page has hydrated, because the built page cannot know this */
	load() {
		this.last = toPlace(readSaved(KEY));
	}

	save(topic: string, section?: Section) {
		const value = { topic, section };
		writeSaved(KEY, value);
		this.last = toPlace(value);
	}
}

export const reading = new Reading();
