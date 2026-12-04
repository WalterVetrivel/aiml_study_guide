import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 'q1',
		type: 'single',
		prompt: 'Which data structure does breadth-first search use for its frontier?',
		options: [
			'A stack (last in, first out)',
			'A queue (first in, first out)',
			'A priority queue ordered by cost'
		],
		answer: 1,
		explanation:
			'BFS always expands the oldest node first, so it uses a first-in, first-out queue.',
		section: '#figures-and-step-through'
	},
	{
		id: 'q2',
		type: 'multiple',
		prompt: 'Which of these appear on every topic page?',
		options: ['Key points', 'A quiz', 'Exam answer outlines', 'Textbook references'],
		answer: [0, 1, 3],
		explanation: 'Exam answer outlines live in the question bank, not on topic pages.'
	},
	{
		id: 'q3',
		type: 'numeric',
		prompt: 'A heuristic gives h(n) = 7 and the path cost so far is g(n) = 5. What is f(n) for A*?',
		answer: 12,
		explanation: 'A* uses f(n) = g(n) + h(n), so f(n) = 5 + 7 = 12.',
		section: '#formulas'
	},
	{
		id: 'q4',
		type: 'order',
		prompt: 'Put the steps of one breadth-first search iteration in order.',
		options: [
			'Remove the oldest node from the frontier',
			'Check if it is the goal',
			'Add its unexplored neighbours to the back of the queue'
		],
		answer: [0, 1, 2],
		explanation:
			'BFS takes the oldest node, tests it, then adds its children to the back of the queue.'
	}
];
