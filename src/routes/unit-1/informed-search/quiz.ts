import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't05-q1',
		type: 'single',
		prompt: 'Which evaluation function does greedy best-first search use?',
		options: ['f(n) = g(n)', 'f(n) = h(n)', 'f(n) = g(n) + h(n)', 'f(n) = g(n) − h(n)'],
		answer: 1,
		explanation:
			'Greedy search looks only at the estimated cost to the goal and ignores the cost so far.',
		section: '#greedy-best-first-search'
	},
	{
		id: 't05-q2',
		type: 'numeric',
		prompt:
			'What is the cost in km of the route that greedy best-first search finds from Arad to Bucharest?',
		answer: 450,
		explanation:
			'Arad → Sibiu → Fagaras → Bucharest = 140 + 99 + 211 = 450 km. The optimal route is 418 km.',
		section: '#worked-example-1-arad-to-bucharest'
	},
	{
		id: 't05-q3',
		type: 'multiple',
		prompt: 'Which statements about greedy best-first search are true?',
		options: [
			'It is optimal',
			'The tree-search version can loop for ever',
			'It ignores the cost of the path so far',
			'It always expands fewer nodes than A*',
			'Its performance depends heavily on the heuristic'
		],
		answer: [1, 2, 4],
		explanation:
			'Greedy search is neither optimal nor complete (tree search can oscillate), uses only h(n) and depends on the quality of h.',
		section: '#properties-of-greedy-best-first-search'
	},
	{
		id: 't05-q4',
		type: 'single',
		prompt: 'What does f(n) = g(n) + h(n) estimate in A*?',
		options: [
			'The cost from the start to n',
			'The cost from n to the goal',
			'The cost of the cheapest solution that passes through n',
			'The number of nodes left to expand'
		],
		answer: 2,
		explanation:
			'g(n) is the cost so far and h(n) the estimated cost to go, so together they estimate the whole path through n.',
		section: '#a-search'
	},
	{
		id: 't05-q5',
		type: 'numeric',
		prompt: 'In A* from Arad, Sibiu has g = 140 and h = 253. What is its f value?',
		answer: 393,
		explanation: 'f = g + h = 140 + 253 = 393.',
		section: '#worked-example-1-arad-to-bucharest-1'
	},
	{
		id: 't05-q6',
		type: 'single',
		prompt:
			'Bucharest is added to the A* frontier with f = 450 while Pitesti (f = 417) is still on it. What happens next?',
		options: [
			'A* stops and returns the 450 km path',
			'A* expands Pitesti next, and finds a cheaper path to Bucharest',
			'A* discards Bucharest',
			'A* restarts with a new bound'
		],
		answer: 1,
		explanation:
			'A* only stops when a goal is selected for expansion. Pitesti has a lower f, so it is expanded and gives Bucharest with f = 418.',
		section: '#worked-example-1-arad-to-bucharest-1'
	},
	{
		id: 't05-q7',
		type: 'single',
		prompt: 'A heuristic is admissible if it',
		options: [
			'never underestimates the true cost',
			'never overestimates the true cost to reach a goal',
			'is always zero',
			'satisfies h(n) ≥ c(n, a, n′) + h(n′)'
		],
		answer: 1,
		explanation: 'Admissible heuristics are optimistic: h(n) ≤ h*(n) for every n.',
		section: '#conditions-for-optimality-admissibility'
	},
	{
		id: 't05-q8',
		type: 'single',
		prompt: 'Which condition makes the graph-search version of A* optimal?',
		options: ['h is consistent', 'h is zero', 'All step costs are equal', 'The graph is a tree'],
		answer: 0,
		explanation:
			'With a consistent heuristic, f never decreases along a path, so the first goal selected for expansion is optimal.',
		section: '#why-a-is-optimal'
	},
	{
		id: 't05-q9',
		type: 'numeric',
		prompt:
			'For the textbook 8-puzzle start state, what is h2, the sum of the Manhattan distances of the tiles?',
		answer: 18,
		explanation: '3 + 1 + 2 + 2 + 2 + 3 + 3 + 2 = 18.',
		section: '#worked-example-computing-h1-and-h2'
	},
	{
		id: 't05-q10',
		type: 'single',
		prompt: 'h2 dominates h1. What does this mean for A*?',
		options: [
			'A* with h2 may not be optimal',
			'A* with h2 never expands more nodes than with h1',
			'A* with h1 is faster',
			'Nothing: the heuristics are equivalent'
		],
		answer: 1,
		explanation:
			'Both are admissible, and h2(n) ≥ h1(n) for every n, so h2 prunes at least as much. Larger admissible heuristics are better.',
		section: '#dominance'
	}
];
