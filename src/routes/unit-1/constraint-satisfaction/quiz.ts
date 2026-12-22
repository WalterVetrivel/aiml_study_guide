import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't07-q1',
		type: 'multiple',
		prompt: 'Which three components define a CSP?',
		options: ['Variables', 'A heuristic function', 'Domains', 'Constraints', 'A path cost'],
		answer: [0, 2, 3],
		explanation: 'A CSP is (X, D, C): variables, domains and constraints.',
		section: '#constraint-satisfaction-problems'
	},
	{
		id: 't07-q2',
		type: 'single',
		prompt: 'What is a solution to a CSP?',
		options: [
			'Any partial assignment',
			'A complete assignment that breaks one constraint',
			'An assignment that is complete and consistent',
			'An empty assignment'
		],
		answer: 2,
		explanation:
			'Complete means every variable has a value. Consistent means no constraint is broken.',
		section: '#constraint-satisfaction-problems'
	},
	{
		id: 't07-q3',
		type: 'numeric',
		prompt: 'In the map colouring problem, how many regions share a border with SA?',
		answer: 5,
		explanation: 'SA touches WA, NT, Q, NSW and V.',
		section: '#example-map-colouring'
	},
	{
		id: 't07-q4',
		type: 'single',
		prompt: 'What do the edges of a constraint graph show?',
		options: ['Variables', 'Constraints between two variables', 'Possible values', 'Solutions'],
		answer: 1,
		explanation:
			'The nodes are variables. An edge joins two variables that have a constraint between them.',
		section: '#example-map-colouring'
	},
	{
		id: 't07-q5',
		type: 'single',
		prompt: '“ML cannot be at 9” is which type of constraint?',
		options: ['Unary', 'Binary', 'Higher-order', 'All-diff'],
		answer: 0,
		explanation: 'It is about only one variable, ML.',
		section: '#types-of-constraints'
	},
	{
		id: 't07-q6',
		type: 'numeric',
		prompt: 'In TO + GO = OUT, what digit is G?',
		answer: 8,
		explanation: 'O = 1, T = 2, G = 8 and U = 0. Check: 21 + 81 = 102.',
		section: '#worked-example-to--go--out'
	},
	{
		id: 't07-q7',
		type: 'single',
		prompt: 'What is the purpose of inference in a CSP?',
		options: [
			'To add more variables',
			'To reduce the search space',
			'To make the domains larger',
			'To remove all constraints'
		],
		answer: 1,
		explanation: 'Inference removes values that can never be part of a solution.',
		section: '#inference-in-csps-constraint-propagation'
	},
	{
		id: 't07-q8',
		type: 'single',
		prompt:
			'The constraint is X > Y. The domains are X = {1, 5, 11} and Y = {3, 8, 15}. What is left in X after arc consistency?',
		options: ['{1, 5, 11}', '{5, 11}', '{11}', '{1}'],
		answer: 1,
		explanation: 'X = 1 is not greater than any value of Y, so it is removed.',
		section: '#arc-consistency'
	},
	{
		id: 't07-q9',
		type: 'single',
		prompt: 'In AC-3, a domain becomes empty. What does this mean?',
		options: [
			'The solution is found',
			'The problem has no solution',
			'More variables are needed',
			'The queue is empty'
		],
		answer: 1,
		explanation: 'If a variable has no possible value, the problem cannot be solved.',
		section: '#the-ac-3-algorithm'
	},
	{
		id: 't07-q10',
		type: 'multiple',
		prompt: 'Which of these are applications of CSPs?',
		options: [
			'Timetable scheduling',
			'Resource allocation',
			'Checking circuit designs',
			'Playing music'
		],
		answer: [0, 1, 2],
		explanation: 'CSPs are used where many rules must be satisfied at the same time.',
		section: '#applications-of-csps'
	}
];
