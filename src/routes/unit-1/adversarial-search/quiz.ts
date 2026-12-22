import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't06-q1',
		type: 'single',
		prompt: 'What is a zero-sum game?',
		options: [
			'Both players always win',
			'If one player wins, the other loses',
			'The score is always 0 for both players',
			'The game uses dice'
		],
		answer: 1,
		explanation: 'The gain of one player is the loss of the other player.',
		section: '#games-and-adversarial-search'
	},
	{
		id: 't06-q2',
		type: 'multiple',
		prompt: 'Which of these are part of the definition of a game?',
		options: ['TERMINAL-TEST(s)', 'UTILITY(s, p)', 'PLAYER(s)', 'A heuristic h(n)', 'RESULT(s, a)'],
		answer: [0, 1, 2, 4],
		explanation: 'The six elements are S₀, PLAYER, ACTIONS, RESULT, TERMINAL-TEST and UTILITY.',
		section: '#formal-definition-of-a-game'
	},
	{
		id: 't06-q3',
		type: 'single',
		prompt: 'What value does a MIN node take?',
		options: [
			'The maximum value of its children',
			'The minimum value of its children',
			'The average value of its children',
			'The value of its first child'
		],
		answer: 1,
		explanation: 'MIN chooses the minimum value. MAX chooses the maximum value.',
		section: '#optimal-decisions-the-minimax-algorithm'
	},
	{
		id: 't06-q4',
		type: 'numeric',
		prompt:
			'MAX has three moves. They lead to MIN nodes with children (3, 12, 8), (2, 4, 6) and (14, 5, 2). What is the value of the root?',
		answer: 3,
		explanation: 'The MIN nodes have values 3, 2 and 2. MAX takes the maximum, 3.',
		section: '#worked-example-a-two-level-game-tree'
	},
	{
		id: 't06-q5',
		type: 'single',
		prompt: 'What is the time complexity of minimax?',
		options: ['O(bm)', 'O(b^m)', 'O(b^(m/2))', 'O(m)'],
		answer: 1,
		explanation: 'Minimax checks the whole tree, so the time is O(b^m).',
		section: '#properties-of-minimax'
	},
	{
		id: 't06-q6',
		type: 'single',
		prompt: 'How is alpha-beta pruning different from minimax?',
		options: [
			'It gives a different move',
			'It gives the same move but checks fewer nodes',
			'It works only for chess',
			'It checks more nodes'
		],
		answer: 1,
		explanation: 'It removes only the branches that cannot change the final decision.',
		section: '#alpha-beta-pruning'
	},
	{
		id: 't06-q7',
		type: 'single',
		prompt: 'What are the first values of α and β?',
		options: ['α = 0, β = 0', 'α = +∞, β = −∞', 'α = −∞, β = +∞', 'α = 1, β = −1'],
		answer: 2,
		explanation:
			'α is the best value for MAX, so it starts as low as possible. β is the best value for MIN, so it starts as high as possible.',
		section: '#alpha-and-beta'
	},
	{
		id: 't06-q8',
		type: 'single',
		prompt: 'When do we prune?',
		options: ['When α < β', 'When α ≥ β', 'At every MAX node', 'When a leaf has value 0'],
		answer: 1,
		explanation: 'When α ≥ β, the other children of the node cannot change the decision.',
		section: '#alpha-and-beta'
	},
	{
		id: 't06-q9',
		type: 'multiple',
		prompt:
			'In the three-level example (D: 2, 3; E: 5, 9; F: 0, 1; G: 7, 5), which leaf values are never checked?',
		options: ['2', '9', '0', '7', '5 (under G)'],
		answer: [1, 3, 4],
		explanation:
			'At E, 9 is pruned. At C, the whole subtree G is pruned, so 7 and 5 are not checked.',
		section: '#worked-example-a-three-level-game-tree'
	},
	{
		id: 't06-q10',
		type: 'single',
		prompt: 'What does alpha-beta pruning depend on to prune many branches?',
		options: [
			'The size of the screen',
			'Good move ordering',
			'A random order of moves',
			'A larger tree'
		],
		answer: 1,
		explanation: 'If the best moves are checked first, more branches are pruned.',
		section: '#move-ordering'
	}
];
