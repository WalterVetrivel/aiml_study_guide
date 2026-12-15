import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't06-q1',
		type: 'single',
		prompt: 'In a zero-sum game, what is true of the players’ utilities at the end?',
		options: [
			'They are always both positive',
			'They are equal and opposite (they add up to a constant)',
			'Only one player has a utility',
			'They depend on chance'
		],
		answer: 1,
		explanation:
			'One player’s gain is the other’s loss, so the total payoff is the same in every game.',
		section: '#games-and-adversarial-search'
	},
	{
		id: 't06-q2',
		type: 'multiple',
		prompt: 'Which are part of the formal definition of a game?',
		options: ['TERMINAL-TEST(s)', 'UTILITY(s, p)', 'PLAYER(s)', 'A heuristic h(n)', 'RESULT(s, a)'],
		answer: [0, 1, 2, 4],
		explanation:
			'A game has S₀, PLAYER, ACTIONS, RESULT, TERMINAL-TEST and UTILITY. A heuristic is not part of the definition.',
		section: '#formal-definition-of-a-game'
	},
	{
		id: 't06-q3',
		type: 'numeric',
		prompt:
			'MAX has three moves. MIN’s replies give utilities (3, 12, 8), (2, 4, 6) and (14, 5, 2). What is the minimax value of the root?',
		answer: 3,
		explanation: 'The MIN nodes are worth 3, 2 and 2. MAX takes the maximum: 3.',
		section: '#worked-example-the-textbook-two-ply-game'
	},
	{
		id: 't06-q4',
		type: 'single',
		prompt: 'What is the time complexity of minimax for branching factor b and maximum depth m?',
		options: ['O(bm)', 'O(b^m)', 'O(b^(m/2))', 'O(m)'],
		answer: 1,
		explanation:
			'Minimax explores the complete game tree depth-first, so time is O(b^m). Space is O(bm).',
		section: '#properties-of-minimax'
	},
	{
		id: 't06-q5',
		type: 'single',
		prompt: 'Compared with minimax, alpha-beta pruning',
		options: [
			'can return a different, faster move',
			'returns the same move while examining fewer nodes',
			'needs a heuristic to work',
			'only works on two-ply trees'
		],
		answer: 1,
		explanation:
			'Alpha-beta only skips branches that cannot affect the decision, so the result is identical.',
		section: '#alpha-beta-pruning'
	},
	{
		id: 't06-q6',
		type: 'single',
		prompt: 'What are the initial values of α and β?',
		options: ['α = 0, β = 0', 'α = +∞, β = −∞', 'α = −∞, β = +∞', 'α = 1, β = −1'],
		answer: 2,
		explanation:
			'α is the best value MAX has found, so it starts as low as possible. β is the best for MIN, so it starts as high as possible.',
		section: '#alpha-and-beta'
	},
	{
		id: 't06-q7',
		type: 'single',
		prompt: 'When are the remaining children of a node pruned?',
		options: ['When α < β', 'When α ≥ β', 'When the node is a MAX node', 'When a leaf has value 0'],
		answer: 1,
		explanation:
			'Once α ≥ β, the opponent higher up will never let play reach this node, so its other children cannot matter.',
		section: '#alpha-and-beta'
	},
	{
		id: 't06-q8',
		type: 'multiple',
		prompt:
			'In the notes example (D: 2, 3; E: 5, 9; F: 0, 1; G: 7, 5), which terminal values are never examined by alpha-beta?',
		options: ['2', '9', '0', '7', '5 (under G)'],
		answer: [1, 3, 4],
		explanation:
			'At E, α = 5 ≥ β = 3 prunes 9. At C, α = 3 ≥ β = 1 prunes the whole subtree G, so 7 and 5 are never examined.',
		section: '#worked-example-the-three-ply-tree-from-the-notes'
	},
	{
		id: 't06-q9',
		type: 'single',
		prompt: 'With perfect move ordering, how many nodes does alpha-beta examine?',
		options: ['O(b^m)', 'O(b^(3m/4))', 'O(b^(m/2))', 'O(log b)'],
		answer: 2,
		explanation:
			'Perfect ordering gives O(b^(m/2)): the search can go twice as deep in the same time.',
		section: '#move-ordering'
	},
	{
		id: 't06-q10',
		type: 'single',
		prompt: 'Which is a limitation of alpha-beta pruning?',
		options: [
			'It may choose a worse move than minimax',
			'Its savings depend on the order in which moves are examined',
			'It uses more memory than minimax',
			'It cannot be used for chess'
		],
		answer: 1,
		explanation: 'With a poor order few branches are pruned, and the search is still exponential.',
		section: '#advantages-and-limitations-of-alpha-beta-pruning'
	}
];
