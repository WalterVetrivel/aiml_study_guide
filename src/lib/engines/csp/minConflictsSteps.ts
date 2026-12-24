import { queens } from './csp';

export interface MinConflictsStep {
	/** The row of the queen in each column */
	rows: number[];
	/** Pairs of queens that attack each other */
	conflicts: number;
	/** The column that is being looked at, from 0, with the conflicts of each row from 1 */
	column?: number;
	counts?: number[];
	caption: string;
}

/**
 * Min-conflicts on the queens problem, one step at a time. The variables to
 * change are given, because the algorithm chooses them at random.
 */
export function minConflictsSteps(start: number[], columns: number[]): MinConflictsStep[] {
	const csp = queens(start.length);
	const rows = [...start];
	const attacks = (i: number, row: number) =>
		rows.filter(
			(other, j) => j !== i && !csp.allowed(`Q${i + 1}`, String(row), `Q${j + 1}`, String(other))
		).length;
	const total = () => rows.reduce((sum, row, i) => sum + attacks(i, row), 0) / 2;
	const pairs = (n: number) => `${n} ${n === 1 ? 'pair' : 'pairs'} of queens in conflict`;

	const steps: MinConflictsStep[] = [
		{
			rows: [...rows],
			conflicts: total(),
			caption: `Start with [${rows.join(', ')}]: ${pairs(total())}.`
		}
	];
	for (const column of columns) {
		const counts = rows.map((_, i) => attacks(column, i + 1));
		const best = counts.indexOf(Math.min(...counts)) + 1;
		const name = `Q${column + 1}`;
		steps.push({
			rows: [...rows],
			conflicts: total(),
			column,
			counts,
			caption: `${name} is in conflict. Count the conflicts of each row in its column. Row ${best} has the fewest.`
		});
		rows[column] = best;
		steps.push({
			rows: [...rows],
			conflicts: total(),
			caption: `Move ${name} to row ${best}: [${rows.join(', ')}]. ${
				total()
					? `There is ${pairs(total())}.`
					: 'No queens are in conflict, so this is a solution.'
			}`
		});
	}
	return steps;
}
