import { describe, expect, it } from 'vitest';
import { rank } from './rank';
import { headingText, slugify } from './slug';
import type { SearchEntry } from './types';

const e = (kind: SearchEntry['kind'], title: string, context = ''): SearchEntry => ({
	kind,
	title,
	context,
	path: '/'
});

describe('search ranking', () => {
	const entries = [
		e('section', 'Properties of BFS', 'Uninformed search'),
		e('topic', 'Uninformed search', 'Unit 1'),
		e('term', 'Frontier', 'Glossary'),
		e('section', 'A* search', 'Informed search')
	];

	it('needs every word to match', () => {
		expect(rank(entries, 'bfs properties').map((x) => x.title)).toEqual(['Properties of BFS']);
		expect(rank(entries, 'bfs zebra')).toEqual([]);
	});

	it('ranks topics above sections for the same words', () => {
		expect(rank(entries, 'uninformed')[0].title).toBe('Uninformed search');
	});

	it('matches A* with its star', () => {
		expect(rank(entries, 'a*')[0].title).toBe('A* search');
	});
});

describe('heading slugs', () => {
	it('matches the ids mdsvex gives headings', () => {
		expect(slugify('Acting rationally: the rational agent approach')).toBe(
			'acting-rationally-the-rational-agent-approach'
		);
		expect(slugify(headingText('Properties of *A\\**'))).toBe('properties-of-a');
	});
});
