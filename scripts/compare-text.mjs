#!/usr/bin/env node
/**
 * Proves that the style migration changes no content.
 *
 *   node scripts/compare-text.mjs            build the branch point and this version, then compare
 *   node scripts/compare-text.mjs --built    compare with the existing build/ folder
 *
 * It compares this version with the commit where it left main (or BASE_REF).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import {
	compareHome,
	comparePages,
	componentText,
	isContentFile,
	readPage
} from './page-content.mjs';

/** Describes the look of the site, so its words may change with the style */
const SKIP_PAGES = new Set(['styleguide.html']);

const root = new URL('..', import.meta.url).pathname;
const baseRef = process.env.BASE_REF ?? 'origin/main';

/**
 * @param {string} command
 * @param {string[]} args
 * @param {string} [cwd]
 */
const run = (command, args, cwd = root) =>
	execFileSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 26 });

/**
 * @param {string} dir
 * @returns {string[]}
 */
const htmlFiles = (dir) =>
	readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((f) => f.isFile() && f.name.endsWith('.html'))
		.map((f) => relative(dir, join(f.parentPath, f.name)))
		.sort();

const base = run('git', ['merge-base', baseRef, 'HEAD']).trim();
/** @type {string[]} */
const problems = [];
/** @type {string[]} */
const notes = [];

// 1. No content file was edited
const changed = run('git', ['diff', '--name-only', base]).split('\n').filter(Boolean);
for (const file of changed) if (isContentFile(file)) problems.push(`${file}: content file edited`);

// 2. Every built page has the same content
const work = mkdtempSync(join(tmpdir(), 'compare-text-'));
const oldTree = join(work, 'site');
try {
	run('git', ['worktree', 'add', '--detach', oldTree, base]);
	run('npm', ['ci', '--no-audit', '--no-fund'], oldTree);
	run('npm', ['run', 'build'], oldTree);
	if (!process.argv.includes('--built')) run('npm', ['run', 'build']);

	const before = join(oldTree, 'build');
	const after = join(root, 'build');
	const pages = htmlFiles(before);
	for (const page of new Set([...pages, ...htmlFiles(after)])) {
		if (SKIP_PAGES.has(page)) continue;
		if (!existsSync(join(before, page)) || !existsSync(join(after, page))) {
			problems.push(`${page}: page ${existsSync(join(after, page)) ? 'added' : 'missing'}`);
			continue;
		}
		const old = readFileSync(join(before, page), 'utf8');
		const now = readFileSync(join(after, page), 'utf8');
		const found =
			page === 'index.html'
				? compareHome(old, now, allowedOnHome(before))
				: comparePages(readPage(old), readPage(now));
		problems.push(...found.map((f) => `${page}: ${f}`));
	}
	if (
		readFileSync(join(before, 'search.json'), 'utf8') !==
		readFileSync(join(after, 'search.json'), 'utf8')
	)
		problems.push('search.json: search text changed');

	// 3. Words inside components that may only show after a click: reported, not failed
	for (const file of changed.filter((f) => f.endsWith('.svelte'))) {
		const read = (/** @type {string} */ dir) =>
			existsSync(join(dir, file)) ? componentText(readFileSync(join(dir, file), 'utf8')) : [];
		const old = read(oldTree);
		const now = read(root);
		for (const s of old) if (!now.includes(s)) notes.push(`${file}: removed "${s}"`);
		for (const s of now) if (!old.includes(s)) notes.push(`${file}: added "${s}"`);
	}
	console.log(`Compared ${pages.length - SKIP_PAGES.size} pages with ${base.slice(0, 7)}.`);
} finally {
	run('git', ['worktree', 'remove', '--force', oldTree]);
	rmSync(work, { recursive: true, force: true });
}

if (notes.length) console.log(`\nText in components to review:\n  ${notes.join('\n  ')}`);
if (problems.length) {
	console.error(`\n${problems.length} content change(s) found:\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log('No content changed.');

/**
 * Topic titles, unit names, counts and links, read from the old unit pages.
 * @param {string} dir
 */
function allowedOnHome(dir) {
	const out = { text: ['Coming soon', '(coming soon)'], links: /** @type {string[]} */ ([]) };
	for (const page of htmlFiles(dir).filter((f) => /^unit-\d\.html$/.test(f))) {
		const unit = readPage(readFileSync(join(dir, page), 'utf8'));
		const number = /\d/.exec(page)?.[0];
		out.text.push(...unit.text, `Unit ${number}`);
		out.links.push(...unit.links);
	}
	return out;
}
