import { unitProblems } from '#lib/data/problems.server';
import { units } from '#lib/data/nav';

/** How many worked problems each unit has */
export const load = () => ({
	counts: units.map((unit) =>
		unitProblems(unit.number).reduce((n, group) => n + group.problems.length, 0)
	)
});
