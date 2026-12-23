import { unitProblems } from '#lib/data/problems.server';
import { units } from '#lib/data/nav';

export const load = () => ({
	/** The number of worked problems in the guide */
	problems: units.flatMap((unit) => unitProblems(unit.number).flatMap((g) => g.problems)).length
});
