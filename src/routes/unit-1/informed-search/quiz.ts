import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't05-q1',
		type: 'single',
		prompt: 'What does h(n) mean?',
		options: [
			'The actual cost from the start to n',
			'The estimated cost from n to the goal',
			'The number of successors of n',
			'The depth of n'
		],
		answer: 1,
		explanation: 'h(n) is the heuristic: an estimate of the cost from n to the goal.',
		section: '#informed-heuristic-search-strategies'
	},
	{
		id: 't05-q2',
		type: 'single',
		prompt: 'Which evaluation function does greedy best-first search use?',
		options: ['f(n) = g(n)', 'f(n) = h(n)', 'f(n) = g(n) + h(n)', 'f(n) = g(n) − h(n)'],
		answer: 1,
		explanation: 'It uses only the estimated cost to the goal.',
		section: '#greedy-best-first-search'
	},
	{
		id: 't05-q3',
		type: 'numeric',
		prompt:
			'In the graph from P to S, what is the cost of the path that greedy best-first search finds?',
		answer: 11,
		explanation: 'P → C → U → S costs 4 + 3 + 4 = 11. The path P → R → E → S costs only 10.',
		section: '#worked-example-from-p-to-s'
	},
	{
		id: 't05-q4',
		type: 'multiple',
		prompt: 'Which statements about greedy best-first search are true?',
		options: [
			'It is optimal',
			'It ignores the cost of the edges',
			'It may not find a solution',
			'It depends on the quality of the heuristic'
		],
		answer: [1, 2, 3],
		explanation: 'Greedy search uses only h(n). It is not optimal and not complete.',
		section: '#advantages-and-disadvantages'
	},
	{
		id: 't05-q5',
		type: 'numeric',
		prompt: 'For Sibiu, g = 140 and h = 253. What is f in A* search?',
		answer: 393,
		explanation: 'f = g + h = 140 + 253 = 393.',
		section: '#worked-example-2-arad-to-bucharest'
	},
	{
		id: 't05-q6',
		type: 'single',
		prompt: 'When does A* stop?',
		options: [
			'When the goal is added to the open list',
			'When the goal is removed from the open list',
			'When the closed list is full',
			'When h(n) is 0 for any node'
		],
		answer: 1,
		explanation: 'When the goal is only added, a cheaper path may still be found.',
		section: '#a-search'
	},
	{
		id: 't05-q7',
		type: 'numeric',
		prompt: 'In the graph from S to G, what is the cost of the path that A* finds?',
		answer: 23,
		explanation: 'S → A → D → F → G costs 4 + 5 + 1 + 13 = 23.',
		section: '#worked-example-1-from-s-to-g'
	},
	{
		id: 't05-q8',
		type: 'single',
		prompt: 'When is a heuristic admissible?',
		options: [
			'When it never underestimates the real cost',
			'When it never overestimates the real cost',
			'When it is always 0',
			'When it is always equal to g(n)'
		],
		answer: 1,
		explanation: 'An admissible heuristic is never more than the real cost to the goal.',
		section: '#when-is-a-optimal'
	},
	{
		id: 't05-q9',
		type: 'single',
		prompt: 'What is the main disadvantage of A*?',
		options: [
			'It ignores edge costs',
			'It needs a lot of memory',
			'It cannot use a heuristic',
			'It is never optimal'
		],
		answer: 1,
		explanation: 'A* keeps all generated nodes in memory.',
		section: '#properties-of-a'
	},
	{
		id: 't05-q10',
		type: 'numeric',
		prompt: 'What is h2 (Manhattan distance) for the 8-puzzle start state on this page?',
		answer: 18,
		explanation: '3 + 1 + 2 + 2 + 2 + 3 + 3 + 2 = 18.',
		section: '#worked-example-computing-h1-and-h2'
	}
];
