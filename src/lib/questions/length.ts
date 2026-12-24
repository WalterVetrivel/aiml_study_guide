/** Letters and spaces in one handwritten line on an A4 page with margins: about 11 words */
const LINE = 62;

/** The text that a student writes, without the marks of Markdown and LaTeX */
const plain = (text: string) =>
	text
		.replace(/\$`(.*?)`\$/g, (_, maths: string) => formula(maths))
		.replace(/<[^>]+>|&#\d+;/g, '')
		.replace(/\\([*_])/g, '$1')
		.replace(/(^|[^\w*])\*(?=\S)|\*(?=[^\w*]|$)/g, '$1')
		.trim();

const formula = (maths: string) =>
	maths
		.replace(/\\(text|frac|sqrt|hat|bar|lvert|rvert|lVert|rVert|left|right)\b/g, '')
		.replace(/\\[a-z]+/gi, 'x')
		.replace(/[{}\\^_&\s]/g, '');

/**
 * About how many lines a sample answer takes when it is written by hand. Every
 * list item and table row starts a new line, and a formula takes two.
 */
export function handwrittenLines(source: string): number {
	const text = source
		.replace(/<script[\s\S]*?<\/script>/, '')
		.replace(/<Sketch[^>]*\/>/g, '')
		.replace(/^```math\n[\s\S]*?^```$/gm, '§§');
	let lines = 0;
	for (const line of text.split('\n')) {
		if (!line.trim() || /^\|[\s|:-]+\|$/.test(line)) continue;
		if (line === '§§') lines += 2;
		else if (line.startsWith('|')) {
			const cells = line.split('|').slice(1, -1);
			lines += Math.max(...cells.map((c) => Math.ceil(plain(c).length / (LINE / cells.length))), 1);
		} else lines += Math.ceil(plain(line).length / LINE);
	}
	return lines;
}
