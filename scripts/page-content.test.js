import { describe, expect, it } from 'vitest';
import {
	compareHome,
	comparePages,
	componentText,
	isContentFile,
	readPage
} from './page-content.mjs';

/** @param {string} body */
const page = (body) =>
	`<html><head><title>T</title><meta name="description" content="D"></head><body>${body}</body></html>`;

describe('readPage', () => {
	it('reads text, labels, links and heading ids', () => {
		const p = readPage(
			page('<h2 id="a">One &amp; two</h2><a href="/x" aria-label="Go">Link</a><br><p>End</p>')
		);
		expect(p).toEqual({
			title: 'T',
			description: 'D',
			text: ['One & two', 'Link', 'End'],
			labels: ['Go'],
			links: ['/x'],
			anchors: ['a']
		});
	});

	it('skips scripts and parts hidden from screen readers', () => {
		const p = readPage(
			page('<script>if (a < b) x()</script><span aria-hidden="true">1<b>2</b></span><p>Seen</p>')
		);
		expect(p.text).toEqual(['Seen']);
	});
});

describe('comparePages', () => {
	const before = readPage(page('<p>A short sentence.</p><a href="/x">Link</a>'));

	it('accepts new elements and spacing around the same words', () => {
		const after = readPage(
			page('<div><p>A <b>short</b>\n sentence.</p></div><a href="/x">Link</a>')
		);
		expect(comparePages(before, after)).toEqual([]);
	});

	it('finds a changed word', () => {
		const after = readPage(page('<p>A long sentence.</p><a href="/x">Link</a>'));
		expect(comparePages(before, after)).toHaveLength(1);
	});

	it('finds a removed link', () => {
		const after = readPage(page('<p>A short sentence.</p>Link'));
		expect(comparePages(before, after)[0]).toContain('links changed');
	});
});

describe('compareHome', () => {
	/** @param {string} units */
	const home = (units) => page(`<h1>Home</h1><section aria-labelledby="units">${units}</section>`);
	const allowed = { text: ['Topic one', 'Coming soon'], links: ['/unit-1/one'] };
	const old = home('<a href="/unit-1">Unit 1: Name</a>');

	it('accepts topic titles in the Units section', () => {
		const now = home('<a href="/unit-1">Unit 1: Name</a><a href="/unit-1/one">Topic one</a>');
		expect(compareHome(old, now, allowed)).toEqual([]);
	});

	it('rejects new words and lost words', () => {
		expect(compareHome(old, home('<a href="/unit-1">Unit 1: Name</a>New'), allowed)).toHaveLength(
			1
		);
		expect(compareHome(old, home('<a href="/unit-1">Topic one</a>'), allowed)).toHaveLength(1);
	});
});

it('knows which files hold content', () => {
	expect(isContentFile('src/routes/unit-1/what-is-ai/+page.svx')).toBe(true);
	expect(isContentFile('src/routes/unit-2/logic/quiz.ts')).toBe(true);
	expect(isContentFile('src/lib/data/glossary.ts')).toBe(true);
	expect(isContentFile('src/routes/styleguide/+page.svx')).toBe(false);
	expect(isContentFile('src/lib/design/tokens.css')).toBe(false);
});

it('reads the words in a component, but not its styles', () => {
	expect(componentText('<p class="a b">Two words</p><style>.a { font: b c; }</style>')).toEqual([
		'Two words'
	]);
});
