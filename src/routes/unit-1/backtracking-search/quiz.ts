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
		prompt: 'WA = red and NT = green. Which region does MRV choose next?',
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
		section: '#worked-example-forward-checking-on-4-queens'
	},
	{
		id: 't08-q9',
		type: 'single',
		prompt:
			'The order is Q, NSW, V, T, SA. SA has no colour left, and its conflict set is {Q, NSW, V}. Where does back-jumping go?',
		options: ['T', 'V', 'NSW', 'Q'],
		answer: 1,
		explanation: 'It goes to the most recent variable in the conflict set. This is V. It skips T.',
		section: '#back-jumping'
	},
	{
		id: 't08-q10',
		type: 'multiple',
		prompt: 'Which statements are true?',
		options: [
			'Forward checking is often faster than plain backtracking',
			'Arc consistency finds more failures than forward checking',
			'Plain backtracking always finds failures early',
			'MRV works well with forward checking'
		],
		answer: [0, 1, 3],
		explanation:
			'Plain backtracking finds some failures late. The other methods find them earlier.',
		section: '#stronger-checking-with-arc-consistency'
	}
];
