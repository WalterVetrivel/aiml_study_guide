import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't03-q1',
		type: 'order',
		prompt: 'Put the four steps of a problem-solving agent in order.',
		options: ['Search', 'Goal formulation', 'Execution', 'Problem formulation'],
		answer: [1, 3, 0, 2],
		explanation:
			'The agent decides the goal, formulates the problem, searches for a solution and then executes it.',
		section: '#problem-solving-agents'
	},
	{
		id: 't03-q2',
		type: 'multiple',
		prompt: 'Which components define the state space?',
		options: ['Initial state', 'Actions', 'Transition model', 'Goal test', 'Path cost'],
		answer: [0, 1, 2],
		explanation:
			'The state space is all states that can be reached from the initial state. The actions and the transition model decide what can be reached.',
		section: '#well-defined-problems-and-solutions'
	},
	{
		id: 't03-q3',
		type: 'single',
		prompt: 'In a search problem, what does RESULT(s, a) give?',
		options: [
			'The cost of action a',
			'All actions in state s',
			'The new state after doing action a in state s',
			'Whether s is a goal'
		],
		answer: 2,
		explanation: 'RESULT is the transition model. It gives the successor state.',
		section: '#well-defined-problems-and-solutions'
	},
	{
		id: 't03-q4',
		type: 'numeric',
		prompt: 'How many states does the vacuum world with two squares have?',
		answer: 8,
		explanation:
			'There are 2 positions for the agent, and each of the 2 squares is clean or dirty: 2 × 2 × 2 = 8.',
		section: '#toy-problem-the-vacuum-world'
	},
	{
		id: 't03-q5',
		type: 'single',
		prompt: 'What do the actions move in the 8-puzzle?',
		options: ['Any tile to any place', 'The blank space', 'A whole row', 'Two tiles at once'],
		answer: 1,
		explanation: 'The actions move the blank Left, Right, Up or Down.',
		section: '#toy-problem-the-8-puzzle'
	},
	{
		id: 't03-q6',
		type: 'single',
		prompt:
			'The state is (3, 2): 3 litres in the 3-litre jug and 2 litres in the 5-litre jug. You pour the 3-litre jug into the 5-litre jug. What is the new state?',
		options: ['(0, 5)', '(0, 2)', '(1, 5)', '(3, 5)'],
		answer: 0,
		explanation: 'The 5-litre jug has space for 3 more litres. So all 3 litres go in: (0, 5).',
		section: '#toy-problem-the-water-jug-problem'
	},
	{
		id: 't03-q7',
		type: 'single',
		prompt: 'In graph search, what does the explored set do?',
		options: [
			'Stores nodes that are already expanded, so they are not expanded again',
			'Stores the goal states',
			'Stores the cost of each action',
			'Stores nodes waiting to be expanded'
		],
		answer: 0,
		explanation:
			'The explored set (closed list) holds expanded nodes. The frontier (open list) holds the nodes that are waiting.',
		section: '#searching-for-solutions'
	},
	{
		id: 't03-q8',
		type: 'single',
		prompt: 'Which queue does depth-first search use?',
		options: ['Stack (LIFO)', 'FIFO queue', 'Priority queue', 'No queue'],
		answer: 0,
		explanation: 'A stack gives the newest node first, so the search goes deeper.',
		section: '#the-frontier-as-a-queue'
	},
	{
		id: 't03-q9',
		type: 'single',
		prompt: 'An algorithm always finds a solution if one exists. What is this property called?',
		options: ['Optimality', 'Completeness', 'Time complexity', 'Abstraction'],
		answer: 1,
		explanation:
			'Completeness is about finding a solution. Optimality is about finding the one with the lowest path cost.',
		section: '#measuring-problem-solving-performance'
	},
	{
		id: 't03-q10',
		type: 'single',
		prompt: 'Which of these is a real-world problem?',
		options: ['8-queens', 'Vacuum world', 'VLSI layout', '8-puzzle'],
		answer: 2,
		explanation: 'VLSI layout is a real-world problem. The others are toy problems.',
		section: '#toy-problems-and-real-world-problems'
	},
	{
		id: 't03-q11',
		type: 'numeric',
		prompt:
			'Three missionaries and three cannibals must cross a river in a boat for one or two people. Cannibals must never be more than the missionaries on a bank. What is the smallest number of crossings?',
		answer: 11,
		explanation:
			'The shortest solution has 11 crossings. The boat must come back after each trip to the right bank, except the last one.',
		section: '#worked-example-crossing-the-river'
	},
	{
		id: 't03-q12',
		type: 'numeric',
		prompt:
			'You have empty jugs of 3 litres and 5 litres. In each step, you fill a jug, empty a jug or pour one jug into the other. What is the smallest number of steps to get 4 litres in the 5-litre jug?',
		answer: 6,
		explanation: '(0, 0) → (0, 5) → (3, 2) → (0, 2) → (2, 0) → (2, 5) → (3, 4). This is 6 steps.',
		section: '#worked-example-measuring-4-litres'
	},
	{
		id: 't03-q13',
		type: 'single',
		prompt: 'How many states of the 8-puzzle can be reached from a given start state?',
		options: ['8! = 40,320', '9! ÷ 2 = 181,440', '9! = 362,880', '2⁹ = 512'],
		answer: 1,
		explanation: 'Only half of the 9! = 362,880 arrangements can be reached. 9! ÷ 2 = 181,440.',
		section: '#toy-problem-the-8-puzzle'
	}
];
