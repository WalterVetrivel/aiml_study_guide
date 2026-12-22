/**
 * A small random forest for points with two features and labels 0 and 1. Each tree
 * uses a bootstrap sample, and each split looks at one feature chosen at random.
 */
export interface Example {
	x: number[];
	label: number;
}

type Node = { label: number } | { feature: number; threshold: number; left: Node; right: Node };

const share = (rows: Example[]) => rows.reduce((s, r) => s + r.label, 0) / rows.length;
const gini = (rows: Example[]) => 2 * share(rows) * (1 - share(rows));

function grow(rows: Example[], rand: () => number): Node {
	const leaf = { label: share(rows) >= 0.5 ? 1 : 0 };
	if (gini(rows) === 0) return leaf;
	const d = rows[0].x.length;
	const first = Math.floor(rand() * d);
	// If the chosen feature cannot split the rows, try the next one
	for (let i = 0; i < d; i++) {
		const feature = (first + i) % d;
		const values = [...new Set(rows.map((r) => r.x[feature]))].sort((a, b) => a - b);
		let best: { score: number; threshold: number } | undefined;
		for (let v = 1; v < values.length; v++) {
			const threshold = (values[v - 1] + values[v]) / 2;
			const left = rows.filter((r) => r.x[feature] <= threshold);
			const right = rows.filter((r) => r.x[feature] > threshold);
			const score = (left.length * gini(left) + right.length * gini(right)) / rows.length;
			if (!best || score < best.score) best = { score, threshold };
		}
		if (best) {
			const { threshold } = best;
			return {
				feature,
				threshold,
				left: grow(
					rows.filter((r) => r.x[feature] <= threshold),
					rand
				),
				right: grow(
					rows.filter((r) => r.x[feature] > threshold),
					rand
				)
			};
		}
	}
	return leaf;
}

function predictTree(node: Node, x: number[]): number {
	while ('feature' in node) node = x[node.feature] <= node.threshold ? node.left : node.right;
	return node.label;
}

export interface Forest {
	/** The share of trees that vote for class 1 */
	vote: (x: number[]) => number;
	/** Share of wrong out-of-bag predictions, over the rows that at least one tree left out */
	oobError: number;
	/** Average share of rows that a tree did not see */
	leftOut: number;
}

export function growForest(rows: Example[], trees: number, rand: () => number): Forest {
	const n = rows.length;
	const grown = Array.from({ length: trees }, () => {
		const picks = Array.from({ length: n }, () => Math.floor(rand() * n));
		return {
			tree: grow(
				picks.map((i) => rows[i]),
				rand
			),
			seen: new Set(picks)
		};
	});
	let wrong = 0;
	let tested = 0;
	rows.forEach((r, i) => {
		const votes = grown.filter((t) => !t.seen.has(i)).map((t) => predictTree(t.tree, r.x));
		if (!votes.length) return;
		tested++;
		const ones = votes.filter((v) => v === 1).length;
		if ((ones * 2 >= votes.length ? 1 : 0) !== r.label) wrong++;
	});
	return {
		vote: (x) => grown.filter((t) => predictTree(t.tree, x) === 1).length / trees,
		oobError: tested ? wrong / tested : 0,
		leftOut: grown.reduce((s, t) => s + (1 - t.seen.size / n), 0) / trees
	};
}
