#!/usr/bin/env node
/**
 * Keeps the look in one place. Fails when a component types in a colour, forces
 * capitals, puts a gradient on a button, uses a weight the fonts do not have, or uses a token that does not exist.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const files = readdirSync(src, { recursive: true, withFileTypes: true })
	.filter((f) => f.isFile() && /\.(svelte|css)$/.test(f.name))
	.map((f) => join(f.parentPath, f.name));

/** @param {string} file */
const styles = (file) => {
	const text = readFileSync(file, 'utf8');
	const css = file.endsWith('.css') ? text : (/<style>([\s\S]*)<\/style>/.exec(text)?.[1] ?? '');
	// Keep line numbers right when comments and the script part are removed
	const start = text.indexOf(css);
	return (
		text.slice(0, start).replace(/[^\n]/g, '') +
		css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ''))
	);
};

/** The two-colour dots of the theme options, the light that passes over a loading page, and lines under links */
const GRADIENTS = ['ui/Swatch.svelte', 'design/skeleton.css', 'content/PageIntro.svelte'];

const rules = [
	{ name: 'a typed-in colour; use a token', test: /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/i },
	{ name: 'forced small capitals', test: /font-variant-caps:\s*(?!normal)/ },
	{ name: 'forced capitals', test: /text-transform:\s*uppercase/ },
	{
		name: 'a gradient; buttons and cards are flat',
		test: /(background[\w-]*|--button[\w-]*):.*gradient\(/
	},
	{ name: 'a weight above 700', test: /font-weight:\s*[89]00/ }
];

// Tokens, and properties that a component or script sets for itself
/** @type {Set<string>} */
const defined = new Set();
for (const file of readdirSync(src, { recursive: true, withFileTypes: true })
	.filter((f) => f.isFile() && /\.(svelte|css|ts)$/.test(f.name))
	.map((f) => join(f.parentPath, f.name))) {
	const text = readFileSync(file, 'utf8');
	for (const m of text.matchAll(/(--[\w-]+)(?::|=\{)|setProperty\('(--[\w-]+)'/g))
		defined.add(m[1] ?? m[2]);
}

/** @type {string[]} */
const problems = [];
for (const file of files) {
	const isTokens = file.endsWith('design/tokens.css');
	styles(file)
		.split('\n')
		.forEach((line, i) => {
			const at = `${relative(root, file)}:${i + 1}`;
			for (const rule of rules) {
				if (isTokens && rule === rules[0]) continue;
				if (GRADIENTS.some((f) => file.endsWith(f)) && rule.name.startsWith('a gradient')) continue;
				if (rule.test.test(line)) problems.push(`${at}: ${rule.name}\n    ${line.trim()}`);
			}
			for (const [, name] of line.matchAll(/var\((--[\w-]+)/g))
				if (!defined.has(name)) problems.push(`${at}: ${name} is not defined`);
		});
}

if (problems.length) {
	console.error(`${problems.length} style problem(s):\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log(`Style check passed for ${files.length} files.`);
