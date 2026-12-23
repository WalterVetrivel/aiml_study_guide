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
		prompt: 'What does the E-step of the EM algorithm calculate?',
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
		prompt: 'What does the M-step of the EM algorithm do?',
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
			'In a Gaussian mixture model, the values of π × N for one point are 0.03 for component 1 and 0.01 for component 2. What is the responsibility of component 1?',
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
	},
	{
		id: 't40-q9',
		type: 'numeric',
		prompt:
			'Two Gaussians have means 1 and 5, equal variances and equal mixing coefficients. What is the responsibility of component 1 for the point x = 3?',
		answer: 0.5,
		explanation: 'The point 3 is exactly in the middle, so it belongs half to each component.',
		section: '#worked-example-four-points'
	},
	{
		id: 't40-q10',
		type: 'numeric',
		prompt:
			'In the M-step of EM, the responsibilities of component 1 for four points add up to 2.482. What is its new mixing coefficient? Give two decimal places.',
		answer: 0.62,
		tolerance: 0.01,
		explanation: '2.482 ÷ 4 = 0.62.',
		section: '#worked-example-four-points'
	},
	{
		id: 't40-q11',
		type: 'single',
		prompt: 'What happens to the likelihood during EM?',
		options: [
			'It never goes down',
			'It never goes up',
			'It always reaches the global maximum',
			'It stays the same'
		],
		answer: 0,
		explanation: 'Each round keeps the likelihood the same or makes it larger.',
		section: '#properties-of-em'
	},
	{
		id: 't40-q12',
		type: 'single',
		prompt:
			'A component of a Gaussian mixture shrinks to one single point, and the likelihood goes to infinity. What is this problem called?',
		options: ['Identifiability', 'Singularity', 'Overlapping', 'Saddle point'],
		answer: 1,
		explanation:
			'The variance of the component goes to 0. We can set a smallest variance to prevent this.',
		section: '#problems-in-learning-a-gmm'
	},
	{
		id: 't40-q13',
		type: 'single',
		prompt: 'A method says that a point is 70% in cluster 1 and 30% in cluster 2. What is this?',
		options: ['Hard clustering', 'Classification', 'Soft clustering', 'Regression'],
		answer: 2,
		explanation: 'In soft clustering, each point has a probability for every cluster.',
		section: '#hard-and-soft-clustering'
	},
	{
		id: 't40-q14',
		type: 'single',
		prompt: 'Why is there no simple formula for the best parameters of a GMM?',
		options: [
			'There are too few points',
			'The Gaussians are not smooth',
			'The data has labels',
			'The sum is inside the logarithm'
		],
		answer: 3,
		explanation:
			'The sum inside the logarithm makes it impossible to solve the equations directly.',
		section: '#learning-the-parameters'
	},
	{
		id: 't40-q15',
		type: 'numeric',
		prompt:
			'In the M-step of EM, a component has the responsibilities 1, 0.5 and 0 for the points 2, 4 and 9. What is its new mean? Give two decimal places.',
		answer: 2.67,
		tolerance: 0.01,
		explanation: '(1 × 2 + 0.5 × 4 + 0 × 9) ÷ 1.5 = 4 ÷ 1.5 = 2.67.',
		section: '#m-step'
	}
];
