/** The rules of Stick Detective: a crowd, clues that make it smaller, guesses and decisions. No drawing here. */
import type { Clue, Tone } from '../types';

export interface Finding {
	clue: Clue;
	/** Among the students who still match, how many guilty and innocent ones have this clue */
	guilty: number;
	others: number;
	/** The student in front of the detective has it */
	found: boolean;
}

export interface Case {
	/** The whole crowd, and the guilty students in it */
	size: number;
	guilty: number;
	findings: Finding[];
}

export interface Count {
	guilty: number;
	others: number;
}

/** The students who still match after the first clues */
export function matching({ size, guilty, findings }: Case, clues: number): Count {
	let now = { guilty, others: size - guilty };
	for (const finding of findings.slice(0, clues))
		now = finding.found
			? { guilty: finding.guilty, others: finding.others }
			: { guilty: now.guilty - finding.guilty, others: now.others - finding.others };
	return now;
}

export const chance = ({ guilty, others }: Count) => guilty / (guilty + others);

/** 33, or 8.3 when the number is small */
export const percent = (p: number) => {
	const n = p * 100;
	return n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
};

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** The look of every figure after the first clues. The guilty ones stand all over the crowd. */
export function tonesOf(one: Case, clues: number): Tone[] {
	const { size, guilty, findings } = one;
	if (!clues) return Array<Tone>(size).fill('plain');
	let stride = Math.round(size * 0.382);
	while (gcd(stride, size) > 1) stride += 1;
	const places = Array.from({ length: size }, (_, i) => (i * stride + 3) % size);
	const tones = Array<Tone>(size).fill('out');
	const keep = (list: number[], count: (finding: Finding) => number) =>
		findings
			.slice(0, clues)
			.reduce((left, f) => (f.found ? left.slice(0, count(f)) : left.slice(count(f))), list);
	for (const i of keep(places.slice(0, guilty), (f) => f.guilty)) tones[i] = 'guilty';
	for (const i of keep(places.slice(guilty), (f) => f.others)) tones[i] = 'match';
	return tones;
}

export const TRUST = 3;

/* Levels 1 to 3: guess the probability */

/** This many points away, or more, is wrong and costs trust */
export const WRONG = 10;
/** The first guess must be this close for the third star */
export const SHARP = 5;

export type Verdict = 'right' | 'low' | 'high';

export function judgeGuess(one: Case, clues: number, guess: number): Verdict {
	const off = guess - chance(matching(one, clues)) * 100;
	return Math.abs(off) < WRONG ? 'right' : off < 0 ? 'low' : 'high';
}

export const isSharp = (one: Case, clues: number, guess: number) =>
	Math.abs(guess - chance(matching(one, clues)) * 100) <= SHARP;

/* Level 4: buy clues, then accuse or let go */

/** A right accusation gives 10 points and a wrong one costs 30, so accusing pays from 75% */
export const GAIN = 10;
export const COST = 30;
export const SURE = COST / (GAIN + COST);

export interface Suspect extends Case {
	name: string;
	/** What is true, which the student learns only after the decision */
	took: boolean;
}

export interface Trial {
	suspects: Suspect[];
	coins: number;
	/** Points that win */
	target: number;
}

export interface TrialState {
	/** The suspect who is here now. After the last one, it is the number of suspects. */
	suspect: number;
	/** Clues that are paid for, for this suspect */
	clues: number;
	coins: number;
	trust: number;
	points: number;
}

export const startTrial = ({ coins }: Trial): TrialState => ({
	suspect: 0,
	clues: 0,
	coins,
	trust: TRUST,
	points: 0
});

export function buyClue(trial: Trial, state: TrialState): TrialState {
	const more = state.clues < trial.suspects[state.suspect].findings.length;
	return more && state.coins > 0
		? { ...state, clues: state.clues + 1, coins: state.coins - 1 }
		: state;
}

/** Does the 75% rule say to accuse, with what is known now? */
export const shouldAccuse = (one: Case, clues: number) => chance(matching(one, clues)) >= SURE;

export function decide(trial: Trial, state: TrialState, accuse: boolean): TrialState {
	const now = trial.suspects[state.suspect];
	const points = !accuse ? 0 : now.took ? GAIN : -COST;
	return {
		...state,
		suspect: state.suspect + 1,
		clues: 0,
		trust: state.trust - (accuse === shouldAccuse(now, state.clues) ? 0 : 1),
		points: state.points + points
	};
}

export function trialEnd(trial: Trial, state: TrialState): 'won' | 'trust' | 'points' | undefined {
	if (state.trust <= 0) return 'trust';
	if (state.suspect < trial.suspects.length) return undefined;
	return state.points >= trial.target ? 'won' : 'points';
}
