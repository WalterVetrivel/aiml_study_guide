import type { Topic } from '#lib/data/nav';

export interface MapNode {
	topic: Topic;
	col: number;
	row: number;
}

/**
 * Lays topics out in columns by how many prerequisites come before them
 * (longest path), so arrows always point left to right.
 */
export function layoutConceptMap(topics: Topic[]): {
	nodes: MapNode[];
	cols: number;
	rows: number;
} {
	const ids = new Set(topics.map((t) => t.id));
	const depth = new Map<string, number>();
	const visit = (t: Topic): number => {
		const known = depth.get(t.id);
		if (known !== undefined) return known;
		const parents = t.after.filter((id) => ids.has(id));
		const d = parents.length
			? 1 + Math.max(...parents.map((id) => visit(topics.find((x) => x.id === id)!)))
			: 0;
		depth.set(t.id, d);
		return d;
	};
	topics.forEach(visit);

	const perCol = new Map<number, number>();
	const nodes = topics.map((topic) => {
		const col = depth.get(topic.id) ?? 0;
		const row = perCol.get(col) ?? 0;
		perCol.set(col, row + 1);
		return { topic, col, row };
	});
	const cols = Math.max(...nodes.map((n) => n.col)) + 1;
	const rows = Math.max(...perCol.values());
	return { nodes, cols, rows };
}
