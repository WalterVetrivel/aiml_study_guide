import { unitProblems } from '#lib/data/problems.server';

export const load = () => ({ groups: unitProblems(3) });
