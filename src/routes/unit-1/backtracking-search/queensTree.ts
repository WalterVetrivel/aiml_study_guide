/**
 * Builds the n-queens tree of partial assignments, one step at a time, for
 * plain backtracking or backtracking with forward checking. Qi is the row of
 * the queen in column i. Values are tried in order 1 to n.
 */
/** Same shape as TreeNode, kept here so this file has no Svelte import */
export interface TreeNode {
	id: string;
	parent: string | null;
	label: string;
	note?: string;
	state?: string;
	shape?: 'box';
}

export interface QueensStep {
	caption: string;
	/** Row of the queen in each column, or undefined */
	assignment: (number | undefined)[];
	/** Current domain of each column (forward checking prunes these) */
	domains: number[][];
	/** A value that was just tried and rejected: [column, row] */
	tried?: [number, number];
	nodes: TreeNode[];
}

export interface QueensRun {
	steps: QueensStep[];
	solution: number[];
	/** Values tried, including those rejected straight away */
	tried: number;
	/** Nodes in the tree, not counting the root */
	nodes: number;
}

const attacks = (c1: number, r1: number, c2: number, r2: number) =>
	r1 === r2 || Math.abs(r1 - r2) === Math.abs(c1 - c2);

export function queensTree(n: number, mode: 'bt' | 'fc'): QueensRun {
	const steps: QueensStep[] = [];
	const assignment: (number | undefined)[] = Array.from({ length: n }, () => undefined);
	let domains: number[][] = Array.from({ length: n }, () =>
		Array.from({ length: n }, (_, i) => i + 1)
	);
	const nodes: TreeNode[] = [{ id: 'root', parent: null, label: '{ }', shape: 'box' }];
	let tried = 0;

	const snap = (caption: string, extra: Partial<QueensStep> = {}) => {
		steps.push({
			caption,
			assignment: [...assignment],
			domains: domains.map((d) => [...d]),
			nodes: nodes.map((x) => ({ ...x })),
			...extra
		});
	};
	const setState = (id: string, state: string, note?: string) => {
		const node = nodes.find((x) => x.id === id);
		if (node) {
			node.state = state;
			if (note) node.note = note;
		}
	};
	const settle = () => {
		for (const x of nodes) if (x.state === 'current') x.state = 'explored';
	};

	snap(
		mode === 'fc'
			? 'Start with the empty assignment. Every domain is 1 to 4.'
			: 'Start with the empty assignment at the root.'
	);

	function solve(col: number, parent: string): boolean {
		if (col === n) return true;
		const values = mode === 'fc' ? [...domains[col]] : domains[col];
		for (const row of values) {
			tried++;
			const name = `Q${col + 1} = ${row}`;
			if (mode === 'bt') {
				const clash = assignment.findIndex((r, c) => r !== undefined && attacks(c, r, col, row));
				if (clash >= 0) {
					settle();
					snap(`Try ${name}: it is attacked by Q${clash + 1}, so reject it.`, {
						tried: [col, row]
					});
					continue;
				}
			}
			const id = `${parent}-${row}`;
			settle();
			nodes.push({ id, parent, label: name.replace(/ /g, ''), shape: 'box', state: 'current' });
			assignment[col] = row;
			const saved = domains;
			if (mode === 'fc') {
				domains = domains.map((d, c) =>
					c === col ? [row] : c > col ? d.filter((r) => !attacks(col, row, c, r)) : d
				);
				const wiped = domains.findIndex((d, c) => c > col && d.length === 0);
				if (wiped >= 0) {
					setState(id, 'pruned', `Q${wiped + 1} empty`);
					snap(
						`Assign ${name}. Forward checking wipes out the domain of Q${wiped + 1}, so undo it and try the next value.`
					);
					assignment[col] = undefined;
					domains = saved;
					continue;
				}
				const left = domains
					.map((d, c) => (c > col ? `Q${c + 1} {${d.join(', ')}}` : ''))
					.filter(Boolean)
					.join(', ');
				snap(
					col === n - 1
						? `Assign ${name}. Every variable has a value.`
						: `Assign ${name}. Forward checking leaves ${left}.`
				);
			} else {
				snap(
					col === n - 1
						? `Assign ${name}. Every variable has a value.`
						: `Assign ${name}. It is consistent with the queens already placed.`
				);
			}
			if (solve(col + 1, id)) return true;
			settle();
			setState(id, 'pruned', 'dead end');
			assignment[col] = undefined;
			domains = saved;
			snap(
				`No value of Q${col + 2} works under ${name}. Backtrack and try the next value for Q${col + 1}.`
			);
		}
		return false;
	}

	solve(0, 'root');
	const solution = assignment.map((r) => r ?? 0);
	// Mark the solution path
	let id = nodes.at(-1)?.id;
	settle();
	while (id && id !== 'root') {
		setState(id, 'path');
		id = nodes.find((x) => x.id === id)?.parent ?? undefined;
	}
	setState('root', 'path');
	snap(`Solution: ${solution.map((r, i) => `Q${i + 1} = ${r}`).join(', ')}.`);
	return { steps, solution, tried, nodes: nodes.length - 1 };
}
