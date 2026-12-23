/**
 * Bayesian networks with Boolean variables, following Russell and Norvig,
 * chapter 13 (4th edition) / 14 (3rd edition). Each node stores P(X = true)
 * for every combination of its parents' values.
 */

export interface BayesNode {
	name: string;
	parents: string[];
	/**
	 * P(X = true | parents), keyed by the parents' values as a string of T and F
	 * in the order of `parents` (the empty string for a root node).
	 */
	cpt: Record<string, number>;
	/** Position for drawing */
	x?: number;
	y?: number;
	/** Long name for captions */
	label?: string;
}

export interface BayesNet {
	nodes: BayesNode[];
}

export type Evidence = Record<string, boolean>;

const tf = (b: boolean) => (b ? 'T' : 'F');

export function nodeOf(net: BayesNet, name: string): BayesNode {
	const n = net.nodes.find((x) => x.name === name);
	if (!n) throw new Error(`No node ${name}`);
	return n;
}

/** P(X = value | parents as in the assignment) */
export function prob(node: BayesNode, value: boolean, a: Evidence): number {
	const key = node.parents.map((p) => tf(a[p])).join('');
	const pt = node.cpt[key];
	return value ? pt : 1 - pt;
}

/** Variables in an order where parents come before children */
export function topoOrder(net: BayesNet): string[] {
	const out: string[] = [];
	const visit = (n: string) => {
		if (out.includes(n)) return;
		nodeOf(net, n).parents.forEach(visit);
		out.push(n);
	};
	net.nodes.forEach((n) => visit(n.name));
	return out;
}

/** Probability of a full assignment: the product of the local conditional probabilities */
export function jointProbability(net: BayesNet, a: Evidence): number {
	return net.nodes.reduce((p, n) => p * prob(n, a[n.name], a), 1);
}

/** Every full assignment with its probability */
export function fullJoint(net: BayesNet): { assignment: Evidence; p: number }[] {
	const vars = topoOrder(net);
	const rows: { assignment: Evidence; p: number }[] = [];
	for (let i = 0; i < 2 ** vars.length; i++) {
		const a: Evidence = {};
		vars.forEach((v, k) => (a[v] = ((i >> (vars.length - 1 - k)) & 1) === 0));
		rows.push({ assignment: a, p: jointProbability(net, a) });
	}
	return rows;
}

export const normalize = (xs: [number, number]): [number, number] => {
	const s = xs[0] + xs[1];
	return [xs[0] / s, xs[1] / s];
};

/** ENUMERATION-ASK: returns [P(X = true | e), P(X = false | e)] */
export function enumerationAsk(
	net: BayesNet,
	X: string,
	e: Evidence
): { dist: [number, number]; terms: number } {
	const vars = topoOrder(net);
	let terms = 0;
	const all = (vs: string[], a: Evidence): number => {
		if (!vs.length) return 1;
		const [Y, ...rest] = vs;
		const node = nodeOf(net, Y);
		if (Y in a) {
			terms++;
			return prob(node, a[Y], a) * all(rest, a);
		}
		terms += 2;
		return (
			prob(node, true, a) * all(rest, { ...a, [Y]: true }) +
			prob(node, false, a) * all(rest, { ...a, [Y]: false })
		);
	};
	const dist = normalize([all(vars, { ...e, [X]: true }), all(vars, { ...e, [X]: false })]);
	return { dist, terms };
}

// ---------- Variable elimination ----------

export interface Factor {
	vars: string[];
	/** Values keyed by the vars' values as T/F string */
	table: Map<string, number>;
	name: string;
}

function factorFor(node: BayesNode, e: Evidence): Factor {
	const scope = [...node.parents, node.name].filter((v) => !(v in e));
	const table = new Map<string, number>();
	for (let i = 0; i < 2 ** scope.length; i++) {
		const a: Evidence = { ...e };
		scope.forEach((v, k) => (a[v] = ((i >> (scope.length - 1 - k)) & 1) === 0));
		table.set(scope.map((v) => tf(a[v])).join(''), prob(node, a[node.name], a));
	}
	return { vars: scope, table, name: `f${node.name}(${scope.join(',')})` };
}

function multiply(fs: Factor[]): Factor {
	const vars = [...new Set(fs.flatMap((f) => f.vars))];
	const table = new Map<string, number>();
	for (let i = 0; i < 2 ** vars.length; i++) {
		const a: Record<string, boolean> = {};
		vars.forEach((v, k) => (a[v] = ((i >> (vars.length - 1 - k)) & 1) === 0));
		let p = 1;
		for (const f of fs) p *= f.table.get(f.vars.map((v) => tf(a[v])).join(''))!;
		table.set(vars.map((v) => tf(a[v])).join(''), p);
	}
	return { vars, table, name: '' };
}

function sumOut(v: string, f: Factor): Factor {
	const vars = f.vars.filter((x) => x !== v);
	const idx = f.vars.indexOf(v);
	const table = new Map<string, number>();
	for (const [k, p] of f.table) {
		const key = k.slice(0, idx) + k.slice(idx + 1);
		table.set(key, (table.get(key) ?? 0) + p);
	}
	return { vars, table, name: '' };
}

/** Variable elimination; the trace lists each factor operation in words */
export function eliminationAsk(
	net: BayesNet,
	X: string,
	e: Evidence,
	order?: string[]
): { dist: [number, number]; trace: string[]; maxFactorSize: number } {
	let factors = net.nodes.map((n) => factorFor(n, e));
	const trace = [`Start with one factor per node: ${factors.map((f) => f.name).join(', ')}.`];
	let maxFactorSize = Math.max(...factors.map((f) => f.vars.length));
	const hidden = (order ?? topoOrder(net).reverse()).filter((v) => v !== X && !(v in e));
	let n = 1;
	for (const v of hidden) {
		const using = factors.filter((f) => f.vars.includes(v));
		const rest = factors.filter((f) => !f.vars.includes(v));
		const prod = multiply(using);
		const summed = sumOut(v, prod);
		maxFactorSize = Math.max(maxFactorSize, prod.vars.length);
		summed.name = `g${n++}(${summed.vars.join(',')})`;
		trace.push(
			`Sum out ${v}: multiply ${using.map((f) => f.name).join(' × ')}, then add over ${v} to get ${summed.name}.`
		);
		factors = [...rest, summed];
	}
	const final = multiply(factors);
	const t = final.table.get('T') ?? 0;
	const f = final.table.get('F') ?? 0;
	trace.push(`Multiply the remaining factors and normalise to get P(${X} | evidence).`);
	return { dist: normalize([t, f]), trace, maxFactorSize };
}

// ---------- Sum-product belief propagation (exact on tree-shaped factor graphs) ----------

/** Belief propagation by message passing; exact when the network is a polytree */
export function beliefPropagation(
	net: BayesNet,
	X: string,
	e: Evidence,
	iterations = 20
): [number, number] {
	const factors = net.nodes.map((n) => ({ node: n, vars: [...n.parents, n.name] }));
	type Msg = [number, number];
	const key = (a: string, b: string) => `${a}->${b}`;
	const msgs = new Map<string, Msg>();
	const unit: Msg = [1, 1];
	const evid = (v: string): Msg => (v in e ? (e[v] ? [1, 0] : [0, 1]) : unit);
	for (let it = 0; it < iterations; it++) {
		// Variable to factor
		for (const f of factors)
			for (const v of f.vars) {
				let m: Msg = evid(v);
				for (const g of factors)
					if (g !== f && g.vars.includes(v)) {
						const in_ = msgs.get(key(g.node.name + '*', v)) ?? unit;
						m = [m[0] * in_[0], m[1] * in_[1]];
					}
				msgs.set(key(v, f.node.name + '*'), normalize(m));
			}
		// Factor to variable
		for (const f of factors)
			for (const v of f.vars) {
				const others = f.vars.filter((u) => u !== v);
				const out: Msg = [0, 0];
				for (let i = 0; i < 2 ** others.length; i++) {
					const a: Evidence = {};
					others.forEach((u, k) => (a[u] = ((i >> (others.length - 1 - k)) & 1) === 0));
					let w = 1;
					for (const u of others) {
						const m = msgs.get(key(u, f.node.name + '*')) ?? unit;
						w *= a[u] ? m[0] : m[1];
					}
					for (const val of [true, false]) {
						const full = { ...a, [v]: val };
						out[val ? 0 : 1] += w * prob(f.node, full[f.node.name], full);
					}
				}
				msgs.set(key(f.node.name + '*', v), normalize(out));
			}
	}
	let b: Msg = evid(X);
	for (const f of factors)
		if (f.vars.includes(X)) {
			const m = msgs.get(key(f.node.name + '*', X)) ?? unit;
			b = [b[0] * m[0], b[1] * m[1]];
		}
	return normalize(b);
}

// ---------- Sampling ----------

export type Rng = () => number;

/** PRIOR-SAMPLE: sample each variable in topological order given its parents */
export function priorSample(net: BayesNet, rand: Rng): Evidence {
	const a: Evidence = {};
	for (const v of topoOrder(net)) a[v] = rand() < prob(nodeOf(net, v), true, a);
	return a;
}

export interface Estimate {
	dist: [number, number];
	/** Estimate of P(X = true | e) after each sample, for convergence charts */
	history: number[];
	/** Samples kept (rejection) or total weight (likelihood weighting) */
	used: number;
	total: number;
}

/** Direct sampling with no evidence: estimate P(X) from prior samples */
export function directSampling(net: BayesNet, X: string, n: number, rand: Rng): Estimate {
	let t = 0;
	const history: number[] = [];
	for (let i = 1; i <= n; i++) {
		if (priorSample(net, rand)[X]) t++;
		history.push(t / i);
	}
	return { dist: [t / n, 1 - t / n], history, used: n, total: n };
}

/** REJECTION-SAMPLING: discard samples that disagree with the evidence */
export function rejectionSampling(
	net: BayesNet,
	X: string,
	e: Evidence,
	n: number,
	rand: Rng
): Estimate {
	let t = 0;
	let kept = 0;
	const history: number[] = [];
	for (let i = 0; i < n; i++) {
		const s = priorSample(net, rand);
		if (Object.entries(e).every(([k, v]) => s[k] === v)) {
			kept++;
			if (s[X]) t++;
		}
		history.push(kept ? t / kept : NaN);
	}
	return { dist: kept ? [t / kept, 1 - t / kept] : [NaN, NaN], history, used: kept, total: n };
}

/** LIKELIHOOD-WEIGHTING: fix the evidence and weight each sample by how likely the evidence is */
export function likelihoodWeighting(
	net: BayesNet,
	X: string,
	e: Evidence,
	n: number,
	rand: Rng
): Estimate {
	let wt = 0;
	let wAll = 0;
	const history: number[] = [];
	for (let i = 0; i < n; i++) {
		const a: Evidence = {};
		let w = 1;
		for (const v of topoOrder(net)) {
			const node = nodeOf(net, v);
			if (v in e) {
				a[v] = e[v];
				w *= prob(node, e[v], a);
			} else a[v] = rand() < prob(node, true, a);
		}
		wAll += w;
		if (a[X]) wt += w;
		history.push(wAll ? wt / wAll : NaN);
	}
	return { dist: [wt / wAll, 1 - wt / wAll], history, used: n, total: n };
}

/** P(X = true | Markov blanket of X), used by Gibbs sampling */
function markovBlanketProb(net: BayesNet, X: string, a: Evidence): number {
	const children = net.nodes.filter((n) => n.parents.includes(X));
	const score = (val: boolean) => {
		const s = { ...a, [X]: val };
		return prob(nodeOf(net, X), val, s) * children.reduce((p, c) => p * prob(c, s[c.name], s), 1);
	};
	const t = score(true);
	const f = score(false);
	return t / (t + f);
}

/** GIBBS-ASK: start from a random state and resample one non-evidence variable at a time */
export function gibbsSampling(
	net: BayesNet,
	X: string,
	e: Evidence,
	n: number,
	rand: Rng,
	burnIn = 100
): Estimate {
	const a: Evidence = { ...e };
	const free = topoOrder(net).filter((v) => !(v in e));
	free.forEach((v) => (a[v] = rand() < 0.5));
	let t = 0;
	let count = 0;
	const history: number[] = [];
	for (let i = 0; i < n + burnIn; i++) {
		for (const v of free) a[v] = rand() < markovBlanketProb(net, v, a);
		if (i >= burnIn) {
			count++;
			if (a[X]) t++;
			history.push(t / count);
		}
	}
	return { dist: [t / count, 1 - t / count], history, used: count, total: n + burnIn };
}

// ---------- Example networks ----------

/** The burglary network, figure 13.2 (4th edition) */
export const burglary: BayesNet = {
	nodes: [
		{ name: 'B', label: 'Burglary', parents: [], cpt: { '': 0.001 }, x: 90, y: 50 },
		{ name: 'E', label: 'Earthquake', parents: [], cpt: { '': 0.002 }, x: 330, y: 50 },
		{
			name: 'A',
			label: 'Alarm',
			parents: ['B', 'E'],
			cpt: { TT: 0.95, TF: 0.94, FT: 0.29, FF: 0.001 },
			x: 210,
			y: 150
		},
		{ name: 'J', label: 'JohnCalls', parents: ['A'], cpt: { T: 0.9, F: 0.05 }, x: 100, y: 250 },
		{ name: 'M', label: 'MaryCalls', parents: ['A'], cpt: { T: 0.7, F: 0.01 }, x: 320, y: 250 }
	]
};

/** The sprinkler network, figure 13.15 (4th edition) */
export const sprinkler: BayesNet = {
	nodes: [
		{ name: 'C', label: 'Cloudy', parents: [], cpt: { '': 0.5 }, x: 210, y: 50 },
		{ name: 'S', label: 'Sprinkler', parents: ['C'], cpt: { T: 0.1, F: 0.5 }, x: 90, y: 150 },
		{ name: 'R', label: 'Rain', parents: ['C'], cpt: { T: 0.8, F: 0.2 }, x: 330, y: 150 },
		{
			name: 'W',
			label: 'WetGrass',
			parents: ['S', 'R'],
			cpt: { TT: 0.99, TF: 0.9, FT: 0.9, FF: 0 },
			x: 210,
			y: 250
		}
	]
};

/** Weather, sickness and fever: a chain of three nodes with example numbers */
export const fever: BayesNet = {
	nodes: [
		{ name: 'W', label: 'BadWeather', parents: [], cpt: { '': 0.3 }, x: 80, y: 150 },
		{ name: 'S', label: 'Sick', parents: ['W'], cpt: { T: 0.4, F: 0.1 }, x: 210, y: 150 },
		{ name: 'F', label: 'Fever', parents: ['S'], cpt: { T: 0.8, F: 0.05 }, x: 340, y: 150 }
	]
};
