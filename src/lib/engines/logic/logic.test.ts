import { describe, expect, it } from 'vitest';
import { evaluateInWorld, parse, show, witnesses, type World } from './formula';
import {
	deriveByRules,
	entails,
	equivalent,
	isSatisfiable,
	isValid,
	resolution,
	toCnf,
	truthTable,
	wumpusKb,
	showClause
} from './propositional';

const kb = wumpusKb.map(parse);

describe('parser', () => {
	it('reads ASCII and textbook symbols the same way', () => {
		expect(show(parse('A & B => ~C | D'))).toBe(show(parse('A ∧ B ⇒ ¬C ∨ D')));
		expect(show(parse('P => Q => R'))).toBe('P ⇒ Q ⇒ R');
	});
});

describe('truth tables and entailment', () => {
	it('has 2^n rows', () => {
		expect(truthTable([parse('P ∧ Q ∨ R')]).rows).toHaveLength(8);
	});

	it('classifies valid, satisfiable and unsatisfiable sentences', () => {
		expect(isValid(parse('P ∨ ¬P'))).toBe(true);
		expect(isSatisfiable(parse('P ∧ ¬P'))).toBe(false);
		expect(isSatisfiable(parse('P ∧ Q'))).toBe(true);
		expect(isValid(parse('P ∧ Q'))).toBe(false);
	});

	it('wumpus KB entails ¬P12 but not P22, with 3 models of the KB', () => {
		const a = entails(kb, parse('¬P12'));
		expect(a.entailed).toBe(true);
		expect(a.kbModels).toBe(3);
		expect(entails(kb, parse('P22')).entailed).toBe(false);
	});

	it('checks standard equivalences', () => {
		expect(equivalent(parse('P ⇒ Q'), parse('¬Q ⇒ ¬P'))).toBe(true);
		expect(equivalent(parse('¬(P ∧ Q)'), parse('¬P ∨ ¬Q'))).toBe(true);
		expect(equivalent(parse('P ⇒ Q'), parse('Q ⇒ P'))).toBe(false);
	});
});

describe('CNF and resolution', () => {
	it('converts B11 ⇔ (P12 ∨ P21) to three clauses, as in the textbook', () => {
		const c = toCnf(parse('B11 ⇔ (P12 ∨ P21)')).map(showClause).sort();
		expect(c).toEqual(['B11 ∨ ¬P12', 'B11 ∨ ¬P21', 'P12 ∨ P21 ∨ ¬B11'].sort());
	});

	it('proves ¬P12 from the wumpus KB by resolution', () => {
		expect(resolution(kb, parse('¬P12')).proved).toBe(true);
	});

	it('cannot prove P22', () => {
		expect(resolution(kb, parse('P22')).proved).toBe(false);
	});
});

describe('inference rules', () => {
	it('applies modus ponens and modus tollens', () => {
		const d = deriveByRules(['P', 'P ⇒ Q', '¬S', 'R ⇒ S']);
		expect(d.find((l) => l.formula === 'Q')?.rule).toBe('Modus ponens');
		expect(d.find((l) => l.formula === '¬R')?.rule).toBe('Modus tollens');
	});
});

describe('first-order evaluation', () => {
	const w: World = {
		objects: ['Richard', 'John', 'Crown'],
		relations: { King: [['John']], Person: [['Richard'], ['John']], OnHead: [['Crown', 'John']] }
	};
	it('evaluates quantifiers over a small world', () => {
		expect(evaluateInWorld(parse('∀x King(x) ⇒ Person(x)'), w)).toBe(true);
		expect(evaluateInWorld(parse('∃x Crown2(x)'), w)).toBe(false);
		expect(evaluateInWorld(parse('∃x OnHead(Crown, x) ∧ King(x)'), w)).toBe(true);
		expect(evaluateInWorld(parse('∀x Person(x)'), w)).toBe(false);
		expect(
			witnesses(parse('∀x Person(x)'), w)
				.filter((r) => !r.holds)
				.map((r) => r.object)
		).toEqual(['Crown']);
	});
});
