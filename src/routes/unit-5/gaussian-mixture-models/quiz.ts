import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't40-q1',
		type: 'single',
		prompt: 'What is a Gaussian mixture model?',
		options: [
			'One very wide Gaussian',
			'A weighted sum of several Gaussians',
			'A decision tree with Gaussian features',
			'A type of neural network'
		],
		answer: 1,
		explanation: 'Each Gaussian is one component.',
		section: '#gaussian-mixture-model'
	},
	{
		id: 't40-q2',
		type: 'numeric',
		prompt:
			'A mixture has three components. Two mixing coefficients are 0.5 and 0.2. What is the third?',
		answer: 0.3,
		explanation: 'They add up to 1: 1 − 0.5 − 0.2 = 0.3.',
		section: '#gaussian-mixture-model'
	},
	{
		id: 't40-q3',
		type: 'single',
		prompt: 'What is the latent variable in a GMM?',
		options: [
			'The value of x',
			'The number of points',
			'The component that made each point',
			'The learning rate'
		],
		answer: 2,
		explanation: 'We see the point, but not its component.',
		section: '#how-the-model-makes-a-point'
	},
	{
		id: 't40-q4',
		type: 'single',
		prompt: 'What does the E-step calculate?',
		options: [
			'The responsibility of each component for each point',
			'The new means',
			'The number of components',
			'The test error'
		],
		answer: 0,
		explanation: "It uses the current parameters and Bayes' rule.",
		section: '#e-step'
	},
	{
		id: 't40-q5',
		type: 'single',
		prompt: 'What does the M-step do?',
		options: [
			'It chooses K',
			'It deletes outliers',
			'It calculates the distances',
			'It calculates the parameters again from the responsibilities'
		],
		answer: 3,
		explanation: 'It updates the means, covariances and mixing coefficients.',
		section: '#m-step'
	},
	{
		id: 't40-q6',
		type: 'numeric',
		prompt:
			'For one point, the values of π × N are 0.03 for component 1 and 0.01 for component 2. What is the responsibility of component 1?',
		answer: 0.75,
		explanation: '0.03 ÷ (0.03 + 0.01) = 0.75.',
		section: '#e-step'
	},
	{
		id: 't40-q7',
		type: 'order',
		prompt: 'Put the EM steps in order.',
		options: [
			'E-step: calculate the responsibilities',
			'Stop when the log likelihood changes very little',
			'Choose starting parameters',
			'M-step: calculate the parameters again'
		],
		answer: [2, 0, 3, 1],
		explanation: 'The E-step and M-step repeat until the change is small.',
		section: '#algorithm-steps'
	},
	{
		id: 't40-q8',
		type: 'single',
		prompt: 'How is a GMM different from k-means?',
		options: [
			'A GMM gives hard clusters',
			'A GMM gives a probability for each cluster',
			'A GMM needs labels',
			'A GMM has no means'
		],
		answer: 1,
		explanation: 'A GMM gives soft clusters.',
		section: '#differences-between-k-means-and-gmm'
	}
];
