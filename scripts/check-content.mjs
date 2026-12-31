#!/usr/bin/env node
/**
 * Content checks that run in CI and before every commit:
 * 1. No course or subject code appears anywhere in the published site or repo text.
 * 2. Every <Term id="..."> points at a term that exists in the glossary.
 * 3. Links between pages use href(), so they work when the site is in a sub-folder.
 * 4. Every topic has an introduction and three to five outcomes for the top of its page.
 * Exits with code 1 and lists every problem it finds.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const SCAN = ['src', 'static', 'scripts', 'e2e', '.github', 'README.md', 'CONTENT_GUIDE.md'];
const TEXT = /\.(svelte|svx|ts|js|mjs|css|html|md|json|ya?ml|svg|txt)$/;

/** Shapes of university course codes: two or three letters and digits, mixed */
const CODE_PATTERNS = [/\b[A-Z]{2,3}\d{2}[A-Z]{2,3}\d{3}[A-Z]?\b/g, /\b[A-Z]{2,4}[ -]?\d{4,5}\b/g];

/**
 * @param {string} path
 * @param {string[]} [out]
 * @returns {string[]}
 */
function walk(path, out = []) {
	let st;
	try {
		st = statSync(path);
	} catch {
		return out;
	}
	if (st.isDirectory()) {
		for (const name of readdirSync(path)) walk(join(path, name), out);
	} else if (TEXT.test(path)) {
		out.push(path);
	}
	return out;
}

const files = SCAN.flatMap((p) => walk(join(root, p)));
/** @type {string[]} */
const problems = [];

// 1. Course codes
for (const file of files) {
	const lines = readFileSync(file, 'utf8').split('\n');
	lines.forEach((line, i) => {
		for (const re of CODE_PATTERNS) {
			for (const m of line.matchAll(re)) {
				problems.push(`${relative(root, file)}:${i + 1} looks like a course code: "${m[0]}"`);
			}
		}
	});
}

// 2. Glossary terms
const glossarySrc = readFileSync(join(root, 'src/lib/data/glossary.ts'), 'utf8');
const ids = new Set([...glossarySrc.matchAll(/^\t\tid: '([^']+)'/gm)].map((m) => m[1]));
for (const file of files.filter((f) => /\.(svelte|svx)$/.test(f))) {
	const text = readFileSync(file, 'utf8');
	for (const m of text.matchAll(/<Term\s+id="([^"]+)"/g)) {
		if (m[1] !== '...' && !ids.has(m[1])) {
			problems.push(
				`${relative(root, file)} uses <Term id="${m[1]}">, which is not in the glossary`
			);
		}
	}
}

// 3. Links that would break if the site is in a sub-folder
for (const file of files.filter((f) => /\.(svelte|svx)$/.test(f))) {
	const lines = readFileSync(file, 'utf8').split('\n');
	lines.forEach((line, i) => {
		for (const m of line.matchAll(/\]\((\/[^)\s]*)\)|\shref="(\/[^"]*)"/g)) {
			const path = m[1] ?? m[2];
			problems.push(
				`${relative(root, file)}:${i + 1} links to ${path} without the base path. Use <a href={href('${path}')}>`
			);
		}
	});
}

// 4. Introductions and outcomes
const navSrc = readFileSync(join(root, 'src/lib/data/nav.ts'), 'utf8');
const introSrc = readFileSync(join(root, 'src/lib/data/introductions.ts'), 'utf8');
const introductions = new Map(
	[...introSrc.matchAll(/^\t(t\d+): \{([\s\S]*?)^\t\}/gm)].map((m) => [m[1], m[2]])
);
for (const id of new Set([...navSrc.matchAll(/'(t\d{2})'/g)].map((m) => m[1]))) {
	const entry = introductions.get(id) ?? '';
	const outcomes = entry.split('outcomes: [')[1]?.match(/^\t{3}['"]/gm)?.length ?? 0;
	if (!/intro:\s*['"]\S/.test(entry)) {
		problems.push(`src/lib/data/introductions.ts has no introduction for topic ${id}`);
	}
	if (outcomes < 3 || outcomes > 5) {
		problems.push(
			`src/lib/data/introductions.ts has ${outcomes} outcomes for topic ${id}. It needs three to five`
		);
	}
}

if (problems.length) {
	console.error(`Content check failed (${problems.length}):\n  ` + problems.join('\n  '));
	process.exit(1);
}
console.log(`Content check passed: ${files.length} files, ${ids.size} glossary terms.`);
