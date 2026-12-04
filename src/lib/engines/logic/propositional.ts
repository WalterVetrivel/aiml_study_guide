/**
 * Propositional inference: truth tables, entailment by model checking,
 * equivalence, CNF, resolution and simple rule-based derivations.
 */
import type { Step } from '#lib/viz/core/stepper.svelte';
import { evaluate, parse, show, symbols, type Formula, type Model } from './formula';

export interface TruthRow {
	model: Model;
	values: boolean[];
}

/** Every model of the symbols, with the value of each formula (rows ordered F before T, like the textbook) */
export function truthTable(
	formulas: Formula[],
	syms = symbols(...formulas)
): { symbols: string[]; rows: TruthRow[] } {
	const rows: TruthRow[] = [];
	const n = syms.length;
	for (let i = 0; i < 2 ** n; i++) {
		const model: Model = {};
		syms.forEach((s, k) => (model[s] = ((i >> (n - 1 - k)) & 1) === 1));
		rows.push({ model, values: formulas.map((f) => evaluate(f, model)) });
	}
	return { symbols: syms, rows };
}

export const isValid = (f: Formula) => truthTable([f]).rows.every((r) => r.values[0]);
export const isSatisfiable = (f: Formula) => truthTable([f]).rows.some((r) => r.values[0]);

/** KB ⊨ α: α is true in every model where every sentence of the KB is true (TT-ENTAILS) */
export function entails(
	kb: Formula[],
	alpha: Formula
): { entailed: boolean; kbModels: number; counterexample: Model | null } {
	const t = truthTable([...kb, alpha]);
	let kbModels = 0;
	for (const r of t.rows) {
		const kbTrue = r.values.slice(0, kb.length).every(Boolean);
		if (!kbTrue) continue;
		kbModels++;
		if (!r.values[kb.length]) return { entailed: false, kbModels, counterexample: r.model };
	}
	return { entailed: true, kbModels, counterexample: null };
}

export const equivalent = (a: Formula, b: Formula) =>
	truthTable([a, b]).rows.every((r) => r.values[0] === r.values[1]);

// ---------- CNF ----------

const not = (a: Formula): Formula => ({ kind: 'not', a });

function eliminate(f: Formula): Formula {
	switch (f.kind) {
		case 'iff': {
			const a = eliminate(f.a);
			const b = eliminate(f.b);
			return { kind: 'and', a: { kind: 'or', a: not(a), b }, b: { kind: 'or', a: not(b), b: a } };
		}
		case 'implies':
			return { kind: 'or', a: not(eliminate(f.a)), b: eliminate(f.b) };
		case 'and':
		case 'or':
			return { kind: f.kind, a: eliminate(f.a), b: eliminate(f.b) };
		case 'not':
			return not(eliminate(f.a));
		default:
			return f;
	}
}

function pushNot(f: Formula): Formula {
	if (f.kind === 'not') {
		const a = f.a;
		if (a.kind === 'not') return pushNot(a.a);
		if (a.kind === 'and') return { kind: 'or', a: pushNot(not(a.a)), b: pushNot(not(a.b)) };
		if (a.kind === 'or') return { kind: 'and', a: pushNot(not(a.a)), b: pushNot(not(a.b)) };
		if (a.kind === 'const') return { kind: 'const', value: !a.value };
		return f;
	}
	if (f.kind === 'and' || f.kind === 'or')
		return { kind: f.kind, a: pushNot(f.a), b: pushNot(f.b) };
	return f;
}

/** A clause is a set of literals such as "P", "¬Q" */
export type Clause = string[];

function clausesOf(f: Formula): Clause[] {
	if (f.kind === 'and') return [...clausesOf(f.a), ...clausesOf(f.b)];
	if (f.kind === 'or') {
		const as = clausesOf(f.a);
		const bs = clausesOf(f.b);
		return as.flatMap((x) => bs.map((y) => [...new Set([...x, ...y])]));
	}
	if (f.kind === 'not' && f.a.kind === 'atom') return [[`¬${show(f.a)}`]];
	if (f.kind === 'atom') return [[show(f)]];
	if (f.kind === 'const') return f.value ? [] : [[]];
	throw new Error('Not in negation normal form');
}

const negate = (lit: string) => (lit.startsWith('¬') ? lit.slice(1) : `¬${lit}`);
const tautology = (c: Clause) => c.some((l) => c.includes(negate(l)));
const clauseKey = (c: Clause) => c.slice().sort().join(' ∨ ') || '□';

/** Conjunctive normal form as a list of clauses, with tautologies and duplicates removed */
export function toCnf(f: Formula): Clause[] {
	const seen = new Set<string>();
	return clausesOf(pushNot(eliminate(f)))
		.filter((c) => !tautology(c))
		.map((c) => c.slice().sort())
		.filter((c) => {
			const k = clauseKey(c);
			if (seen.has(k)) return false;
			seen.add(k);
			return true;
		});
}

export const showClause = (c: Clause) => (c.length ? c.join(' ∨ ') : '□ (empty clause)');

export interface ResolutionStep extends Step {
	/** Indices of the clauses resolved, and the new clause */
	parents?: [number, number];
	added?: number;
	clauses: Clause[];
}

/**
 * PL-RESOLUTION: to prove KB ⊨ α, add ¬α to the KB in CNF and resolve pairs of
 * clauses until the empty clause appears (proved) or nothing new can be added.
 */
export function resolution(
	kb: Formula[],
	alpha: Formula,
	maxSteps = 300
): { proved: boolean; steps: ResolutionStep[]; clauses: Clause[] } {
	const conj = [...kb, not(alpha)];
	const clauses: Clause[] = [];
	const keys = new Set<string>();
	for (const f of conj)
		for (const c of toCnf(f)) {
			if (!keys.has(clauseKey(c))) {
				keys.add(clauseKey(c));
				clauses.push(c);
			}
		}
	const steps: ResolutionStep[] = [
		{
			caption: `Convert the knowledge base and the negated goal ¬(${show(alpha)}) to CNF: ${clauses.length} clauses.`,
			clauses: clauses.slice()
		}
	];
	const tried = new Set<string>();
	for (let round = 0; round < 20; round++) {
		let addedThisRound = false;
		for (let i = 0; i < clauses.length; i++)
			for (let j = i + 1; j < clauses.length; j++) {
				const pairKey = `${i}|${j}`;
				if (tried.has(pairKey)) continue;
				tried.add(pairKey);
				for (const lit of clauses[i]) {
					if (!clauses[j].includes(negate(lit))) continue;
					const resolvent = [
						...new Set([
							...clauses[i].filter((l) => l !== lit),
							...clauses[j].filter((l) => l !== negate(lit))
						])
					].sort();
					if (tautology(resolvent)) continue;
					const k = clauseKey(resolvent);
					if (keys.has(k)) continue;
					keys.add(k);
					clauses.push(resolvent);
					addedThisRound = true;
					steps.push({
						caption: `Resolve (${showClause(clauses[i])}) with (${showClause(clauses[j])}) on ${lit.replace('¬', '')}: ${showClause(resolvent)}.`,
						parents: [i, j],
						added: clauses.length - 1,
						clauses: clauses.slice()
					});
					if (!resolvent.length) {
						steps.push({
							caption: `The empty clause means KB ∧ ¬α is unsatisfiable, so KB ⊨ ${show(alpha)}.`,
							clauses: clauses.slice()
						});
						return { proved: true, steps, clauses };
					}
					if (steps.length > maxSteps) return { proved: false, steps, clauses };
				}
			}
		if (!addedThisRound) break;
	}
	steps.push({
		caption: `No new clauses can be added and the empty clause never appeared, so KB does not entail ${show(alpha)}.`,
		clauses: clauses.slice()
	});
	return { proved: false, steps, clauses };
}

export interface Derivation {
	formula: string;
	rule: 'Premise' | 'Modus ponens' | 'Modus tollens' | 'And-elimination' | 'Double negation';
	from: number[];
}

/** Applies modus ponens, modus tollens, and-elimination and double negation until nothing new follows */
export function deriveByRules(premises: string[], max = 50): Derivation[] {
	const lines: Derivation[] = premises.map((p) => ({
		formula: show(parse(p)),
		rule: 'Premise',
		from: []
	}));
	const fs = () => lines.map((l) => parse(l.formula));
	const has = (f: Formula) => lines.some((l) => l.formula === show(f));
	let changed = true;
	while (changed && lines.length < max) {
		changed = false;
		const cur = fs();
		const add = (f: Formula, rule: Derivation['rule'], from: number[]) => {
			if (!has(f)) {
				lines.push({ formula: show(f), rule, from });
				changed = true;
			}
		};
		cur.forEach((f, i) => {
			if (f.kind === 'and') {
				add(f.a, 'And-elimination', [i]);
				add(f.b, 'And-elimination', [i]);
			}
			if (f.kind === 'not' && f.a.kind === 'not') add(f.a.a, 'Double negation', [i]);
			if (f.kind === 'implies') {
				cur.forEach((g, j) => {
					if (show(g) === show(f.a)) add(f.b, 'Modus ponens', [j, i]);
					if (g.kind === 'not' && show(g.a) === show(f.b)) add(not(f.a), 'Modus tollens', [j, i]);
				});
			}
		});
	}
	return lines;
}

/** The wumpus-world knowledge base from section 7.4 (R1 to R5) */
export const wumpusKb = ['¬P11', 'B11 ⇔ (P12 ∨ P21)', 'B21 ⇔ (P11 ∨ P22 ∨ P31)', '¬B11', 'B21'];
