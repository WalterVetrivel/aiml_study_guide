import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't15-q1',
		type: 'single',
		prompt: 'Why do we use approximate inference?',
		options: [
			'It always gives the exact answer',
			'Exact inference is too slow for large networks',
			'It does not need a network',
			'It needs no computation'
		],
		answer: 1,
		explanation: 'It gives a good estimate with much less computation.',
		section: '#need-for-approximate-inference'
	},
	{
		id: 't15-q2',
		type: 'single',
		prompt: 'What do Monte Carlo methods use?',
		options: ['Random samples', 'Truth tables', 'Alpha and beta values', 'Only one sample'],
		answer: 0,
		explanation: 'They estimate a value from many random samples.',
		section: '#monte-carlo-methods'
	},
	{
		id: 't15-q3',
		type: 'single',
		prompt: 'In which order does direct sampling sample the variables?',
		options: [
			'Children before parents',
			'Parents before children',
			'Any order',
			'Only the evidence variables'
		],
		answer: 1,
		explanation:
			'Each variable is sampled using the values of its parents, so the parents must come first.',
		section: '#direct-sampling'
	},
	{
		id: 't15-q4',
		type: 'numeric',
		prompt: 'Rain is true in 511 of 1000 samples. What is the estimate of P(Rain = true)?',
		answer: 0.511,
		explanation: '511 ÷ 1000 = 0.511.',
		section: '#finding-the-estimate'
	},
	{
		id: 't15-q5',
		type: 'single',
		prompt: 'What does Gibbs sampling do with the evidence variables?',
		options: [
			'Samples them again in each step',
			'Removes them from the network',
			'Keeps them fixed at their observed values',
			'Gives them random values'
		],
		answer: 2,
		explanation: 'Only the non-evidence variables are sampled.',
		section: '#gibbs-sampling'
	},
	{
		id: 't15-q6',
		type: 'numeric',
		prompt:
			'Gibbs sampling visits 20 states where Rain is true and 60 where it is false. What is the estimate of P(Rain = true)?',
		answer: 0.25,
		explanation: '20 ÷ (20 + 60) = 0.25.',
		section: '#worked-example-prain--sprinkler--true-wetgrass--true'
	},
	{
		id: 't15-q7',
		type: 'single',
		prompt: 'What does variational inference do?',
		options: [
			'Generates random samples',
			'Finds a simple distribution close to the true posterior',
			'Builds a tree of cliques',
			'Finds the exact posterior'
		],
		answer: 1,
		explanation:
			'It changes inference into an optimisation problem and usually optimises the ELBO.',
		section: '#variational-inference'
	},
	{
		id: 't15-q8',
		type: 'single',
		prompt: 'What does the mean-field approximation assume?',
		options: [
			'All variables are independent',
			'All variables are equal',
			'The network has no nodes',
			'The evidence is false'
		],
		answer: 0,
		explanation: 'This makes the calculation simple, but it can reduce the accuracy.',
		section: '#variational-inference'
	},
	{
		id: 't15-q9',
		type: 'single',
		prompt: 'Which statement about loopy belief propagation is true?',
		options: [
			'It always converges',
			'It works only on trees',
			'It may not converge',
			'It gives the exact answer'
		],
		answer: 2,
		explanation: 'The messages may never settle. When they do, the estimates are often good.',
		section: '#loopy-belief-propagation'
	}
];
