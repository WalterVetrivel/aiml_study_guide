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
