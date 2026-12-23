import { mapSteps } from '#lib/engines/csp/mapSteps';

/** MRV with the degree heuristic, then alphabetical order, colours in the order red, green, blue */
export const mrvSteps = mapSteps([
	{ assign: ['SA', 'red'], caption: 'SA = red. SA has the most neighbours, 5.' },
	{ assign: ['NSW', 'green'], caption: 'NSW = green. It has 2 colours left and degree 2.' },
	{ assign: ['Q', 'blue'], caption: 'Q = blue. It has 1 colour left and degree 1.' },
	{ assign: ['NT', 'green'], caption: 'NT = green. It has 1 colour left and degree 1.' },
	{ assign: ['V', 'blue'], caption: 'V = blue. It has 1 colour left.' },
	{ assign: ['WA', 'blue'], caption: 'WA = blue. It has 1 colour left.' },
	{ assign: ['T', 'red'], caption: 'T = red. Every region has a colour, so this is a solution.' }
]);

export const forwardSteps = mapSteps([
	{ assign: ['WA', 'red'], caption: 'WA = red. Delete red from NT and SA.' },
	{ assign: ['Q', 'green'], caption: 'Q = green. Delete green from NT, NSW and SA.' },
	{
		assign: ['V', 'blue'],
		caption: 'V = blue. Delete blue from NSW and SA. SA has no colour left, so backtrack.'
	}
]);

export const propagationSteps = mapSteps([
	{ assign: ['WA', 'red'], caption: 'WA = red. Delete red from NT and SA.' },
	{
		assign: ['Q', 'green'],
		caption: 'Q = green. Delete green from NT, NSW and SA. NT and SA have only blue left.'
	},
	{
		remove: ['SA', 'blue'],
		caption: 'Check the arc (SA, NT). Blue in SA has no match in NT, so delete it. SA is empty.'
	}
]);

/** Plain backtracking: nothing is deleted until SA is reached */
export const backJumpSteps = mapSteps([
	{ assign: ['Q', 'red'], caption: 'Q = red.' },
	{ assign: ['NSW', 'green'], caption: 'NSW = green.' },
	{ assign: ['V', 'blue'], caption: 'V = blue. SA now has no colour left.' },
	{
		assign: ['T', 'red'],
		caption: 'T = red. The next region is SA, and it fails. T is not the cause. Jump back to V.'
	}
]);
