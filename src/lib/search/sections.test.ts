import { describe, expect, it } from 'vitest';
import { pageSections } from './sections';

describe('pageSections', () => {
	it('numbers repeated headings as the page does', () => {
		const page = '## Greedy search\n\n### Algorithm\n\n## A\\* search\n\n### Algorithm\n';
		expect(pageSections(page)).toEqual([
			{ level: 2, text: 'Greedy search', id: 'greedy-search' },
			{ level: 3, text: 'Algorithm', id: 'algorithm' },
			{ level: 2, text: 'A* search', id: 'a-search' },
			{ level: 3, text: 'Algorithm', id: 'algorithm-1' }
		]);
	});

	it('makes the ids mdsvex gives headings', () => {
		const page = '## Properties of *A\\**\n\n## Worked example: MAE, MSE and R²\n';
		expect(pageSections(page).map((s) => s.id)).toEqual([
			'properties-of-a',
			'worked-example-mae-mse-and-r'
		]);
	});

	it('skips code comments and deeper headings, but counts the deeper ones', () => {
		const page = '## Steps\n\n```python\n# Steps\n## Steps\n```\n\n#### Steps\n\n### Steps\n';
		expect(pageSections(page).map((s) => s.id)).toEqual(['steps', 'steps-2']);
	});
});
