/**
 * Letter puzzles (cryptarithmetic) solved one deduction at a time. Column 1 is
 * the units column. c1 is the carry from column 1 into column 2, and so on.
 */
import type { Step } from '#lib/viz/core/stepper.svelte';

interface Deduction {
	/** The column the step is about; left out when it is about the whole sum */
	column?: number;
	text: string;
	/** Letters and carries that this step finds */
	letters?: Record<string, number>;
	carries?: Record<string, number>;
}

export interface LetterPuzzle {
	words: [string, string, string];
	deductions: Deduction[];
}

export interface LetterStep extends Step {
	column?: number;
	/** Everything found up to and including this step */
	letters: Record<string, number>;
	carries: Record<string, number>;
	/** What this step finds, as text; empty when it only narrows the choices */
	found: string;
}

export type LetterPuzzleId =
	'to-go' | 'send-more' | 'eat-that' | 'base-ball' | 'some-time' | 'cross-roads';

export const letterPuzzles: Record<LetterPuzzleId, LetterPuzzle> = {
	'to-go': {
		words: ['TO', 'GO', 'OUT'],
		deductions: [
			{
				column: 3,
				text: 'The answer has one more digit than the numbers being added. So O is the carry from column 2. A carry can only be 1, because O cannot be 0.',
				letters: { O: 1 },
				carries: { c2: 1 }
			},
			{
				column: 1,
				text: 'O + O = T, so T = 1 + 1 = 2. There is no carry.',
				letters: { T: 2 },
				carries: { c1: 0 }
			},
			{
				column: 2,
				text: 'T + G + c₁ = U + 10, so 2 + G = U + 10. G can be 8 (then U = 0) or 9 (then U = 1). U cannot be 1, because O = 1.',
				letters: { G: 8, U: 0 }
			}
		]
	},
	'send-more': {
		words: ['SEND', 'MORE', 'MONEY'],
		deductions: [
			{
				column: 5,
				text: 'The answer has one more digit than the numbers being added. So M is the carry from column 4, and a carry can only be 1.',
				letters: { M: 1 },
				carries: { c4: 1 }
			},
			{
				column: 4,
				text: 'S + M + c₃ = O + 10, so S + 1 + c₃ is at least 10. S must be 9, or 8 with a carry. Then O is 0 or 1. But 1 is already used, so O = 0.',
				letters: { O: 0 }
			},
			{
				column: 3,
				text: 'E + O + c₂ = N + 10c₃. This gives a carry only if E = 9 and N = 0. But 0 is already used. So c₃ = 0, and column 4 gives S + 1 = 10.',
				letters: { S: 9 },
				carries: { c3: 0 }
			},
			{
				column: 3,
				text: 'Now E + 0 + c₂ = N. E and N are different digits, so c₂ must be 1. This gives N = E + 1.',
				carries: { c2: 1 }
			},
			{
				column: 2,
				text: 'N + R + c₁ = E + 10. Put N = E + 1: E + 1 + R + c₁ = E + 10, so R + c₁ = 9. If c₁ = 0, then R = 9. But S is 9. So c₁ = 1 and R = 8.',
				letters: { R: 8 },
				carries: { c1: 1 }
			},
			{
				column: 1,
				text: 'D + E = Y + 10. Y cannot be 0 or 1, so D + E is at least 12. The digits left are 2 to 7, so the pair is 7 and 5, or 7 and 6. With 7 and 6, N = E + 1 is 7 or 8, and both are used. With E = 7, N is 8, which is R. So D = 7 and E = 5, and Y = 12 − 10 = 2.',
				letters: { D: 7, E: 5, Y: 2 }
			},
			{ column: 3, text: 'N = E + 1 = 5 + 1 = 6.', letters: { N: 6 } }
		]
	},
	'eat-that': {
		words: ['EAT', 'THAT', 'APPLE'],
		deductions: [
			{
				column: 5,
				text: 'The answer has five digits, so its first digit is a carry.',
				letters: { A: 1 },
				carries: { c4: 1 }
			},
			{
				column: 4,
				text: 'T + c₃ = P + 10. T is at most 9 and c₃ is at most 1, so the sum is at most 10. It must be exactly 10. So T = 9, c₃ = 1 and P = 0.',
				letters: { T: 9, P: 0 },
				carries: { c3: 1 }
			},
			{
				column: 1,
				text: 'T + T = 9 + 9 = 18. Write 8 and carry 1.',
				letters: { E: 8 },
				carries: { c1: 1 }
			},
			{
				column: 2,
				text: 'A + A + c₁ = 1 + 1 + 1 = 3. There is no carry.',
				letters: { L: 3 },
				carries: { c2: 0 }
			},
			{
				column: 3,
				text: 'E + H + c₂ = P + 10c₃, so 8 + H + 0 = 0 + 10. This gives H = 10 − 8 = 2.',
				letters: { H: 2 }
			}
		]
	},
	'base-ball': {
		words: ['BASE', 'BALL', 'GAMES'],
		deductions: [
			{
				column: 5,
				text: 'The answer has five digits, so its first digit is a carry.',
				letters: { G: 1 },
				carries: { c4: 1 }
			},
			{
				column: 1,
				text: 'Column 1: E + L = S + 10c₁. Column 2: S + L + c₁ = E + 10c₂. Add the two equations. S and E cancel, and this gives 2L = 9c₁ + 10c₂. 2L is even, so c₁ = 0, and L is 0 or 5. If L = 0, then S = E, which is not allowed. So L = 5 and c₂ = 1.',
				letters: { L: 5 },
				carries: { c1: 0, c2: 1 }
			},
			{
				column: 1,
				text: 'E + 5 = S with no carry. So S = E + 5, and E is at most 4.'
			},
			{
				column: 4,
				text: 'Column 3: 2A + 1 = M + 10c₃. Column 4: 2B + c₃ = A + 10. Try the values of B. B = 6 gives A = 2 and M = 5, but L is 5. B = 8 gives A = 7 and M = 5, but L is 5. B = 9 gives A = 9, the same as B. Only B = 7 works. Then A = 4, c₃ = 0 and M = 9.',
				letters: { B: 7, A: 4, M: 9 },
				carries: { c3: 0 }
			},
			{
				column: 1,
				text: 'The digits left are 0, 2, 3, 6 and 8. S = E + 5 works only with E = 3 and S = 8.',
				letters: { E: 3, S: 8 }
			}
		]
	},
	'some-time': {
		words: ['SOME', 'TIME', 'SPENT'],
		deductions: [
			{
				column: 5,
				text: 'The answer has five digits, so its first digit is a carry.',
				letters: { S: 1 },
				carries: { c4: 1 }
			},
			{
				column: 4,
				text: '1 + T + c₃ = P + 10, so T is 8 or 9. In column 1, E + E ends in T, so T is even. So T = 8. Then 1 + 8 + c₃ must be 10, so c₃ = 1 and P = 0.',
				letters: { T: 8, P: 0 },
				carries: { c3: 1 }
			},
			{
				column: 1,
				text: '2E is 8 or 18, so E is 4 or 9. If E = 9, column 3 needs O + I + c₂ = 19. The largest digits left are 7 and 6, so this is not possible. So E = 4, with no carry.',
				letters: { E: 4 },
				carries: { c1: 0 }
			},
			{
				column: 3,
				text: 'O + I + c₂ = 14. If c₂ = 1, then O and I are 6 and 7, and column 2 has no value of M that works. So c₂ = 0, and O and I are 5 and 9. We take O = 9 and I = 5.',
				letters: { O: 9, I: 5 },
				carries: { c2: 0 }
			},
			{
				column: 2,
				text: 'M + M = N with no carry, so M is less than 5. The digits left are 2, 3, 6 and 7. M = 2 gives N = 4, but E is 4. So M = 3 and N = 6.',
				letters: { M: 3, N: 6 }
			}
		]
	},
	'cross-roads': {
		words: ['CROSS', 'ROADS', 'DANGER'],
		deductions: [
			{
				column: 6,
				text: 'The answer has six digits, so its first digit is a carry.',
				letters: { D: 1 },
				carries: { c5: 1 }
			},
			{
				column: 1,
				text: 'S + S ends in R, so R is even. R starts a number, so it is not 0. R can be 2, 4, 6 or 8.'
			},
			{
				column: 1,
				text: 'Try each value of R. The table below shows that 2, 4 and 8 fail, and that R = 6 works only with S = 3. Then 3 + 3 = 6, with no carry.',
				letters: { R: 6, S: 3 },
				carries: { c1: 0 }
			},
			{
				column: 2,
				text: 'S + D + c₁ = 3 + 1 + 0 = 4. There is no carry.',
				letters: { E: 4 },
				carries: { c2: 0 }
			},
			{
				column: 5,
				text: 'C + 6 + c₄ = A + 10. Of the digits left, only C = 9 and A = 5 with c₄ = 0 leads to a solution.',
				letters: { C: 9, A: 5 },
				carries: { c4: 0 }
			},
			{
				column: 4,
				text: 'R + O + c₃ = N with no carry, so 6 + O + c₃ is less than 10. O = 2 gives column 3 as 2 + 5 = 7, with no carry. So G = 7, c₃ = 0 and N = 6 + 2 = 8.',
				letters: { O: 2, G: 7, N: 8 },
				carries: { c3: 0 }
			}
		]
	}
};

const subscript = (carry: string) => `c${'₀₁₂₃₄₅'[Number(carry[1])]}`;

export function letterSteps(puzzle: LetterPuzzle): LetterStep[] {
	let letters: Record<string, number> = {};
	let carries: Record<string, number> = {};
	return puzzle.deductions.map((d) => {
		letters = { ...letters, ...d.letters };
		carries = { ...carries, ...d.carries };
		const found = [
			...Object.entries(d.letters ?? {}),
			...Object.entries(d.carries ?? {}).map(([c, v]) => [subscript(c), v] as const)
		];
		return {
			caption: d.text,
			column: d.column,
			letters,
			carries,
			found: found.map(([name, v]) => `${name} = ${v}`).join(', ')
		};
	});
}

/** Every way to give the letters different digits so that the sum is correct */
export function solveLetters(words: LetterPuzzle['words']): Record<string, number>[] {
	const [a, b, sum] = words.map((w) => [...w].reverse());
	const firsts = new Set(words.map((w) => w[0]));
	const solutions: Record<string, number>[] = [];

	/** Gives digits to the letters of one column, then moves to the next */
	const column = (i: number, carry: number, digits: Record<string, number>) => {
		if (i === sum.length) {
			if (carry === 0) solutions.push(digits);
			return;
		}
		const letters = [a[i], b[i], sum[i]].filter((l) => l !== undefined);
		const assign = (d: Record<string, number>) => {
			const next = letters.find((l) => d[l] === undefined);
			if (next === undefined) {
				const total = (d[a[i]] ?? 0) + (d[b[i]] ?? 0) + carry;
				if (total % 10 === d[sum[i]]) column(i + 1, Math.floor(total / 10), d);
				return;
			}
			for (let v = firsts.has(next) ? 1 : 0; v <= 9; v++)
				if (!Object.values(d).includes(v)) assign({ ...d, [next]: v });
		};
		assign(digits);
	};
	column(0, 0, {});
	return solutions;
}
