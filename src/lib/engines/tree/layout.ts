/**
 * Tidy layout for rooted trees (search trees, game trees, decision trees).
 * Leaves sit one slot apart from left to right; each parent is centred over
 * its children. Depth sets the row. Positions are in slot units.
 */

export interface TreeInput {
	id: string;
	parent: string | null;
}

export interface PlacedNode {
	id: string;
	parent: string | null;
	x: number;
	depth: number;
}

export interface TreeLayout {
	nodes: PlacedNode[];
	/** Number of leaf slots, the width in units */
	width: number;
	/** Number of levels */
	depth: number;
}

export function layoutTree(items: TreeInput[]): TreeLayout {
	const children = new Map<string | null, string[]>();
	for (const it of items) {
		if (!children.has(it.parent)) children.set(it.parent, []);
		children.get(it.parent)!.push(it.id);
	}
	const roots = children.get(null) ?? [];
	const placed = new Map<string, PlacedNode>();
	let nextLeaf = 0;
	let maxDepth = 0;

	const place = (id: string, parent: string | null, depth: number): number => {
		maxDepth = Math.max(maxDepth, depth);
		const kids = children.get(id) ?? [];
		let x: number;
		if (kids.length === 0) {
			x = nextLeaf++;
		} else {
			const xs = kids.map((k) => place(k, id, depth + 1));
			x = (xs[0] + xs[xs.length - 1]) / 2;
		}
		placed.set(id, { id, parent, x, depth });
		return x;
	};
	roots.forEach((r) => place(r, null, 0));
	// Keep input order so callers can rely on it
	const nodes = items.map((it) => placed.get(it.id)).filter((n): n is PlacedNode => !!n);
	return { nodes, width: Math.max(nextLeaf, 1), depth: maxDepth + 1 };
}

/** Builds tree items from child-to-parent edges, as recorded by the search engine */
export function fromEdges(root: string, edges: [string, string][]): TreeInput[] {
	return [{ id: root, parent: null }, ...edges.map(([child, parent]) => ({ id: child, parent }))];
}
