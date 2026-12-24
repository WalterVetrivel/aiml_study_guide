import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't08-q1',
		type: 'single',
		prompt: 'Backtracking search is a special form of which search?',
		options: ['Breadth-first search', 'Depth-first search', 'A* search', 'Bidirectional search'],
		answer: 1,
		explanation:
			'It goes deeper by giving a value to one variable at a time, and goes back when no value fits.',
		section: '#searching-for-a-csp-solution'
	},
	{
		id: 't08-q2',
		type: 'order',
		prompt: 'Put the steps of backtracking search in order.',
		options: [
			'Choose a variable that has no value',
			'Try a value from its domain',
			'Check the constraints',
			'Go to the next variable, or backtrack'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'Choose a variable, try a value, check the constraints, and then continue or go back.',
		section: '#the-backtracking-algorithm'
	},
	{
		id: 't08-q3',
		type: 'numeric',
		prompt: 'In 4-queens, the search first tries Q1 = 1. What is the value of Q1 in the solution?',
		answer: 2,
		explanation: 'Q1 = 1 leads only to dead ends. The solution is Q1 = 2, Q2 = 4, Q3 = 1, Q4 = 3.',
		section: '#worked-example-4-queens'
	},
	{
		id: 't08-q4',
		type: 'single',
		prompt: 'Which variable does MRV choose?',
		options: [
			'The variable with the most values left',
			'The variable with the fewest values left',
			'The first variable in the list',
			'A random variable'
		],
		answer: 1,
		explanation: 'MRV means minimum remaining values. It helps to find failures early.',
		section: '#minimum-remaining-values-heuristic'
	},
	{
		id: 't08-q5',
		type: 'single',
		prompt:
			'In the map of Australia, WA = red and NT = green. The colours are red, green and blue. Which region does MRV choose next?',
		options: ['Q', 'SA', 'NSW', 'T'],
		answer: 1,
		explanation: 'SA touches WA and NT, so only blue is left.',
		section: '#minimum-remaining-values-heuristic'
	},
	{
		id: 't08-q6',
		type: 'single',
		prompt: 'What does forward checking do after a variable gets a value?',
		options: [
			'It removes values that do not fit from connected variables',
			'It assigns all other variables',
			'It goes back to the first variable',
			'It adds new constraints'
		],
		answer: 0,
		explanation: 'It looks ahead at the unassigned variables that are connected to it.',
		section: '#forward-checking'
	},
	{
		id: 't08-q7',
		type: 'single',
		prompt: 'What is a domain wipe-out (DWO)?',
		options: [
			'All variables have values',
			'A variable has no values left',
			'A constraint is removed',
			'The search is complete'
		],
		answer: 1,
		explanation: 'If a variable has no values left, the search must backtrack.',
		section: '#forward-checking'
	},
	{
		id: 't08-q8',
		type: 'single',
		prompt: 'In 4-queens, Q1 = 1 and Q2 = 3. Which variable has a domain wipe-out?',
		options: ['Q1', 'Q2', 'Q3', 'Q4'],
		answer: 2,
		explanation: 'Q3 has no safe row, so the search tries Q2 = 4.',
		section: '#forward-checking-example-2-4-queens'
	},
	{
		id: 't08-q9',
		type: 'single',
		prompt:
			'Regions are coloured in the order Q, NSW, V, T, SA. SA has no colour left, and its conflict set is {Q, NSW, V}. Where does back-jumping go?',
		options: ['T', 'V', 'NSW', 'Q'],
		answer: 1,
		explanation: 'It goes to the most recent variable in the conflict set. This is V. It skips T.',
		section: '#back-jumping'
	},
	{
		id: 't08-q10',
		type: 'multiple',
		prompt: 'Which statements about searching a CSP are true?',
		options: [
			'Forward checking is often faster than plain backtracking',
			'Arc consistency finds more failures than forward checking',
			'Plain backtracking always finds failures early',
			'MRV works well with forward checking'
		],
		answer: [0, 1, 3],
		explanation:
			'Plain backtracking finds some failures late. The other methods find them earlier.',
		section: '#constraint-propagation'
	},
	{
		id: 't08-q11',
		type: 'single',
		prompt:
			'You colour the map of Australia. Every region has three colours left. Which region does the degree heuristic choose first?',
		options: ['T', 'SA', 'WA', 'Q'],
		answer: 1,
		explanation: 'SA touches five other regions, more than any other region.',
		section: '#other-ordering-heuristics'
	},
	{
		id: 't08-q12',
		type: 'numeric',
		prompt:
			'In 4-queens, one solution is [2, 4, 1, 3], where each number is the row of a queen. How many solutions are there in total?',
		answer: 2,
		explanation: 'The only other solution is its mirror image, [3, 1, 4, 2].',
		section: '#worked-example-4-queens'
	},
	{
		id: 't08-q13',
		type: 'single',
		prompt:
			'In the map of Australia, WA = red and Q = green. The colours are red, green and blue. Constraint propagation finds that there is no solution. Why?',
		options: [
			'T has no colour left',
			'WA and Q touch each other',
			'NT and SA both have only blue left, and they touch each other',
			'There are too many regions'
		],
		answer: 2,
		explanation:
			'NT and SA both have only blue left. They touch each other, so they cannot both be blue.',
		section: '#worked-example-constraint-propagation'
	},
	{
		id: 't08-q14',
		type: 'single',
		prompt: 'How does local search for a CSP start?',
		options: [
			'With an empty assignment',
			'With a value for every variable, which may break some constraints',
			'With the variable that has the fewest values left',
			'With the conflict set of the first variable'
		],
		answer: 1,
		explanation:
			'Local search starts with a complete assignment. Then it changes one variable at a time until no constraint is broken.',
		section: '#local-search-for-csps'
	},
	{
		id: 't08-q15',
		type: 'numeric',
		prompt:
			'In 4-queens, the queens are in rows [2, 4, 1, 1], one in each column. Min-conflicts chooses the queen in column 4. To which row does it move the queen?',
		answer: 3,
		explanation:
			'Rows 1, 2, 3 and 4 have 1, 3, 0 and 1 conflicts. Row 3 has the fewest, and the board is solved.',
		section: '#worked-example-4-queens-with-min-conflicts'
	}
];
