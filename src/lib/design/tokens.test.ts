import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

type Tokens = Record<string, string>;

function block(selector: string): Tokens {
	const start = css.indexOf(`\n${selector} {`);
	if (start < 0) throw new Error(`No ${selector} in tokens.css`);
	const body = css.slice(start, css.indexOf('\n}', start));
	return Object.fromEntries(
		[...body.matchAll(/^\t(--[\w-]+): ([^;]+);/gm)].map((m) => [m[1], m[2]])
	);
}

const light = block(':root');
const dark = block(":root[data-theme='dark']");
const meadow = block(":root[data-palette='meadow']");
const meadowDark = block(":root[data-palette='meadow'][data-theme='dark']");
const sky = block(":root[data-palette='sky']");
const night = block(":root[data-palette='sky'][data-theme='dark']");

/** The colours in the order the browser applies them */
const looks: Record<string, Tokens> = {
	'Autumn, light': light,
	'Autumn, dark': { ...light, ...dark },
	'Summer, light': { ...light, ...meadow },
	'Summer, dark': { ...light, ...dark, ...meadow, ...meadowDark },
	'Winter, light': { ...light, ...sky },
	'Winter, dark': { ...light, ...dark, ...sky, ...night }
};

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(rgb: number[]): number {
	const [r, g, b] = rgb.map((v) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number[], b: number[]): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

describe.each(Object.entries(looks))('%s', (_, t) => {
	const ratio = (a: string, b: string) => contrast(channels(t[a]), channels(t[b]));
	const papers = ['--paper', '--surface', '--surface-muted'];

	it.each(['--ink', '--ink-muted', '--first-ink', '--second-ink', '--correct', '--incorrect'])(
		'%s is readable on every page colour',
		(ink) => {
			for (const paper of papers) expect(ratio(ink, paper)).toBeGreaterThanOrEqual(4.5);
		}
	);

	it('text is readable on pale and strong blocks', () => {
		for (const tint of [
			'--first-tint',
			'--second-tint',
			'--note',
			'--correct-tint',
			'--incorrect-tint',
			'--map-red-tint',
			'--map-green-tint',
			'--map-blue-tint'
		])
			expect(ratio('--ink', tint), tint).toBeGreaterThanOrEqual(4.5);
		for (const strong of ['--first-strong', '--second-strong', '--correct-strong'])
			expect(ratio('--on-strong', strong), strong).toBeGreaterThanOrEqual(4.5);
		expect(ratio('--tip-ink', '--tip')).toBeGreaterThanOrEqual(4.5);
		expect(ratio('--tip-link', '--tip')).toBeGreaterThanOrEqual(4.5);
	});

	it('cards stand out from the page, because they have no border', () => {
		expect(ratio('--surface', '--paper')).toBeGreaterThanOrEqual(1.14);
	});

	it('text is readable on code windows', () => {
		for (const ink of [
			'--terminal-ink',
			'--terminal-muted',
			'--code-keyword',
			'--code-function',
			'--code-string',
			'--code-number'
		])
			expect(ratio(ink, '--terminal'), ink).toBeGreaterThanOrEqual(4.5);
	});

	it('text is readable on the background hills', () => {
		const paper = channels(t['--paper']);
		// The shares in Landscape.svelte
		const most = parseFloat(t['--hill-share']) / 100;
		for (const [hill, share] of [
			['--hill-1', most],
			['--hill-2', most],
			['--hill-3', most],
			['--hill-4', most * 0.8]
		] as const) {
			const mixed = channels(t[hill]).map((c, i) => c * share + paper[i] * (1 - share));
			for (const ink of ['--ink', '--ink-muted', '--first-ink', '--second-ink'])
				expect(contrast(channels(t[ink]), mixed), `${ink} on ${hill}`).toBeGreaterThanOrEqual(4.5);
		}
	});

	it('lines in diagrams and chart colours stand out from the page', () => {
		for (const paper of papers) expect(ratio('--edge', paper)).toBeGreaterThanOrEqual(3);
		for (let i = 1; i <= 5; i++)
			expect(ratio(`--series-${i}`, '--surface'), `series ${i}`).toBeGreaterThanOrEqual(3);
		expect(ratio('--ink', '--seq-high')).toBeGreaterThanOrEqual(4.5);
	});
});

describe('the small pictures of the themes', () => {
	it.each([
		['.mini-sunset', 'Autumn, light', '--day-star'],
		['.mini-meadow', 'Summer, light', '--day-star'],
		['.mini-sky', 'Winter, light', '--day-star'],
		[":root[data-theme='dark'] .mini-sunset", 'Autumn, dark', '--night-star'],
		[":root[data-theme='dark'] .mini-meadow", 'Summer, dark', '--night-star'],
		[":root[data-theme='dark'] .mini-sky", 'Winter, dark', '--night-star']
	])('%s has the colours of %s', (selector, look, star) => {
		const mini = block(selector);
		expect(mini['--mini-sky']).toBe(looks[look]['--sky']);
		expect(mini['--mini-star']).toBe(looks[look][star]);
		for (const i of [1, 2, 3, 4]) expect(mini[`--mini-hill-${i}`]).toBe(looks[look][`--hill-${i}`]);
	});
});

it.each([
	['sunset', light],
	['meadow', meadow],
	['sky', sky]
])('the tab icon of %s has the main colour of its theme', (name, tokens) => {
	const icon = readFileSync(`static/favicon-${name}.svg`, 'utf8');
	expect(icon).toContain(`fill="${tokens['--first-strong']}"`);
});
