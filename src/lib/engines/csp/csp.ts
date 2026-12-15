/**
 * Constraint satisfaction problems, following Russell and Norvig, chapter 6.
 * Variables have finite domains; constraints are binary (between two variables)
 * or unary (on one variable).
 */
import type { Step } from '#lib/viz/core/stepper.svelte';

export type Value = string;
export type Assignment = Record<string, Value>;

export interface CSP {
	variables: string[];
	domains: Record<string, Value[]>;
	/** Neighbours of each variable in the constraint graph */
	neighbours: Record<string, string[]>;
	/** True if X = x and Y = y satisfy the constraint between X and Y */
	allowed(X: string, x: Value, Y: string, y: Value): boolean;
	/** Optional unary constraints */
	unary?: Record<string, (x: Value) => boolean>;
	/** One-line description of the constraint, for captions */
	describe?: string;
}

export interface CspStep extends Step {
	assignment: Assignment;
	domains: Record<string, Value[]>;
	/** Variable being worked on */
	current?: string;
	/** Arc (X, Y) being revised, for AC-3 */
	arc?: [string, string];
	queue?: [string, string][];
	event:
		| 'start'
		| 'assign'
		| 'prune'
		| 'revise'
		| 'backtrack'
		| 'backjump'
		| 'solution'
		| 'failure'
		| 'consistent';
}

const copyDomains = (d: Record<string, Value[]>) =>
	Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.slice()]));

/** Makes a CSP from a list of edges where neighbours must differ (map colouring) */
export function differentNeighbours(
	variables: string[],
	values: Value[],
	edges: [string, string][]
): CSP {
	const neighbours: Record<string, string[]> = Object.fromEntries(variables.map((v) => [v, []]));
	for (const [a, b] of edges) {
		neighbours[a].push(b);
		neighbours[b].push(a);
	}
	return {
		variables,
		domains: Object.fromEntries(variables.map((v) => [v, values.slice()])),
		neighbours,
		allowed: (_X, x, _Y, y) => x !== y,
		describe: 'neighbouring regions must have different colours'
	};
}

/** Map colouring of Australia, figure 6.1 */
export function australia(colours: Value[] = ['red', 'green', 'blue']): CSP {
	return differentNeighbours(['WA', 'NT', 'SA', 'Q', 'NSW', 'V', 'T'], colours, [
		['WA', 'NT'],
		['WA', 'SA'],
		['NT', 'SA'],
		['NT', 'Q'],
		['SA', 'Q'],
		['SA', 'NSW'],
		['SA', 'V'],
		['Q', 'NSW'],
		['NSW', 'V']
	]);
}

export const australiaLayout: Record<string, [number, number]> = {
	WA: [90, 150],
	NT: [210, 80],
	SA: [240, 190],
	Q: [340, 100],
	NSW: [360, 210],
	V: [320, 285],
	T: [345, 360]
};

/**
 * A small timetable: five classes, three time slots. Classes that share a
 * teacher or a student group must be at different times; the AI lecture must
 * come before the OS lab; the ML teacher is busy at 9.
 */
export function timetable(): CSP {
	const variables = ['AI', 'ML', 'DB', 'OS', 'CN'];
	const different: [string, string][] = [
		['AI', 'ML'],
		['AI', 'DB'],
		['ML', 'DB'],
		['ML', 'OS'],
		['DB', 'CN'],
		['OS', 'CN']
	];
	const neighbours: Record<string, string[]> = Object.fromEntries(variables.map((v) => [v, []]));
	for (const [a, b] of [...different, ['AI', 'OS'] as [string, string]]) {
		neighbours[a].push(b);
		neighbours[b].push(a);
	}
	return {
		variables,
		domains: Object.fromEntries(variables.map((v) => [v, ['9', '10', '11']])),
		neighbours,
		allowed: (X, x, Y, y) => {
			if (X === 'AI' && Y === 'OS') return Number(x) < Number(y);
			if (X === 'OS' && Y === 'AI') return Number(y) < Number(x);
			return x !== y;
		},
		unary: { ML: (x) => x !== '9' },
		describe: 'linked classes at different times, AI before OS, ML not at 9'
	};
}

export const timetableLayout: Record<string, [number, number]> = {
	AI: [110, 90],
	ML: [260, 70],
	DB: [180, 220],
	OS: [380, 170],
	CN: [330, 310]
};

/** Three variables with X < Y and Y < Z, the classic arc-consistency example */
export function lessThanChain(): CSP {
	const order = ['X', 'Y', 'Z'];
	return {
		variables: order,
		domains: { X: ['1', '2', '3'], Y: ['1', '2', '3'], Z: ['1', '2', '3'] },
		neighbours: { X: ['Y'], Y: ['X', 'Z'], Z: ['Y'] },
		allowed: (A, a, B, b) =>
			order.indexOf(A) < order.indexOf(B) ? Number(a) < Number(b) : Number(a) > Number(b),
		describe: 'X < Y and Y < Z'
	};
}

export const lessThanLayout: Record<string, [number, number]> = {
	X: [80, 160],
	Y: [230, 160],
	Z: [380, 160]
};

/** n-queens: one queen per column; variable Qi is the row of the queen in column i */
export function queens(n: number): CSP {
	const vars = Array.from({ length: n }, (_, i) => `Q${i + 1}`);
	const rows = Array.from({ length: n }, (_, i) => String(i + 1));
	const col = (v: string) => Number(v.slice(1));
	return {
		variables: vars,
		domains: Object.fromEntries(vars.map((v) => [v, rows.slice()])),
		neighbours: Object.fromEntries(vars.map((v) => [v, vars.filter((w) => w !== v)])),
		allowed: (X, x, Y, y) => {
			const dr = Math.abs(Number(x) - Number(y));
			return x !== y && dr !== Math.abs(col(X) - col(Y));
		},
		describe: 'no two queens share a row or a diagonal'
	};
}

export function isConsistent(csp: CSP, X: string, x: Value, a: Assignment): boolean {
	if (csp.unary?.[X] && !csp.unary[X](x)) return false;
	return csp.neighbours[X].every((Y) => a[Y] === undefined || csp.allowed(X, x, Y, a[Y]));
}

export function isSolution(csp: CSP, a: Assignment): boolean {
	return csp.variables.every((v) => a[v] !== undefined && isConsistent(csp, v, a[v], a));
}

/** Node consistency: remove values that break a unary constraint */
export function nodeConsistency(csp: CSP): Record<string, Value[]> {
	return Object.fromEntries(
		csp.variables.map((v) => [v, csp.domains[v].filter((x) => !csp.unary?.[v] || csp.unary[v](x))])
	);
}

/** Removes values of X that have no support in Y. Returns true if the domain of X changed. */
function revise(csp: CSP, d: Record<string, Value[]>, X: string, Y: string): Value[] {
	const removed: Value[] = [];
	d[X] = d[X].filter((x) => {
		const ok = d[Y].some((y) => csp.allowed(X, x, Y, y));
		if (!ok) removed.push(x);
		return ok;
	});
	return removed;
}

export interface Ac3Result {
	consistent: boolean;
	domains: Record<string, Value[]>;
	steps: CspStep[];
	revisions: number;
}

/** AC-3: make every arc consistent, or find a domain that becomes empty */
export function ac3(
	csp: CSP,
	start?: Record<string, Value[]>,
	arcs?: [string, string][]
): Ac3Result {
	const d = copyDomains(start ?? nodeConsistency(csp));
	const queue: [string, string][] =
		arcs ?? csp.variables.flatMap((X) => csp.neighbours[X].map((Y): [string, string] => [X, Y]));
	const steps: CspStep[] = [];
	let revisions = 0;
	const snap = (caption: string, event: CspStep['event'], arc?: [string, string]) =>
		steps.push({
			caption,
			event,
			assignment: {},
			domains: copyDomains(d),
			arc,
			queue: queue.slice(),
			current: arc?.[0]
		});
	snap(`Start AC-3 with all ${queue.length} arcs in the queue.`, 'start');
	while (queue.length) {
		const [X, Y] = queue.shift()!;
		revisions++;
		const removed = revise(csp, d, X, Y);
		if (!removed.length) {
			snap(
				`Arc (${X}, ${Y}): every value of ${X} has a supporting value in ${Y}. Nothing removed.`,
				'revise',
				[X, Y]
			);
			continue;
		}
		if (!d[X].length) {
			snap(
				`Arc (${X}, ${Y}): remove ${removed.join(', ')} from ${X}. The domain of ${X} is now empty, so the CSP has no solution.`,
				'failure',
				[X, Y]
			);
			return { consistent: false, domains: d, steps, revisions };
		}
		const added: string[] = [];
		for (const Z of csp.neighbours[X]) {
			if (Z === Y) continue;
			if (!queue.some(([a, b]) => a === Z && b === X)) {
				queue.push([Z, X]);
				added.push(`(${Z}, ${X})`);
			}
		}
		snap(
			`Arc (${X}, ${Y}): remove ${removed.join(', ')} from ${X}, because no value of ${Y} supports ${removed.length > 1 ? 'them' : 'it'}. ${added.length ? `Add ${added.join(', ')} back to the queue.` : ''}`,
			'prune',
			[X, Y]
		);
	}
	snap('The queue is empty: every arc is consistent.', 'consistent');
	return { consistent: true, domains: d, steps, revisions };
}

/**
 * Path consistency (PC-2 style) on the full set of pairs: tightens each pair
 * relation R(Xi, Xj) using every third variable Xm. Returns false if some
 * relation becomes empty.
 */
export function pathConsistency(csp: CSP): { consistent: boolean; removedPairs: number } {
	const vars = csp.variables;
	const key = (a: string, b: string) => `${a}|${b}`;
	const rel = new Map<string, Set<string>>();
	const constrained = (a: string, b: string) => csp.neighbours[a].includes(b);
	for (const a of vars)
		for (const b of vars) {
			if (a === b) continue;
			const s = new Set<string>();
			for (const x of csp.domains[a])
				for (const y of csp.domains[b])
					if (!constrained(a, b) || csp.allowed(a, x, b, y)) s.add(`${x}|${y}`);
			rel.set(key(a, b), s);
		}
	let removedPairs = 0;
	let changed = true;
	while (changed) {
		changed = false;
		for (const i of vars)
			for (const j of vars) {
				if (i === j) continue;
				const rij = rel.get(key(i, j))!;
				for (const m of vars) {
					if (m === i || m === j) continue;
					const rim = rel.get(key(i, m))!;
					const rmj = rel.get(key(m, j))!;
					for (const pair of [...rij]) {
						const [x, y] = pair.split('|');
						const supported = csp.domains[m].some(
							(z) => rim.has(`${x}|${z}`) && rmj.has(`${z}|${y}`)
						);
						if (!supported) {
							rij.delete(pair);
							rel.get(key(j, i))!.delete(`${y}|${x}`);
							removedPairs++;
							changed = true;
						}
					}
					if (rij.size === 0) return { consistent: false, removedPairs };
				}
			}
	}
	return { consistent: true, removedPairs };
}

export interface BacktrackOptions {
	variableOrder?: 'static' | 'mrv' | 'mrv-degree';
	valueOrder?: 'static' | 'lcv';
	inference?: 'none' | 'forward-checking' | 'mac';
	/** Conflict-directed backjumping instead of chronological backtracking (no inference) */
	backjumping?: boolean;
	maxSteps?: number;
}

export interface BacktrackResult {
	solution: Assignment | null;
	steps: CspStep[];
	/** Number of times a value was tried */
	assignments: number;
	backtracks: number;
}

export function backtrackingSearch(csp: CSP, o: BacktrackOptions = {}): BacktrackResult {
	const opts = {
		variableOrder: 'static',
		valueOrder: 'static',
		inference: 'none',
		backjumping: false,
		maxSteps: 600,
		...o
	};
	const steps: CspStep[] = [];
	let assignments = 0;
	let backtracks = 0;
	const snap = (
		caption: string,
		event: CspStep['event'],
		a: Assignment,
		d: Record<string, Value[]>,
		current?: string
	) => {
		if (steps.length < opts.maxSteps || event === 'solution' || event === 'failure')
			steps.push({ caption, event, assignment: { ...a }, domains: copyDomains(d), current });
	};

	const selectVariable = (a: Assignment, d: Record<string, Value[]>): string => {
		const un = csp.variables.filter((v) => a[v] === undefined);
		if (opts.variableOrder === 'static') return un[0];
		const remaining = (v: string) => d[v].filter((x) => isConsistent(csp, v, x, a)).length;
		const degree = (v: string) => csp.neighbours[v].filter((w) => a[w] === undefined).length;
		return un
			.slice()
			.sort(
				(p, q) =>
					remaining(p) - remaining(q) ||
					(opts.variableOrder === 'mrv-degree' ? degree(q) - degree(p) : 0)
			)[0];
	};

	const orderValues = (X: string, a: Assignment, d: Record<string, Value[]>): Value[] => {
		if (opts.valueOrder === 'static') return d[X].slice();
		// Least-constraining value: rule out the fewest choices for neighbours
		const ruledOut = (x: Value) =>
			csp.neighbours[X].filter((Y) => a[Y] === undefined).reduce(
				(n, Y) => n + d[Y].filter((y) => !csp.allowed(X, x, Y, y)).length,
				0
			);
		return d[X].slice().sort((p, q) => ruledOut(p) - ruledOut(q));
	};

	const infer = (
		X: string,
		a: Assignment,
		d: Record<string, Value[]>
	): { ok: boolean; note: string } => {
		if (opts.inference === 'forward-checking') {
			const notes: string[] = [];
			for (const Y of csp.neighbours[X]) {
				if (a[Y] !== undefined) continue;
				const before = d[Y].length;
				d[Y] = d[Y].filter((y) => csp.allowed(X, a[X], Y, y));
				if (d[Y].length < before) notes.push(Y);
				if (!d[Y].length)
					return { ok: false, note: `Forward checking empties the domain of ${Y}.` };
			}
			return { ok: true, note: notes.length ? `Forward checking trims ${notes.join(', ')}.` : '' };
		}
		if (opts.inference === 'mac') {
			const arcs = csp.neighbours[X].filter((Y) => a[Y] === undefined).map(
				(Y): [string, string] => [Y, X]
			);
			const r = ac3(csp, d, arcs);
			for (const v of csp.variables) d[v] = r.domains[v];
			return r.consistent
				? { ok: true, note: 'MAC keeps the remaining arcs consistent.' }
				: { ok: false, note: 'MAC finds an empty domain.' };
		}
		return { ok: true, note: '' };
	};

	const start = nodeConsistency(csp);
	snap(
		`Start with an empty assignment. Constraint: ${csp.describe ?? 'see the graph'}.`,
		'start',
		{},
		start
	);

	// Chronological backtracking with optional inference
	const bt = (a: Assignment, d: Record<string, Value[]>): Assignment | null => {
		if (csp.variables.every((v) => a[v] !== undefined)) return a;
		const X = selectVariable(a, d);
		for (const x of orderValues(X, a, d)) {
			if (!isConsistent(csp, X, x, a)) continue;
			assignments++;
			const a2 = { ...a, [X]: x };
			const d2 = copyDomains(d);
			d2[X] = [x];
			const inf = infer(X, a2, d2);
			snap(`Assign ${X} = ${x}. ${inf.note}`, 'assign', a2, d2, X);
			if (inf.ok) {
				const r = bt(a2, d2);
				if (r) return r;
			}
			backtracks++;
			snap(
				`${inf.ok ? `No consistent way to continue below ${X} = ${x}.` : inf.note} Undo ${X} = ${x} and try the next value.`,
				'backtrack',
				a,
				d,
				X
			);
		}
		snap(`No value of ${X} works. Backtrack to the previous variable.`, 'backtrack', a, d, X);
		return null;
	};

	// Conflict-directed backjumping (no inference)
	const order: string[] = [];
	const cbj = (a: Assignment): { result: Assignment | null; conflict: Set<string> } => {
		if (csp.variables.every((v) => a[v] !== undefined)) return { result: a, conflict: new Set() };
		const X = selectVariable(a, start);
		order.push(X);
		const conf = new Set<string>();
		for (const x of orderValues(X, a, start)) {
			// Earliest assigned variable that conflicts with X = x
			const culprit = order.find(
				(Y) =>
					Y !== X &&
					a[Y] !== undefined &&
					csp.neighbours[X].includes(Y) &&
					!csp.allowed(X, x, Y, a[Y])
			);
			if (culprit) {
				conf.add(culprit);
				continue;
			}
			assignments++;
			const a2 = { ...a, [X]: x };
			snap(`Assign ${X} = ${x}.`, 'assign', a2, start, X);
			const r = cbj(a2);
			if (r.result) return r;
			if (!r.conflict.has(X)) {
				order.pop();
				backtracks++;
				snap(
					`${X} is not in the conflict set {${[...r.conflict].join(', ')}}, so changing ${X} cannot help. Jump back past ${X}.`,
					'backjump',
					a,
					start,
					X
				);
				return r;
			}
			r.conflict.delete(X);
			r.conflict.forEach((c) => conf.add(c));
		}
		order.pop();
		backtracks++;
		snap(
			`No value of ${X} works. Its conflict set is {${[...conf].join(', ')}}; jump back to the most recent of these.`,
			'backjump',
			a,
			start,
			X
		);
		return { result: null, conflict: conf };
	};

	const solution = opts.backjumping ? cbj({}).result : bt({}, start);
	if (solution)
		snap(
			`Every variable is assigned and every constraint holds: a solution.`,
			'solution',
			solution,
			Object.fromEntries(csp.variables.map((v) => [v, [solution[v]]]))
		);
	else snap('Every value has been tried: the CSP has no solution.', 'failure', {}, start);
	return { solution, steps, assignments, backtracks };
}

/** Min-conflicts local search (for comparison with backtracking) */
export function minConflicts(csp: CSP, maxSteps = 1000, seed = 1): Assignment | null {
	let s = seed;
	const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
	const a: Assignment = Object.fromEntries(
		csp.variables.map((v) => [v, csp.domains[v][Math.floor(rand() * csp.domains[v].length)]])
	);
	const conflicts = (X: string, x: Value) =>
		csp.neighbours[X].filter((Y) => !csp.allowed(X, x, Y, a[Y])).length;
	for (let i = 0; i < maxSteps; i++) {
		const bad = csp.variables.filter((v) => conflicts(v, a[v]) > 0);
		if (!bad.length) return a;
		const X = bad[Math.floor(rand() * bad.length)];
		const scores = csp.domains[X].map((x) => conflicts(X, x));
		const best = Math.min(...scores);
		const options = csp.domains[X].filter((_, i2) => scores[i2] === best);
		a[X] = options[Math.floor(rand() * options.length)];
	}
	return null;
}
