import { describe, expect, it } from 'vitest';
import { glossary } from './glossary';
import { find, group, letterOf, toEntries } from './glossaryGroups';
import { glossaryUses } from './glossaryUses.server';

const entries = toEntries(glossaryUses());

describe('the glossary', () => {
	it('names the topic of every term', () => {
		expect(entries).toHaveLength(glossary.length);
		expect(entries.filter((e) => !e.topic).map((e) => e.id)).toEqual([]);
	});

	it('has one group for each letter, in order', () => {
		const letters = group(entries, 'letter', 0).map((g) => g.short);
		expect(letters).toEqual([...new Set(letters)].sort());
		expect(letterOf('ε-greedy strategy')).toBe('E');
	});

	it('puts a term of several units in the group of each', () => {
		const withClustering = group(entries, 'unit', 0).filter((g) =>
			g.entries.some((e) => e.id === 'clustering')
		);
		expect(withClustering.map((g) => g.short)).toEqual(['3', '5']);
	});

	it('shows only the chosen unit', () => {
		const found = find(entries, '', 2);
		expect(found.length).toBeGreaterThan(20);
		expect(found.every((e) => e.units.includes(2))).toBe(true);
		expect(group(found, 'unit', 2)).toHaveLength(1);
	});
});
