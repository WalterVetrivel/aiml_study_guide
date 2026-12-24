import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { pageSections } from '../src/lib/search/sections.ts';

const ROUTES = new URL('../src/routes', import.meta.url).pathname;
const NAME = 'virtual:outlines';

/**
 * Makes `virtual:outlines`: the main sections of every Markdown page, by route.
 * The links at the top of a topic page come from it, so they are already in the
 * page when it is built, and a page never lists its own headings by hand.
 */
export function outlines(): Plugin {
	return {
		name: 'page-outlines',
		resolveId: (id) => (id === NAME ? `\0${NAME}` : undefined),
		load(id) {
			if (id !== `\0${NAME}`) return;
			const pages: Record<string, unknown> = {};
			for (const file of readdirSync(ROUTES, { recursive: true, encoding: 'utf8' })) {
				if (!file.endsWith('+page.svx')) continue;
				const path = join(ROUTES, file);
				this.addWatchFile(path);
				const source = readFileSync(path, 'utf8');
				pages[`/${dirname(file)}`] = {
					sections: pageSections(source)
						.filter((s) => s.level === 2)
						.map(({ id, text }) => ({ id, text })),
					keyPoints: source.includes('<KeyPoints'),
					twoMarks: source.includes('<TwoMarkQuestions'),
					quiz: source.includes('<Quiz')
				};
			}
			return `export const outlines = ${JSON.stringify(pages)};`;
		}
	};
}
