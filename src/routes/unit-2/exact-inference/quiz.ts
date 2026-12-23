import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't14-q1',
		type: 'single',
		prompt: 'What is a hidden variable?',
		options: [
			'The variable we want to find',
			'A variable we have observed',
			'A variable that is neither query nor evidence',
			'A variable with no parents'
		],
		answer: 2,
		explanation: 'Hidden variables are summed out.',
		section: '#exact-inference'
	},
	{
		id: 't14-q2',
		type: 'multiple',
		prompt: 'Which of these are methods of exact inference?',
		options: [
			'Variable elimination',
			'Gibbs sampling',
			'Junction tree algorithm',
			'Belief propagation'
		],
		answer: [0, 2, 3],
		explanation: 'Gibbs sampling is an approximate method.',
		section: '#exact-inference'
	},
	{
		id: 't14-q3',
		type: 'single',
		prompt: 'What are the three steps of variable elimination, in order?',
		options: [
			'Factorisation, elimination, normalisation',
			'Normalisation, elimination, factorisation',
			'Triangulation, elimination, message passing',
			'Initialisation, message passing, belief update'
		],
		answer: 0,
		explanation: 'Write the factors, sum out the hidden variables, and then normalise.',
		section: '#variable-elimination'
	},
	{
		id: 't14-q4',
		type: 'single',
		prompt:
			'In the burglary network, which variable can we ignore to find P(Burglary | JohnCalls = true)?',
		options: ['Alarm', 'Earthquake', 'MaryCalls', 'JohnCalls'],
		answer: 2,
		explanation: 'MaryCalls is not an ancestor of the query variable or the evidence variable.',
		section: '#variable-elimination'
	},
	{
		id: 't14-q5',
		type: 'single',
		prompt: 'P(b, j) = 0.00085 and P(¬b, j) = 0.05129. What is P(b | j)?',
		options: ['0.00085', '0.016', '0.051', '0.94'],
		answer: 1,
		explanation: 'Divide by the total: 0.00085 ÷ (0.00085 + 0.05129) ≈ 0.016.',
		section: '#variable-elimination'
	},
	{
		id: 't14-q6',
		type: 'single',
		prompt: 'What is a clique?',
		options: [
			'A node with no parents',
			'A group of nodes that are all connected to each other',
			'A cycle in the graph',
			'A message between two nodes'
		],
		answer: 1,
		explanation: 'In a clique, every node is connected to every other node.',
		section: '#junction-tree-algorithm'
	},
	{
		id: 't14-q7',
		type: 'single',
		prompt: 'What do the messages in the junction tree algorithm do first?',
		options: [
			'Go from the root to the outer cliques',
			'Go from the outer cliques to the root',
			'Go to a random clique',
			'Remove the root'
		],
		answer: 1,
		explanation:
			'First the messages are collected at the root. Then the root distributes messages back.',
		section: '#junction-tree-algorithm'
	},
	{
		id: 't14-q8',
		type: 'single',
		prompt: 'On which networks is belief propagation exact?',
		options: [
			'All networks',
			'Networks that are trees',
			'Only networks with loops',
			'Only networks with 2 nodes'
		],
		answer: 1,
		explanation: 'On networks with loops, belief propagation gives only an approximate answer.',
		section: '#belief-propagation'
	},
	{
		id: 't14-q9',
		type: 'numeric',
		prompt:
			'P(S = 1 | W = 0) = 0.1, P(F = 1 | S = 1) = 0.8 and P(F = 1 | S = 0) = 0.05. Sum out S. What is P(F = 1 | W = 0)?',
		answer: 0.125,
		explanation: '0.1 × 0.8 + 0.9 × 0.05 = 0.08 + 0.045 = 0.125.',
		section: '#worked-example-1-weather-and-fever'
	},
	{
		id: 't14-q10',
		type: 'single',
		prompt:
			'In variable elimination, what changes when we eliminate the variables in a different order?',
		options: ['The amount of work', 'The answer', 'The evidence', 'The network'],
		answer: 0,
		explanation:
			'The order changes the size of the factors, so it changes the amount of work. The answer is the same.',
		section: '#worked-example-3-another-order'
	},
	{
		id: 't14-q11',
		type: 'numeric',
		prompt:
			'In a chain, the messages to node S multiply to 0.152 for true and 0.0405 for false. What is P(S = true), to 2 decimal places?',
		answer: 0.79,
		tolerance: 0.005,
		explanation: '0.152 ÷ (0.152 + 0.0405) = 0.79.',
		section: '#worked-example-w--s--f'
	}
];
