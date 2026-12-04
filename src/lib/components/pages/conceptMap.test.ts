import { describe, expect, it } from 'vitest';
import { layoutConceptMap } from './conceptMap';
import { topicsForUnit } from '#lib/data/nav';

describe('layoutConceptMap', () => {
	it('puts every topic after its prerequisites', () => {
		for (const unit of [1, 2, 3, 4, 5]) {
			const topics = topicsForUnit(unit);
			const { nodes } = layoutConceptMap(topics);
			const col = new Map(nodes.map((n) => [n.topic.id, n.col]));
			for (const t of topics) {
				for (const p of t.after.filter((id) => col.has(id))) {
					expect(col.get(p)!).toBeLessThan(col.get(t.id)!);
				}
			}
		}
	});
});
