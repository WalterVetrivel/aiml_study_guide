/**
 * Builds the site search index at build time: published topics, the sections
 * inside them (from their ## headings), glossary terms and the other pages.
 */
import { glossary } from '#lib/data/glossary';
import { pages, readyTopics, topicPath, unitByNumber, units } from '#lib/data/nav';
import { headingText, slugify } from './slug';
import type { SearchEntry } from './types';

export function buildIndex(sources: Record<string, string>): SearchEntry[] {
	const entries: SearchEntry[] = [];

	for (const unit of units) {
		entries.push({
			kind: 'page',
			title: `Unit ${unit.number}: ${unit.title}`,
			context: unit.summary,
			path: `/${unit.slug}`
		});
	}
	for (const [path, title] of Object.entries(pages)) {
		if (path === '/styleguide') continue;
		entries.push({ kind: 'page', title, context: 'Page', path });
	}

	for (const topic of readyTopics()) {
		const path = topicPath(topic);
		const unit = unitByNumber(topic.unit);
		entries.push({
			kind: 'topic',
			title: topic.title,
			context: `Unit ${unit.number} · ${topic.summary}`,
			path
		});
		const src = sources[`/src/routes${path}/+page.svx`];
		if (!src) continue;
		for (const m of src.matchAll(/^#{2,3} (.+)$/gm)) {
			const text = headingText(m[1]);
			entries.push({
				kind: 'section',
				title: text,
				context: `${topic.title} · Unit ${unit.number}`,
				path: `${path}#${slugify(text)}`
			});
		}
	}

	for (const g of glossary) {
		entries.push({
			kind: 'term',
			title: g.term,
			context: g.definition,
			path: `/glossary#${g.id}`
		});
	}
	return entries;
}
