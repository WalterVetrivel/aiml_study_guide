/** The heading id mdsvex gives a Markdown heading (rehype-slug style) */
export function slugify(text: string): string {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\p{L}\p{N}\s_-]/gu, '')
		.replace(/\s/g, '-');
}

/** Plain text of a Markdown heading: drops tags, maths markers and emphasis */
export function headingText(md: string): string {
	return md
		.replace(/<[^>]+>/g, '')
		.replace(/\$`([^`]*)`\$/g, '$1')
		.replace(/\\\*/g, '§STAR§')
		.replace(/[*_`\\]/g, '')
		.replace(/§STAR§/g, '*')
		.trim();
}
