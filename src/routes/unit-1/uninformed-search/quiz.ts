import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't04-q1',
		type: 'single',
		prompt: 'Which data structure does BFS use?',
		options: ['Stack', 'FIFO queue', 'Priority queue', 'Hash table'],
		answer: 1,
		explanation: 'A FIFO queue gives the oldest node first. So BFS goes level by level.',
		section: '#breadth-first-search'
	},
	{
		id: 't04-q2',
		type: 'order',
		prompt:
			'The root S has children A and B. A has children C and D. Put the first five nodes that BFS visits in order.',
		options: ['A', 'S', 'C', 'B', 'D'],
		answer: [1, 0, 3, 2, 4],
		explanation: 'BFS visits S, then A and B, then C and D.',
		section: '#worked-example-2-a-tree-level-by-level'
	},
	{
		id: 't04-q3',
		type: 'single',
		prompt: 'When is BFS optimal?',
		options: [
			'Always',
			'When all actions have the same cost',
			'Only when there is one goal',
			'Never'
		],
		answer: 1,
		explanation:
			'BFS finds the solution with the fewest steps. If all steps cost the same, this is also the cheapest.',
		section: '#properties-of-bfs'
	},
	{
		id: 't04-q4',
		type: 'single',
		prompt: 'What does DFS do when it reaches a dead end?',
		options: [
			'It stops and returns failure',
			'It starts again from the root',
			'It backtracks to the last node with unvisited successors',
			'It changes to BFS'
		],
		answer: 2,
		explanation: 'Going back to try another path is called backtracking.',
		section: '#depth-first-search'
	},
	{
		id: 't04-q5',
		type: 'multiple',
		prompt: 'Which statements about DFS are true?',
		options: [
			'It uses a stack',
			'It is always optimal',
			'It can get stuck in an infinite loop',
			'It needs less memory than BFS',
			'It always finds the nearest goal'
		],
		answer: [0, 2, 3],
		explanation:
			'DFS uses a stack and little memory. But it can loop for ever, and it may find a deep goal first.',
		section: '#properties-of-dfs'
	},
	{
		id: 't04-q6',
		type: 'single',
		prompt: 'What is the space complexity of DFS?',
		options: ['O(b^d)', 'O(b^m)', 'O(bm)', 'O(V + E)'],
		answer: 2,
		explanation: 'DFS stores only one path and the unexpanded nodes next to it.',
		section: '#properties-of-dfs'
	},
	{
		id: 't04-q7',
		type: 'single',
		prompt:
			'The goal is at depth 3. Depth-limited search runs with limit l = 2. What does it return?',
		options: ['The goal', 'Failure', 'Cutoff', 'It never stops'],
		answer: 2,
		explanation: 'Cutoff means there is no solution within the limit, but there may be one deeper.',
		section: '#depth-limited-search'
	},
	{
		id: 't04-q8',
		type: 'single',
		prompt: 'Which node does uniform-cost search expand first?',
		options: [
			'The deepest node',
			'The node with the lowest path cost g(n)',
			'The oldest node',
			'The node with the lowest h(n)'
		],
		answer: 1,
		explanation: 'It uses a priority queue ordered by path cost.',
		section: '#uniform-cost-search'
	},
	{
		id: 't04-q9',
		type: 'numeric',
		prompt: 'What is the cost of the path that uniform-cost search finds from Sibiu to Bucharest?',
		answer: 278,
		explanation: 'Sibiu → Rimnicu Vilcea → Pitesti → Bucharest: 80 + 97 + 101 = 278.',
		section: '#uniform-cost-search'
	},
	{
		id: 't04-q10',
		type: 'single',
		prompt:
			'The search space is large and we do not know the depth of the solution. Which uninformed method is best?',
		options: [
			'Breadth-first search',
			'Depth-first search',
			'Iterative deepening search',
			'Depth-limited search'
		],
		answer: 2,
		explanation: 'It is complete like BFS and needs little memory like DFS.',
		section: '#iterative-deepening-search'
	}
];
