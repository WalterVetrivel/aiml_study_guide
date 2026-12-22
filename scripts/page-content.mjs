/**
 * Reads the content of a built page (its words, links and screen-reader labels)
 * and compares two versions of it. Used by compare-text.mjs.
 */

/**
 * @typedef {object} PageContent
 * @property {string} title
 * @property {string} description
 * @property {string[]} text Every piece of text a reader or screen reader gets, in order
 * @property {string[]} labels aria-label, title, alt and placeholder values, in order
 * @property {string[]} links Link addresses, in order
 * @property {string[]} anchors Heading ids that links can point to, in order
 */

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const SKIP = new Set(['script', 'style', 'template']);
const LABELS = ['aria-label', 'title', 'alt', 'placeholder'];
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|[^<]+/g;
const ATTRIBUTE = /([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

/** @type {Record<string, string>} */
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** @param {string} s */
const clean = (s) =>
	s
		.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, /** @type {string} */ e) =>
			e[0] === '#'
				? String.fromCodePoint(
						e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))
					)
				: (ENTITIES[e] ?? all)
		)
		.replace(/\s+/g, ' ')
		.trim();

/** @param {string} source */
function attributes(source) {
	/** @type {Record<string, string>} */
	const out = {};
	for (const m of source.matchAll(ATTRIBUTE)) out[m[1]] = clean(m[2] ?? m[3] ?? m[4] ?? '');
	return out;
}

/**
 * @param {string} html
 * @returns {PageContent}
 */
export function readPage(html) {
	/** @type {PageContent} */
	const page = { title: '', description: '', text: [], labels: [], links: [], anchors: [] };
	/** @type {{ tag: string, hidden: boolean }[]} */
	const open = [];
	const hidden = () => open.at(-1)?.hidden ?? false;

	for (const m of html.matchAll(TOKEN)) {
		if (m[0].startsWith('<!--')) continue;
		if (!m[2]) {
			const words = clean(m[0]);
			if (!words || hidden()) continue;
			if (open.at(-1)?.tag === 'title' && open.at(-2)?.tag === 'head') page.title = words;
			else page.text.push(words);
			continue;
		}
		const tag = m[2].toLowerCase();
		if (m[1]) {
			const at = open.findLastIndex((o) => o.tag === tag);
			if (at >= 0) open.length = at;
			continue;
		}
		const attrs = attributes(m[3]);
		// Parts hidden from screen readers are decoration, so the style may change them
		const isHidden = hidden() || SKIP.has(tag) || attrs['aria-hidden'] === 'true';
		if (!isHidden) {
			if (tag === 'meta' && attrs.name === 'description') page.description = attrs.content;
			for (const name of LABELS) if (attrs[name]) page.labels.push(attrs[name]);
			if (tag === 'a' && attrs.href) page.links.push(attrs.href);
			if (/^h[1-6]$/.test(tag) && attrs.id) page.anchors.push(attrs.id);
		}
		if (!VOID.has(tag) && !m[3].endsWith('/')) open.push({ tag, hidden: isHidden });
	}
	return page;
}

/**
 * The first place where two lists differ, with a little context.
 * @param {string} what
 * @param {string[]} before
 * @param {string[]} after
 */
function firstDifference(what, before, after) {
	let i = 0;
	while (i < before.length && i < after.length && before[i] === after[i]) i++;
	if (i === before.length && i === after.length) return [];
	const near = (/** @type {string[]} */ list) =>
		list.slice(Math.max(0, i - 3), i + 8).join(' ') || '(nothing)';
	return [`${what} changed\n      before: ${near(before)}\n      after:  ${near(after)}`];
}

/** Compares word by word, so splitting a sentence into other elements is fine */
const words = (/** @type {string[]} */ text) => text.join(' ').split(' ').filter(Boolean);

/**
 * @param {PageContent} before
 * @param {PageContent} after
 * @returns {string[]} One message for each kind of difference
 */
export function comparePages(before, after) {
	return [
		...firstDifference('title', [before.title], [after.title]),
		...firstDifference('description', [before.description], [after.description]),
		...firstDifference('text', words(before.text), words(after.text)),
		...firstDifference('labels', before.labels, after.labels),
		...firstDifference('links', before.links, after.links),
		...firstDifference('heading ids', before.anchors, after.anchors)
	];
}

const UNITS = /<section aria-labelledby="units"[\s\S]*?<\/section>/;

/**
 * The home page may repeat unit names, topic titles, topic counts and "Coming soon"
 * inside its Units section. Everything else on it must stay the same.
 * @param {string} before
 * @param {string} after
 * @param {{ text: string[], links: string[] }} allowed Text and links the section may repeat
 * @returns {string[]}
 */
export function compareHome(before, after, allowed) {
	const old = UNITS.exec(before)?.[0];
	const now = UNITS.exec(after)?.[0];
	if (!old || !now) return ['the Units section is missing'];

	const problems = comparePages(
		readPage(before.replace(UNITS, '')),
		readPage(after.replace(UNITS, ''))
	);
	const a = readPage(old);
	const b = readPage(now);
	for (const key of /** @type {const} */ (['text', 'labels', 'links', 'anchors'])) {
		const extras = new Set([...a.text, ...a.links, ...allowed.text, ...allowed.links]);
		for (const item of a[key])
			if (!b[key].includes(item)) problems.push(`Units section lost ${key}: "${item}"`);
		for (const item of b[key])
			if (!a[key].includes(item) && !extras.has(item))
				problems.push(`Units section gained ${key}: "${item}"`);
	}
	return problems;
}

/**
 * Files that hold content. The style migration must not edit them.
 * @param {string} path
 */
export function isContentFile(path) {
	if (path.startsWith('src/routes/styleguide/')) return false;
	return (
		path.endsWith('.svx') ||
		path.startsWith('src/lib/data/') ||
		/^src\/routes\/unit-\d\/.+\.ts$/.test(path)
	);
}

/**
 * Text written in a component's markup and script, without its styles, for a
 * change report. Covers words that only appear after a click.
 * @param {string} source
 * @returns {string[]}
 */
export function componentText(source) {
	const code = source
		.replace(/<style[\s\S]*?<\/style>/g, '')
		.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
		.replace(/^\s*import .*$/gm, '')
		.replace(/\s(?:class|d|viewBox|points|transform|style)=(?:"[^"]*"|'[^']*'|\{[^}]*\})/g, '');
	const found = [
		...[...code.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)].map((m) => m[1]),
		...[...code.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)].map((m) => m[2])
	];
	return found.map(clean).filter((s) => /[A-Za-z]{2,}.* .*[A-Za-z]/.test(s));
}
