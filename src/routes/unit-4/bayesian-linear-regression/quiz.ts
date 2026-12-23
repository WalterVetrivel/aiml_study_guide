import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't26-q1',
		type: 'single',
		prompt: 'What does Bayesian linear regression give for each weight?',
		options: ['One fixed value', 'A probability distribution', 'A class label', 'The number 0'],
		answer: 1,
		explanation: 'Least squares gives a point estimate. The Bayesian method gives a distribution.',
		section: '#bayesian-linear-regression'
	},
	{
		id: 't26-q2',
		type: 'single',
		prompt: 'What is the prior in Bayesian linear regression?',
		options: [
			'The prediction for a new input',
			'The noise in the data',
			'Our belief about the weights before we see the data',
			'The error on the test set'
		],
		answer: 2,
		explanation: 'The posterior is the belief after we see the data.',
		section: '#prior-likelihood-and-posterior'
	},
	{
		id: 't26-q3',
		type: 'single',
		prompt: 'Which formula connects the posterior, the likelihood and the prior?',
		options: [
			'Posterior ∝ likelihood × prior',
			'Prior ∝ posterior × likelihood',
			'Likelihood ∝ posterior × prior',
			'Posterior ∝ likelihood + prior'
		],
		answer: 0,
		explanation: "This is Bayes' rule without the evidence term.",
		section: '#prior-likelihood-and-posterior'
	},
	{
		id: 't26-q4',
		type: 'single',
		prompt:
			'In Bayesian linear regression, what happens to the uncertainty of the weights when we add more data?',
		options: [
			'It becomes larger',
			'It does not change',
			'It becomes negative',
			'It becomes smaller'
		],
		answer: 3,
		explanation: 'More data makes us more sure about the weights.',
		section: '#predictive-distribution'
	},
	{
		id: 't26-q5',
		type: 'numeric',
		prompt:
			'In Bayesian linear regression, y = wx, Σx² = 9, Σxy = 20, the noise variance is 1, and the prior of w has mean 0 and variance 1. What is the posterior mean of w?',
		answer: 2,
		tolerance: 0.001,
		explanation: '20 ÷ (9 + 1) = 2.',
		section: '#worked-example-one-weight'
	},
	{
		id: 't26-q6',
		type: 'single',
		prompt:
			'In Bayesian linear regression, the posterior mean is the same as the solution of which method?',
		options: ['Lasso', 'Ridge regression', 'K-means', 'Logistic regression'],
		answer: 1,
		explanation:
			'A Gaussian prior acts like the L2 penalty, with λ = noise variance ÷ prior variance.',
		section: '#relation-to-ridge-regression'
	},
	{
		id: 't26-q7',
		type: 'single',
		prompt:
			'In Bayesian linear regression, which part of the prediction variance stays, even with a lot of data?',
		options: ['The uncertainty of the weights', 'The prior', 'The noise variance σ²', 'None'],
		answer: 2,
		explanation: 'More data cannot remove the noise in the measurements.',
		section: '#predictive-distribution'
	}
];
