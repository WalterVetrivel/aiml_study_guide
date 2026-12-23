import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't13-q1',
		type: 'single',
		prompt: 'What kind of graph is a Bayesian network?',
		options: [
			'An undirected graph',
			'A directed acyclic graph',
			'A directed graph with cycles',
			'A binary tree'
		],
		answer: 1,
		explanation: 'It is a DAG: the edges have directions and there are no directed cycles.',
		section: '#bayesian-networks'
	},
	{
		id: 't13-q2',
		type: 'single',
		prompt: 'In a Bayesian network, what does an arrow from X to Y mean?',
		options: [
			'X has a direct influence on Y',
			'Y is the parent of X',
			'X and Y are independent',
			'X is greater than Y'
		],
		answer: 0,
		explanation: 'X is the parent of Y and has a direct influence on it.',
		section: '#components-of-a-bayesian-network'
	},
	{
		id: 't13-q3',
		type: 'single',
		prompt: 'What does a CPT give?',
		options: [
			'The names of all nodes',
			"The probability of a node for each combination of its parents' values",
			'The shortest path in the graph',
			'The number of nodes'
		],
		answer: 1,
		explanation: 'CPT means conditional probability table.',
		section: '#components-of-a-bayesian-network'
	},
	{
		id: 't13-q4',
		type: 'single',
		prompt: 'In the burglary network, what are the parents of Alarm?',
		options: [
			'JohnCalls and MaryCalls',
			'Burglary and Earthquake',
			'Burglary only',
			'Earthquake and MaryCalls'
		],
		answer: 1,
		explanation: 'A burglary or an earthquake can cause the alarm.',
		section: '#example-the-burglar-alarm'
	},
	{
		id: 't13-q5',
		type: 'single',
		prompt: 'How do we find a joint probability in a Bayesian network?',
		options: [
			'Add one CPT value for each node',
			'Multiply one CPT value for each node',
			'Take the largest CPT value',
			'Divide the CPT values'
		],
		answer: 1,
		explanation: 'The joint probability is the product of P(value given parents) for all nodes.',
		section: '#semantics-of-a-bayesian-network'
	},
	{
		id: 't13-q6',
		type: 'single',
		prompt:
			'In a network, P(j | a) = 0.90, P(m | a) = 0.70, P(a | ¬b, ¬e) = 0.001, P(¬b) = 0.999 and P(¬e) = 0.998. What is P(j, m, a, ¬b, ¬e)?',
		options: ['0.63', '0.00628', '0.000628', '0.998'],
		answer: 2,
		explanation: '0.90 × 0.70 × 0.001 × 0.999 × 0.998 = 0.000628.',
		section: '#worked-example-a-joint-probability'
	},
	{
		id: 't13-q7',
		type: 'numeric',
		prompt:
			'A network has 5 true/false variables. Burglary and Earthquake have no parents, Alarm has both of them as parents, and JohnCalls and MaryCalls have Alarm as their parent. How many numbers does the network need?',
		answer: 10,
		explanation: '1 + 1 + 4 + 2 + 2 = 10. The full joint distribution needs 31.',
		section: '#worked-example-counting-the-numbers'
	},
	{
		id: 't13-q8',
		type: 'single',
		prompt:
			'In the burglary network, we know that the alarm went off. Now we learn that there was a burglary. Does P(JohnCalls) change?',
		options: [
			'Yes, it goes up',
			'Yes, it goes down',
			'No, JohnCalls depends only on Alarm',
			'We cannot say'
		],
		answer: 2,
		explanation: 'JohnCalls is conditionally independent of Burglary, given Alarm.',
		section: '#conditional-independence'
	},
	{
		id: 't13-q9',
		type: 'single',
		prompt:
			'The alarm goes off, so a burglary is likely. Then we hear that there was an earthquake, and a burglary becomes less likely. What is this called?',
		options: ['Causal reasoning', 'Normalisation', 'Message passing', 'Explaining away'],
		answer: 3,
		explanation:
			'The earthquake explains the alarm, so we have less reason to believe in a burglary.',
		section: '#worked-example-reasoning-with-the-network'
	},
	{
		id: 't13-q10',
		type: 'numeric',
		prompt: 'How many numbers does the full joint distribution of 5 true/false variables need?',
		answer: 31,
		explanation:
			'2⁵ − 1 = 31. The last number is known, because all the probabilities add up to 1.',
		section: '#worked-example-counting-the-numbers'
	},
	{
		id: 't13-q11',
		type: 'multiple',
		prompt: 'Which nodes are in the Markov blanket of a node?',
		options: [
			'Its parents',
			'Its children',
			"Its children's other parents",
			'All nodes in the network'
		],
		answer: [0, 1, 2],
		explanation:
			'The Markov blanket is the parents, the children and the other parents of the children.',
		section: '#markov-blanket'
	}
];
