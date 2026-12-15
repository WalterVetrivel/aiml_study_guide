import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't07-q1',
		type: 'multiple',
		prompt: 'Which are the three components that define a CSP?',
		options: [
			'A set of variables X',
			'A heuristic function h',
			'A set of domains D',
			'A set of constraints C',
			'A path cost g'
		],
		answer: [0, 2, 3],
		explanation:
			'A CSP is defined by X (variables), D (domains) and C (constraints). Heuristics and path costs belong to ordinary search.',
		section: '#constraint-satisfaction-problems'
	},
	{
		id: 't07-q2',
		type: 'single',
		prompt: 'What is a solution to a CSP?',
		options: [
			'Any partial assignment',
			'A complete assignment, even if it breaks a constraint',
			'A consistent, complete assignment',
			'A consistent assignment to at least one variable'
		],
		answer: 2,
		explanation:
			'A solution gives every variable a value (complete) and violates no constraint (consistent).',
		section: '#constraint-satisfaction-problems'
	},
	{
		id: 't07-q3',
		type: 'single',
		prompt: 'In the constraint graph for the Australia map, how many neighbours does SA have?',
		options: ['3', '4', '5', '6'],
		answer: 2,
		explanation: 'SA borders WA, NT, Q, NSW and V, so it has 5 neighbours.',
		section: '#example-map-colouring'
	},
	{
		id: 't07-q4',
		type: 'single',
		prompt:
			'In the timetable example, the constraint "the ML teacher is busy at 9" is which kind of constraint?',
		options: ['Unary', 'Binary', 'Global', 'Precedence'],
		answer: 0,
		explanation:
			'It restricts the value of a single variable, ML, so it is a unary constraint. Node consistency removes 9 from D(ML).',
		section: '#example-timetable-scheduling'
	},
	{
		id: 't07-q5',
		type: 'single',
		prompt: 'In TWO + TWO = FOUR, why are the carry digits C₁₀, C₁₀₀ and C₁₀₀₀ added as variables?',
		options: [
			'To make the domains smaller',
			'They are auxiliary variables that let each column be written as its own constraint',
			'They replace the Alldiff constraint',
			'They are needed only when the puzzle has no solution'
		],
		answer: 1,
		explanation:
			'The carries link one column to the next, so each column becomes a constraint such as O + O = R + 10 · C₁₀.',
		section: '#formulation-two--two--four'
	},
	{
		id: 't07-q6',
		type: 'numeric',
		prompt: 'In SEND + MORE = MONEY, what digit is E?',
		answer: 5,
		explanation:
			'The column reasoning gives M = 1, O = 0, S = 9, R = 8, and then E = 5, N = 6, D = 7, Y = 2: 9567 + 1085 = 10652.',
		section: '#worked-example-send--more--money'
	},
	{
		id: 't07-q7',
		type: 'single',
		prompt:
			'For the constraint Y = X² with X and Y digits, what does making X arc-consistent with Y leave in D(X)?',
		options: ['{0, 1, 4, 9}', '{0, 1, 2, 3}', '{1, 2, 3}', '{0, 1, 2, 3, 4, 5, 6, 7, 8, 9}'],
		answer: 1,
		explanation:
			'Only 0, 1, 2 and 3 have squares that are digits. {0, 1, 4, 9} is the result for Y.',
		section: '#arc-consistency'
	},
	{
		id: 't07-q8',
		type: 'order',
		prompt: 'Put the steps of one AC-3 iteration in order.',
		options: [
			'Pop an arc (Xᵢ, Xⱼ) from the queue',
			'Revise Dᵢ, deleting values with no support in Dⱼ',
			'If Dᵢ is empty, return false',
			'If Dᵢ shrank, add each arc (Xₖ, Xᵢ) back to the queue'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'AC-3 pops an arc, revises the domain, fails on an empty domain, and otherwise re-queues the arcs pointing at the changed variable.',
		section: '#the-ac-3-algorithm'
	},
	{
		id: 't07-q9',
		type: 'single',
		prompt:
			'What is the worst-case time complexity of AC-3 with c arcs and domains of size at most d?',
		options: ['O(c · d)', 'O(c · d²)', 'O(c · d³)', 'O(dⁿ)'],
		answer: 2,
		explanation:
			'Each arc can be re-queued at most d times, and checking an arc takes O(d²), giving O(cd³).',
		section: '#complexity-of-ac-3'
	},
	{
		id: 't07-q10',
		type: 'single',
		prompt:
			'Australia with only two colours is arc-consistent but has no solution. Which kind of consistency detects this?',
		options: ['Node consistency', 'Arc consistency', 'Path consistency', 'None, only search can'],
		answer: 2,
		explanation:
			'Making {WA, SA} path-consistent with respect to NT removes every assignment, because NT cannot differ from both of two colours. The Alldiff check on WA, NT and SA also catches it.',
		section: '#path-consistency'
	}
];
