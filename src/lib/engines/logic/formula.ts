/**
 * Formulas for propositional and first-order logic: a parser, a printer and
 * evaluation. Accepts textbook symbols (¬ ∧ ∨ ⇒ ⇔ ∀ ∃) or ASCII (~ & | => <=> forall exists).
 */

export type Formula =
	| { kind: 'atom'; name: string; args: string[] }
	| { kind: 'const'; value: boolean }
	| { kind: 'not'; a: Formula }
	| { kind: 'and' | 'or' | 'implies' | 'iff'; a: Formula; b: Formula }
	| { kind: 'forall' | 'exists'; v: string; a: Formula };

type Tok = { t: string; v?: string };

function tokenize(src: string): Tok[] {
	const out: Tok[] = [];
	const s = src.replace(/<=>|↔/g, ' ⇔ ').replace(/=>|→/g, ' ⇒ ');
	let i = 0;
	while (i < s.length) {
		const c = s[i];
		if (/\s/.test(c)) {
			i++;
			continue;
		}
		if ('~¬!'.includes(c)) out.push({ t: '¬' });
		else if ('&∧'.includes(c)) out.push({ t: '∧' });
		else if ('|∨'.includes(c)) out.push({ t: '∨' });
		else if ('⇒⇔(),.'.includes(c)) out.push({ t: c });
		else if (c === '∀') out.push({ t: '∀' });
		else if (c === '∃') out.push({ t: '∃' });
		else if (/[A-Za-z0-9_]/.test(c)) {
			let j = i;
			while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++;
			const word = s.slice(i, j);
			if (word === 'forall') out.push({ t: '∀' });
			else if (word === 'exists') out.push({ t: '∃' });
			else if (word === 'True' || word === 'true') out.push({ t: 'T' });
			else if (word === 'False' || word === 'false') out.push({ t: 'F' });
			else out.push({ t: 'id', v: word });
			i = j;
			continue;
		} else throw new Error(`Unexpected character "${c}"`);
		i++;
	}
	return out;
}

/** Precedence from loosest to tightest: ⇔, ⇒ (right-associative), ∨, ∧, ¬ and quantifiers */
export function parse(src: string): Formula {
	const toks = tokenize(src);
	let p = 0;
	const peek = () => toks[p]?.t;
	const eat = (t: string) => {
		if (toks[p]?.t !== t)
			throw new Error(`Expected "${t}" but found "${toks[p]?.v ?? toks[p]?.t ?? 'end'}"`);
		return toks[p++];
	};
	const iff = (): Formula => {
		let a = implies();
		while (peek() === '⇔') {
			p++;
			a = { kind: 'iff', a, b: implies() };
		}
		return a;
	};
	const implies = (): Formula => {
		const a = or();
		if (peek() === '⇒') {
			p++;
			return { kind: 'implies', a, b: implies() };
		}
		return a;
	};
	const or = (): Formula => {
		let a = and();
		while (peek() === '∨') {
			p++;
			a = { kind: 'or', a, b: and() };
		}
		return a;
	};
	const and = (): Formula => {
		let a = unary();
		while (peek() === '∧') {
			p++;
			a = { kind: 'and', a, b: unary() };
		}
		return a;
	};
	const unary = (): Formula => {
		const t = peek();
		if (t === '¬') {
			p++;
			return { kind: 'not', a: unary() };
		}
		if (t === '∀' || t === '∃') {
			p++;
			const v = eat('id').v!;
			if (peek() === '.') p++;
			// The scope of a quantifier runs as far right as possible
			return { kind: t === '∀' ? 'forall' : 'exists', v, a: iff() };
		}
		if (t === '(') {
			p++;
			const f = iff();
			eat(')');
			return f;
		}
		if (t === 'T' || t === 'F') {
			p++;
			return { kind: 'const', value: t === 'T' };
		}
		const name = eat('id').v!;
		const args: string[] = [];
		if (peek() === '(') {
			p++;
			args.push(eat('id').v!);
			while (peek() === ',') {
				p++;
				args.push(eat('id').v!);
			}
			eat(')');
		}
		return { kind: 'atom', name, args };
	};
	const f = iff();
	if (p < toks.length) throw new Error(`Unexpected "${toks[p].v ?? toks[p].t}"`);
	return f;
}

const sym = { and: '∧', or: '∨', implies: '⇒', iff: '⇔' } as const;
const prec = { iff: 1, implies: 2, or: 3, and: 4 } as const;

export function show(f: Formula, parent = 0): string {
	switch (f.kind) {
		case 'atom':
			return f.args.length ? `${f.name}(${f.args.join(', ')})` : f.name;
		case 'const':
			return f.value ? 'True' : 'False';
		case 'not':
			return `¬${show(f.a, 5)}`;
		case 'forall':
		case 'exists':
			return `${f.kind === 'forall' ? '∀' : '∃'}${f.v} ${show(f.a, 5)}`;
		default: {
			const pr = prec[f.kind];
			const s = `${show(f.a, pr + (f.kind === 'implies' ? 1 : 0))} ${sym[f.kind]} ${show(f.b, pr)}`;
			return pr < parent ? `(${s})` : s;
		}
	}
}

/** Proposition symbols in order of first appearance */
export function symbols(...fs: Formula[]): string[] {
	const out: string[] = [];
	const walk = (f: Formula) => {
		if (f.kind === 'atom') {
			const n = f.args.length ? show(f) : f.name;
			if (!out.includes(n)) out.push(n);
		} else if (f.kind === 'not' || f.kind === 'forall' || f.kind === 'exists') walk(f.a);
		else if (f.kind !== 'const' && 'b' in f) {
			walk(f.a);
			walk(f.b);
		}
	};
	fs.forEach(walk);
	return out;
}

export type Model = Record<string, boolean>;

/** Truth value of a propositional formula in a model (PL-TRUE?) */
export function evaluate(f: Formula, m: Model): boolean {
	switch (f.kind) {
		case 'atom':
			return !!m[f.args.length ? show(f) : f.name];
		case 'const':
			return f.value;
		case 'not':
			return !evaluate(f.a, m);
		case 'and':
			return evaluate(f.a, m) && evaluate(f.b, m);
		case 'or':
			return evaluate(f.a, m) || evaluate(f.b, m);
		case 'implies':
			return !evaluate(f.a, m) || evaluate(f.b, m);
		case 'iff':
			return evaluate(f.a, m) === evaluate(f.b, m);
		default:
			throw new Error('Quantifiers need a first-order world; use evaluateInWorld');
	}
}

/** A first-order world: a domain of objects and the true ground atoms */
export interface World {
	objects: string[];
	/** Predicate name to the list of argument tuples for which it is true */
	relations: Record<string, string[][]>;
}

export function evaluateInWorld(f: Formula, w: World, env: Record<string, string> = {}): boolean {
	switch (f.kind) {
		case 'atom': {
			const args = f.args.map((a) => env[a] ?? a);
			return (w.relations[f.name] ?? []).some(
				(t) => t.length === args.length && t.every((x, i) => x === args[i])
			);
		}
		case 'const':
			return f.value;
		case 'not':
			return !evaluateInWorld(f.a, w, env);
		case 'and':
			return evaluateInWorld(f.a, w, env) && evaluateInWorld(f.b, w, env);
		case 'or':
			return evaluateInWorld(f.a, w, env) || evaluateInWorld(f.b, w, env);
		case 'implies':
			return !evaluateInWorld(f.a, w, env) || evaluateInWorld(f.b, w, env);
		case 'iff':
			return evaluateInWorld(f.a, w, env) === evaluateInWorld(f.b, w, env);
		case 'forall':
			return w.objects.every((o) => evaluateInWorld(f.a, w, { ...env, [f.v]: o }));
		case 'exists':
			return w.objects.some((o) => evaluateInWorld(f.a, w, { ...env, [f.v]: o }));
	}
}

/** Objects that make a quantified formula's body true, for explaining ∀ and ∃ */
export function witnesses(f: Formula, w: World): { object: string; holds: boolean }[] {
	if (f.kind !== 'forall' && f.kind !== 'exists') return [];
	return w.objects.map((o) => ({ object: o, holds: evaluateInWorld(f.a, w, { [f.v]: o }) }));
}
