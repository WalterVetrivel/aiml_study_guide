import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't08-q1',
		type: 'single',
		prompt:
			'Why does backtracking search only need to consider the values of one variable at each node?',
		options: [
			'Because CSPs are commutative: the order of assignments does not change the result',
			'Because each variable has only one legal value',
			'Because the constraint graph is a tree',
			'Because it uses a heuristic h(n)'
		],
		answer: 0,
		explanation:
			'Every variable must be assigned in the end, and the order does not matter. This cuts the leaves from n! · dⁿ to dⁿ.',
		section: '#searching-for-a-csp-solution'
	},
	{
		id: 't08-q2',
		type: 'order',
		prompt: 'Put the steps of BACKTRACK in order.',
		options: [
			'If the assignment is complete, return it',
			'Select an unassigned variable',
			'For each consistent value, add it and run inference',
			'Call BACKTRACK recursively',
			'If it fails, remove the value and try the next one'
		],
		answer: [0, 1, 2, 3, 4],
		explanation:
			'BACKTRACK checks for a complete assignment, picks a variable, tries each consistent value with inference, recurses, and undoes the value on failure.',
		section: '#the-backtracking-algorithm'
	},
	{
		id: 't08-q3',
		type: 'numeric',
		prompt:
			'In 4-queens, with Qi the row of the queen in column i and values tried in order 1 to 4, what is Q1 in the first solution found?',
		answer: 2,
		explanation:
			'Every branch under Q1 = 1 is a dead end. The search backtracks to Q1 = 2 and finds Q1 = 2, Q2 = 4, Q3 = 1, Q4 = 3.',
		section: '#worked-example-4-queens'
	},
	{
		id: 't08-q4',
		type: 'single',
		prompt: 'After WA = red and NT = green, which variable does MRV choose next?',
		options: ['Q', 'SA', 'NSW', 'T'],
		answer: 1,
		explanation: 'SA borders both WA and NT, so it has only one legal value left, blue.',
		section: '#minimum-remaining-values-heuristic'
	},
	{
		id: 't08-q5',
		type: 'single',
		prompt: 'Which heuristic picks SA as the first variable to colour in the Australia map?',
		options: [
			'Minimum remaining values',
			'Least-constraining value',
			'Degree heuristic',
			'Min-conflicts'
		],
		answer: 2,
		explanation:
			'At the start every region has three values, so MRV ties. SA is in the most constraints (degree 5), so the degree heuristic picks it.',
		section: '#degree-heuristic'
	},
	{
		id: 't08-q6',
		type: 'single',
		prompt: 'Why is variable ordering "fail-first" while value ordering is "fail-last"?',
		options: [
			'Every variable must be assigned, but only one value per variable needs to work',
			'Values are cheaper to check than variables',
			'Fail-first only works on trees',
			'Value ordering does not affect the search'
		],
		answer: 0,
		explanation:
			'Choosing the variable most likely to fail prunes the tree early. For values we only need one that works, so we try the most likely first.',
		section: '#least-constraining-value-heuristic'
	},
	{
		id: 't08-q7',
		type: 'single',
		prompt:
			'With forward checking, after WA = red, Q = green and V = blue, which domain is wiped out?',
		options: ['NT', 'NSW', 'SA', 'T'],
		answer: 2,
		explanation:
			'WA removes red from SA, Q removes green, and V removes blue. SA has no values left, so the search backtracks.',
		section: '#worked-example-forward-checking-on-australia'
	},
	{
		id: 't08-q8',
		type: 'multiple',
		prompt: 'Which statements about MAC are true?',
		options: [
			'It runs AC-3 after each assignment, starting with the arcs into the assigned variable',
			'It is strictly more powerful than forward checking',
			'It notices that NT and SA cannot both be blue after WA = red and Q = green',
			'It never needs to backtrack'
		],
		answer: [0, 1, 2],
		explanation:
			'MAC propagates further than forward checking and catches more failures, but it can still reach dead ends and backtrack.',
		section: '#maintaining-arc-consistency-mac'
	},
	{
		id: 't08-q9',
		type: 'single',
		prompt:
			'With order Q, NSW, V, T, SA and the assignment Q = red, NSW = green, V = blue, T = red, SA has no value. Where does backjumping go?',
		options: ['T', 'V', 'NSW', 'Q'],
		answer: 1,
		explanation:
			'The conflict set of SA is {Q, NSW, V}. Backjumping goes to the most recent of these, V, skipping T.',
		section: '#backjumping-and-conflict-sets'
	},
	{
		id: 't08-q10',
		type: 'single',
		prompt:
			'In conflict-directed backjumping, when Xⱼ fails and the search jumps back to Xᵢ, how is conf(Xᵢ) updated?',
		options: [
			'conf(Xᵢ) ← conf(Xⱼ)',
			'conf(Xᵢ) ← conf(Xᵢ) ∪ conf(Xⱼ) − {Xᵢ}',
			'conf(Xᵢ) ← conf(Xᵢ) ∩ conf(Xⱼ)',
			'conf(Xᵢ) is emptied'
		],
		answer: 1,
		explanation:
			'Xᵢ absorbs the conflict set of Xⱼ, minus itself, so it knows which earlier variables are to blame for everything below it.',
		section: '#conflict-directed-backjumping'
	}
];
