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
		prompt:
			'Direct sampling gives 1,000 samples. Rain is true in 511 of them. What is the estimate of P(Rain = true)?',
		answer: 0.511,
		explanation: '511 ÷ 1000 = 0.511.',
		section: '#worked-example-estimating-prain'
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
	},
	{
		id: 't15-q10',
		type: 'numeric',
		prompt:
			'100 samples are generated to estimate P(Rain | Sprinkler = true). In 73 samples, Sprinkler is false. How many samples does rejection sampling keep?',
		answer: 27,
		explanation: '100 − 73 = 27. The samples that do not match the evidence are rejected.',
		section: '#worked-example-rejection-sampling'
	},
	{
		id: 't15-q11',
		type: 'single',
		prompt: 'What is the weight of a sample in likelihood weighting?',
		options: [
			'The number of variables',
			'The product of the probabilities of the evidence, given its parents',
			'The probability of the query',
			'Always 1'
		],
		answer: 1,
		explanation:
			'The evidence is fixed, so the weight shows how likely the evidence is in this sample.',
		section: '#likelihood-weighting'
	},
	{
		id: 't15-q12',
		type: 'numeric',
		prompt:
			'A sample from the sprinkler network has the values true, false, true, true. Their probabilities are 0.5, 0.9, 0.8 and 0.9. What is the probability of this sample?',
		answer: 0.324,
		explanation: '0.5 × 0.9 × 0.8 × 0.9 = 0.324.',
		section: '#worked-example-one-sample'
	},
	{
		id: 't15-q13',
		type: 'single',
		prompt: 'Which method wastes most of its samples when there is a lot of evidence?',
		options: ['Rejection sampling', 'Likelihood weighting', 'Gibbs sampling', 'None of these'],
		answer: 0,
		explanation: 'Almost all the samples do not match the evidence, so they are rejected.',
		section: '#comparing-the-sampling-methods'
	}
];
