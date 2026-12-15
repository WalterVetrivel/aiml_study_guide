import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't04-q1',
		type: 'single',
		prompt: 'Which data structure does breadth-first search use for its frontier?',
		options: ['LIFO stack', 'FIFO queue', 'Priority queue ordered by g(n)', 'Hash table'],
		answer: 1,
		explanation: 'A FIFO queue removes the oldest, and so the shallowest, node first.',
		section: '#breadth-first-search'
	},
	{
		id: 't04-q2',
		type: 'order',
		prompt:
			'In the tree with root S (children A, B; A has C, D; B has G, H), put the first five nodes BFS visits in order.',
		options: ['A', 'S', 'C', 'B', 'D'],
		answer: [1, 0, 3, 2, 4],
		explanation: 'BFS goes level by level, left to right: S, then A and B, then C and D.',
		section: '#worked-example-2-a-tree-level-by-level'
	},
	{
		id: 't04-q3',
		type: 'single',
		prompt: 'When is breadth-first search optimal?',
		options: [
			'Always',
			'When the path cost is a non-decreasing function of depth, such as equal step costs',
			'Only on trees',
			'Never'
		],
		answer: 1,
		explanation:
			'BFS finds the shallowest goal. That is the cheapest only if deeper paths never cost less, for example when every step costs the same.',
		section: '#properties-of-bfs'
	},
	{
		id: 't04-q4',
		type: 'single',
		prompt:
			'Why does uniform-cost search apply the goal test when a node is expanded, not when it is generated?',
		options: [
			'To save memory',
			'Because the first goal generated may be on a costly path; a cheaper path may still be found',
			'Because it uses a stack',
			'To make it complete'
		],
		answer: 1,
		explanation:
			'In the Sibiu example, Bucharest is first generated with cost 310, but a cheaper path of cost 278 is found later.',
		section: '#worked-example-sibiu-to-bucharest'
	},
	{
		id: 't04-q5',
		type: 'numeric',
		prompt:
			'In the Sibiu to Bucharest example, what is the cost of the path that uniform-cost search returns?',
		answer: 278,
		explanation: 'Sibiu → Rimnicu Vilcea → Pitesti → Bucharest: 80 + 97 + 101 = 278.',
		section: '#worked-example-sibiu-to-bucharest'
	},
	{
		id: 't04-q6',
		type: 'single',
		prompt: 'What is the space complexity of tree-search depth-first search?',
		options: ['O(b^d)', 'O(b^m)', 'O(bm)', 'O(d)'],
		answer: 2,
		explanation:
			'DFS stores a single path from the root plus the unexpanded siblings of each node on it: about b nodes at each of m levels.',
		section: '#properties-of-dfs'
	},
	{
		id: 't04-q7',
		type: 'multiple',
		prompt: 'Which statements about depth-first search are true?',
		options: [
			'It uses a LIFO stack',
			'It is always optimal',
			'It can get stuck down an infinite path',
			'It uses much less memory than BFS',
			'It always finds the shallowest goal'
		],
		answer: [0, 2, 3],
		explanation:
			'DFS uses a stack and little memory, but it can follow an infinite path and may return a deep, costly goal.',
		section: '#depth-first-search'
	},
	{
		id: 't04-q8',
		type: 'single',
		prompt:
			'Depth-limited search with l = 2 is run on a tree whose only goal is at depth 3. What does it return?',
		options: ['The goal', 'failure', 'cutoff', 'An infinite loop'],
		answer: 2,
		explanation:
			'The goal is below the limit, so the search stops at depth 2 and reports cutoff: no solution within the limit.',
		section: '#worked-example-the-tree-with-l--2-and-l--3'
	},
	{
		id: 't04-q9',
		type: 'single',
		prompt: 'What is the diameter of a state space used for?',
		options: [
			'Choosing the heuristic',
			'Setting a good depth limit for depth-limited search',
			'Measuring the branching factor',
			'Ordering a priority queue'
		],
		answer: 1,
		explanation:
			'Any state can be reached from any other within the diameter, so it is a safe and small depth limit. For Romania it is 9.',
		section: '#depth-limited-search'
	},
	{
		id: 't04-q10',
		type: 'single',
		prompt:
			'Which uninformed method is preferred when the search space is large and the solution depth is unknown?',
		options: [
			'Breadth-first search',
			'Depth-first search',
			'Iterative deepening search',
			'Bidirectional search'
		],
		answer: 2,
		explanation:
			'Iterative deepening is complete and optimal for equal step costs like BFS, but needs only O(bd) memory like DFS.',
		section: '#iterative-deepening-depth-first-search'
	}
];
