/**
 * Decision trees: ID3 (information gain), C4.5 (gain ratio) and CART (Gini, binary splits).
 * Works on categorical rows such as the play-tennis table.
 */
export type Row = Record<string, string>;

export type TreeNode =
	| { kind: 'leaf'; label: string; count: number; dist: Record<string, number> }
	| {
			kind: 'split';
			attribute: string;
			/** For CART: the value tested with "=". Missing for multiway splits. */
			value?: string;
			score: number;
			count: number;
			dist: Record<string, number>;
			branches: { value: string; child: TreeNode }[];
	  };

export type Criterion = 'id3' | 'c45' | 'cart';

const log2 = (x: number) => Math.log(x) / Math.LN2;

export function counts(rows: Row[], target: string): Record<string, number> {
	const c: Record<string, number> = {};
	for (const r of rows) c[r[target]] = (c[r[target]] ?? 0) + 1;
	return c;
}

export function entropy(rows: Row[], target: string): number {
	const n = rows.length;
	if (!n) return 0;
	return -Object.values(counts(rows, target)).reduce((s, k) => s + (k / n) * log2(k / n), 0);
}

export function gini(rows: Row[], target: string): number {
	const n = rows.length;
	if (!n) return 0;
	return 1 - Object.values(counts(rows, target)).reduce((s, k) => s + (k / n) ** 2, 0);
}

export const valuesOf = (rows: Row[], a: string) => [...new Set(rows.map((r) => r[a]))].sort();

function partition(rows: Row[], a: string): Map<string, Row[]> {
	const m = new Map<string, Row[]>();
	for (const v of valuesOf(rows, a)) m.set(v, []);
	for (const r of rows) m.get(r[a])!.push(r);
	return m;
}

export function informationGain(rows: Row[], a: string, target: string): number {
	const n = rows.length;
	let rem = 0;
	for (const part of partition(rows, a).values()) rem += (part.length / n) * entropy(part, target);
	return entropy(rows, target) - rem;
}

export function splitInfo(rows: Row[], a: string): number {
	const n = rows.length;
	return -[...partition(rows, a).values()].reduce(
		(s, p) => s + (p.length / n) * log2(p.length / n),
		0
	);
}

export function gainRatio(rows: Row[], a: string, target: string): number {
	const si = splitInfo(rows, a);
	return si === 0 ? 0 : informationGain(rows, a, target) / si;
}

/** Gini reduction for a binary split a = v versus a ≠ v. */
export function giniGain(rows: Row[], a: string, v: string, target: string): number {
	const yes = rows.filter((r) => r[a] === v);
	const no = rows.filter((r) => r[a] !== v);
	const n = rows.length;
	return (
		gini(rows, target) - (yes.length / n) * gini(yes, target) - (no.length / n) * gini(no, target)
	);
}

export interface AttributeScore {
	attribute: string;
	value?: string;
	score: number;
}

/** Scores for every candidate split at a node, best first. */
export function scoreAttributes(
	rows: Row[],
	attributes: string[],
	target: string,
	criterion: Criterion
): AttributeScore[] {
	const out: AttributeScore[] = [];
	for (const a of attributes) {
		if (criterion === 'cart') {
			const vs = valuesOf(rows, a);
			if (vs.length < 2) continue;
			for (const v of vs) out.push({ attribute: a, value: v, score: giniGain(rows, a, v, target) });
		} else {
			out.push({
				attribute: a,
				score: criterion === 'id3' ? informationGain(rows, a, target) : gainRatio(rows, a, target)
			});
		}
	}
	return out.sort((x, y) => y.score - x.score || x.attribute.localeCompare(y.attribute));
}

const majority = (c: Record<string, number>) =>
	Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];

export interface TreeOptions {
	criterion: Criterion;
	maxDepth?: number;
	minSamples?: number;
}

export function buildTree(
	rows: Row[],
	attributes: string[],
	target: string,
	o: TreeOptions,
	depth = 0
): TreeNode {
	const dist = counts(rows, target);
	const leaf = (): TreeNode => ({ kind: 'leaf', label: majority(dist), count: rows.length, dist });
	if (Object.keys(dist).length === 1 || !attributes.length) return leaf();
	if (o.maxDepth !== undefined && depth >= o.maxDepth) return leaf();
	if (rows.length < (o.minSamples ?? 1)) return leaf();
	const best = scoreAttributes(rows, attributes, target, o.criterion)[0];
	if (!best || best.score <= 1e-12) return leaf();
	if (o.criterion === 'cart') {
		const yes = rows.filter((r) => r[best.attribute] === best.value);
		const no = rows.filter((r) => r[best.attribute] !== best.value);
		return {
			kind: 'split',
			attribute: best.attribute,
			value: best.value,
			score: best.score,
			count: rows.length,
			dist,
			branches: [
				{ value: `= ${best.value}`, child: buildTree(yes, attributes, target, o, depth + 1) },
				{ value: `≠ ${best.value}`, child: buildTree(no, attributes, target, o, depth + 1) }
			]
		};
	}
	const rest = attributes.filter((a) => a !== best.attribute);
	return {
		kind: 'split',
		attribute: best.attribute,
		score: best.score,
		count: rows.length,
		dist,
		branches: [...partition(rows, best.attribute)].map(([value, part]) => ({
			value,
			child: buildTree(part, rest, target, o, depth + 1)
		}))
	};
}

export function classify(node: TreeNode, row: Row): string {
	while (node.kind === 'split') {
		const n = node;
		if (n.value !== undefined)
			node = row[n.attribute] === n.value ? n.branches[0].child : n.branches[1].child;
		else {
			const b = n.branches.find((x) => x.value === row[n.attribute]);
			if (!b) return majority(n.dist);
			node = b.child;
		}
	}
	return node.label;
}

export function treeDepth(node: TreeNode): number {
	return node.kind === 'leaf' ? 0 : 1 + Math.max(...node.branches.map((b) => treeDepth(b.child)));
}

/** The classic 14-day play-tennis table (Quinlan). */
export const playTennis: Row[] = [
	['Sunny', 'Hot', 'High', 'Weak', 'No'],
	['Sunny', 'Hot', 'High', 'Strong', 'No'],
	['Overcast', 'Hot', 'High', 'Weak', 'Yes'],
	['Rain', 'Mild', 'High', 'Weak', 'Yes'],
	['Rain', 'Cool', 'Normal', 'Weak', 'Yes'],
	['Rain', 'Cool', 'Normal', 'Strong', 'No'],
	['Overcast', 'Cool', 'Normal', 'Strong', 'Yes'],
	['Sunny', 'Mild', 'High', 'Weak', 'No'],
	['Sunny', 'Cool', 'Normal', 'Weak', 'Yes'],
	['Rain', 'Mild', 'Normal', 'Weak', 'Yes'],
	['Sunny', 'Mild', 'Normal', 'Strong', 'Yes'],
	['Overcast', 'Mild', 'High', 'Strong', 'Yes'],
	['Overcast', 'Hot', 'Normal', 'Weak', 'Yes'],
	['Rain', 'Mild', 'High', 'Strong', 'No']
].map(([Outlook, Temperature, Humidity, Wind, Play]) => ({
	Outlook,
	Temperature,
	Humidity,
	Wind,
	Play
}));

export const playTennisAttributes = ['Outlook', 'Temperature', 'Humidity', 'Wind'];
