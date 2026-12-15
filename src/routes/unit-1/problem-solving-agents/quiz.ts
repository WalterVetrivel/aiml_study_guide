import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't03-q1',
		type: 'order',
		prompt: 'Put the four phases of a problem-solving agent in order.',
		options: ['Search', 'Goal formulation', 'Execution', 'Problem formulation'],
		answer: [1, 3, 0, 2],
		explanation:
			'The agent first adopts a goal, then decides which states and actions to consider, then searches for an action sequence, and finally executes it.',
		section: '#problem-solving-agents'
	},
	{
		id: 't03-q2',
		type: 'multiple',
		prompt: 'Which components together define the state space of a problem?',
		options: ['Initial state', 'Actions', 'Transition model', 'Goal test', 'Path cost'],
		answer: [0, 1, 2],
		explanation:
			'The initial state, the actions and the transition model define every state that can be reached. The goal test and path cost do not change which states exist.',
		section: '#well-defined-problems-and-solutions'
	},
	{
		id: 't03-q3',
		type: 'single',
		prompt: 'What does RESULT(s, a) return?',
		options: [
			'The cost of doing action a in state s',
			'The list of actions applicable in s',
			'The state reached by doing action a in state s',
			'Whether s is a goal'
		],
		answer: 2,
		explanation: 'RESULT is the transition model. Its output is the successor state.',
		section: '#well-defined-problems-and-solutions'
	},
	{
		id: 't03-q4',
		type: 'numeric',
		prompt: 'How many states does the two-square vacuum world have?',
		answer: 8,
		explanation:
			'The agent is in one of 2 squares, and each of the 2 squares is dirty or clean: 2 × 2 × 2 = 8.',
		section: '#toy-problem-the-vacuum-world'
	},
	{
		id: 't03-q5',
		type: 'single',
		prompt: 'In the 8-puzzle formulation, what do the actions move?',
		options: ['Any tile to any square', 'The blank space', 'A whole row', 'Two tiles at once'],
		answer: 1,
		explanation:
			'Describing actions as movements of the blank (Left, Right, Up, Down) gives at most four actions per state.',
		section: '#toy-problem-the-8-puzzle'
	},
	{
		id: 't03-q6',
		type: 'single',
		prompt:
			'Water jug problem with a 3 L and a 5 L jug. From state (3, 2), you pour the 3 L jug into the 5 L jug. What is the new state?',
		options: ['(0, 5)', '(0, 2)', '(1, 5)', '(3, 5)'],
		answer: 0,
		explanation:
			'The 5 L jug has room for 3 litres, so all 3 litres move across: (3 − 3, 2 + 3) = (0, 5).',
		section: '#toy-problem-the-water-jug-problem'
	},
	{
		id: 't03-q7',
		type: 'single',
		prompt: 'What is the difference between tree search and graph search?',
		options: [
			'Graph search uses a priority queue',
			'Graph search keeps an explored set and skips states it has already reached',
			'Tree search can only be used on trees',
			'Tree search always finds the optimal solution'
		],
		answer: 1,
		explanation:
			'Graph search remembers expanded states in the explored set, so it avoids redundant and loopy paths.',
		section: '#searching-for-solutions'
	},
	{
		id: 't03-q8',
		type: 'single',
		prompt: 'Which queue does breadth-first search use for its frontier?',
		options: ['LIFO stack', 'FIFO queue', 'Priority queue ordered by g(n)', 'No queue'],
		answer: 1,
		explanation:
			'A FIFO queue pops the oldest node first, so the shallowest nodes are expanded first.',
		section: '#infrastructure-for-search-algorithms'
	},
	{
		id: 't03-q9',
		type: 'single',
		prompt: 'In complexity analysis, what does d stand for?',
		options: [
			'The maximum branching factor',
			'The depth of the shallowest goal node',
			'The maximum length of any path',
			'The number of states'
		],
		answer: 1,
		explanation:
			'b is the branching factor, d the depth of the shallowest goal and m the maximum path length.',
		section: '#measuring-problem-solving-performance'
	},
	{
		id: 't03-q10',
		type: 'single',
		prompt: 'Which is a real-world problem rather than a toy problem?',
		options: ['8-queens', 'Vacuum world', 'VLSI layout', '8-puzzle'],
		answer: 2,
		explanation:
			'VLSI layout has no single agreed description and people care about its solutions. The others are toy problems.',
		section: '#toy-problems-and-real-world-problems'
	}
];
