/** Makes a quiz from the questions of several units. Pure, so it is unit tested. */
import type { QuizQuestion } from './types';

export const UNIT_LENGTHS = [10, 20, 50] as const;
export const CUSTOM_LENGTHS = [10, 20, 50, 100] as const;

type Random = () => number;

export function shuffle<T>(list: readonly T[], random: Random = Math.random): T[] {
	const copy = [...list];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

/** How many questions each unit gives: the same number each, and one more from the first units */
export function share(units: readonly number[], total: number): { unit: number; count: number }[] {
	const each = Math.floor(total / units.length);
	const extra = total % units.length;
	return units.map((unit, i) => ({ unit, count: each + (i < extra ? 1 : 0) }));
}

/** An option such as "None of these" makes sense only after the others */
const isLast = (option: string) => /^(None|Neither|Both)\b/.test(option);

/** The same question with its options in a new order */
export function shuffleOptions(q: QuizQuestion, random: Random = Math.random): QuizQuestion {
	if (!q.options) return q;
	const all = q.options.map((_, i) => i);
	const options = q.options;
	const answer = q.answer;
	let order = [
		...shuffle(
			all.filter((i) => !isLast(options[i])),
			random
		),
		...all.filter((i) => isLast(options[i]))
	];
	// The quiz shows the steps to put in order from the last to the first. They must not start right.
	if (q.type === 'order' && Array.isArray(answer)) {
		const shown = [...order].reverse();
		if (shown.every((v, i) => v === answer[i])) order = [...order.slice(1), order[0]];
	}
	const moved = (i: number) => order.indexOf(i);
	return {
		...q,
		options: order.map((i) => options[i]),
		answer: Array.isArray(answer) ? answer.map(moved) : moved(answer)
	};
}

/** Picks different questions from each unit, and mixes them */
export function pickQuestions<Q extends QuizQuestion>(
	bank: ReadonlyMap<number, readonly Q[]>,
	total: number,
	random: Random = Math.random
): Q[] {
	const picked = share([...bank.keys()], total).flatMap(({ unit, count }) =>
		shuffle(bank.get(unit) ?? [], random).slice(0, count)
	);
	return shuffle(picked, random).map((q) => ({ ...q, ...shuffleOptions(q, random) }));
}
