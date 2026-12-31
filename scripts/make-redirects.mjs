#!/usr/bin/env node
/**
 * Makes the pages for the old address, https://waltervetrivel.github.io/aiml_study_guide.
 * Each opens the same page at the new address. If the browser has progress saved at the
 * old one, the page first offers to bring it (src/lib/stores/moved.ts takes it in).
 *
 *   node scripts/make-redirects.mjs https://new-address build redirects
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const css = `
:root { color-scheme: light dark; --paper: #ebeef2; --card: #fff; --ink: #050a18; --soft: #475069; --button: #c2044a; --link: #003a8c; }
@media (prefers-color-scheme: dark) { :root { --paper: #02040b; --card: #111b32; --ink: #eef2fb; --soft: #b1bcd4; --link: #8fbcff; } }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--paper); color: var(--ink); font: 1.0625rem/1.6 system-ui, sans-serif; }
main { box-sizing: border-box; width: min(560px, 100vw - 32px); margin: 16px; padding: 32px; border-radius: 4px; background: var(--card); }
h1 { margin: 0 0 16px; font-size: 1.75rem; line-height: 1.2; }
p { margin: 0 0 16px; }
.soft { margin: 0; color: var(--soft); }
.buttons { display: flex; flex-wrap: wrap; gap: 8px 24px; align-items: center; }
a { color: var(--link); }
button { min-height: 44px; padding: 8px 20px; border: 0; border-radius: 4px; background: var(--button); color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
:focus-visible { outline: 3px solid var(--link); outline-offset: 2px; }
[hidden] { display: none; }
`;

/** Runs in the browser, at the old address. `site` is the new one. */
function start(/** @type {string} */ site, /** @type {string | null} */ page) {
	// The old address has the name of the repository first: /aiml_study_guide/unit-1
	const path = page ?? (location.pathname.replace(/^\/[^/]*/, '').replace(/\.html$/, '') || '/');
	const to = site + path + location.search;
	const keys = ['study', 'quiz-attempts', 'games', 'name', 'last-topic'];
	/** @type {{ study?: { earned?: object } | null, 'quiz-attempts'?: unknown[] | null, games?: { stars?: object } | null, name?: unknown }} */
	let saved = {};
	let brought = null;
	try {
		brought = localStorage.getItem('moved');
		saved = /** @type {typeof saved} */ (
			Object.fromEntries(keys.map((key) => [key, JSON.parse(localStorage.getItem(key) ?? 'null')]))
		);
	} catch {
		// The browser keeps nothing, or something that is not ours
	}
	const any =
		saved.name ||
		saved['quiz-attempts']?.length ||
		Object.keys(saved.study?.earned ?? {}).length ||
		Object.values(saved.games?.stars ?? {}).some(
			(list) => Array.isArray(list) && list.some((n) => n > 0)
		);
	const go = document.querySelector('a');
	if (go) go.href = to + location.hash;
	if (brought || !any) return location.replace(to + location.hash);

	for (const id of ['offer', 'bring']) document.getElementById(id)?.removeAttribute('hidden');
	document.getElementById('bring')?.addEventListener('click', () => {
		try {
			localStorage.setItem('moved', '1');
		} catch {
			// It asks again next time
		}
		location.replace(`${to}#bring=${encodeURIComponent(JSON.stringify(saved))}`);
	});
}

const hash = (/** @type {string} */ text) =>
	`'sha256-${createHash('sha256').update(text).digest('base64')}'`;

/**
 * @param {string} site The new address, without a / at the end
 * @param {string} path Where the page is there, such as /unit-1
 * @param {boolean} [always] Open this path, and not the one in the address bar
 */
export function redirectPage(site, path, always = false) {
	const js = `(${String(start)})(${JSON.stringify(site)}, ${JSON.stringify(always ? path : null)});`;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hash(js)}; style-src ${hash(css)}; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The study guide has moved</title>
<link rel="canonical" href="${site}${path}">
<noscript><meta http-equiv="refresh" content="0; url=${site}${path}"></noscript>
<style>${css}</style>
</head>
<body>
<main>
<h1>The study guide has moved</h1>
<p>Foundations of AI and ML has a new address. Please update your bookmarks.</p>
<p id="offer" hidden>This browser has progress saved at the old address. You can take it with you.</p>
<p class="buttons"><button type="button" id="bring" hidden>Bring my progress</button> <a href="${site}${path}">Go to the new site</a></p>
</main>
<script>${js}</script>
</body>
</html>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [site, from, out] = process.argv.slice(2);
	if (!out || new URL(site).origin !== site) throw new Error('Give the address, build and output');
	const pages = readdirSync(from, { recursive: true, withFileTypes: true })
		.filter((file) => file.isFile() && file.name.endsWith('.html'))
		.map((file) => relative(from, join(file.parentPath, file.name)));
	for (const file of pages) {
		// GitHub shows 404.html for any other address, such as a PDF. Its script opens the same one.
		const path = `/${file.split(sep).join('/')}`.replace(/(index|404)?\.html$/, '');
		// A page that only sends readers on, such as /syllabus, would lose the progress in the link
		const next = /http-equiv="refresh" content="0;url=([^"]*)"/.exec(
			readFileSync(join(from, file), 'utf8')
		)?.[1];
		mkdirSync(dirname(join(out, file)), { recursive: true });
		writeFileSync(
			join(out, file),
			redirectPage(site, next ? new URL(next, site + path).pathname : path, !!next)
		);
	}
	console.log(`Made ${pages.length} pages that open ${site}`);
}
