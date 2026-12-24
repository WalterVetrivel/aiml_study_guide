/** The sections of a Markdown page, read from its headings. */
import { heading_slug } from 'mdsvex';
import { headingText } from './slug.ts';

export interface Section {
	/** 2 for a section, 3 for a sub-section */
	level: number;
	text: string;
	/** The id mdsvex gives the heading on the page */
	id: string;
}

/**
 * Lists the ## and ### headings of a page. When a heading is repeated, such as
 * "Algorithm", mdsvex adds a number to its id, and so does this list.
 */
export function pageSections(source: string): Section[] {
	const seen: Record<string, number> = {};
	const sections: Section[] = [];
	// Python comments in code blocks also start with #
	const text = source.replace(/^```[\s\S]*?^```/gm, '');
	for (const m of text.matchAll(/^(#{1,6}) (.+)$/gm)) {
		const title = headingText(m[2]);
		const slug = heading_slug(title);
		const count = seen[slug] ?? 0;
		seen[slug] = count + 1;
		if (m[1].length === 2 || m[1].length === 3)
			sections.push({
				level: m[1].length,
				text: title,
				id: count ? `${slug}-${count}` : slug
			});
	}
	return sections;
}
