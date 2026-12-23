import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't22-q1',
		type: 'numeric',
		prompt: 'What is the variance of the data 1, 3, 5?',
		answer: 2.67,
		tolerance: 0.01,
		explanation:
			'The mean is 3. The squared distances are 4, 0 and 4. Their average is 8 ÷ 3 = 2.67.',
		section: '#basic-statistics'
	},
	{
		id: 't22-q2',
		type: 'single',
		prompt: 'Which distribution fits one toss of a coin?',
		options: ['Gaussian', 'Bernoulli', 'Multinomial', 'None of these'],
		answer: 1,
		explanation: 'A Bernoulli variable has two outcomes, such as heads and tails.',
		section: '#probability-distributions'
	},
	{
		id: 't22-q3',
		type: 'single',
		prompt:
			'Marks have mean 50 and standard deviation 5. About 95% of the students are between which marks?',
		options: ['45 and 55', '40 and 60', '35 and 65', '0 and 100'],
		answer: 1,
		explanation: 'About 95% of the values are within 2σ of the mean: 50 ± 10.',
		section: '#gaussian-distribution'
	},
	{
		id: 't22-q4',
		type: 'single',
		prompt: 'What does maximum likelihood estimation do?',
		options: [
			'Chooses the simplest model',
			'Chooses the parameters with the smallest values',
			'Removes the outliers',
			'Chooses the parameters that make the observed data most probable'
		],
		answer: 3,
		explanation: 'MLE finds the parameters that explain the data best.',
		section: '#maximum-likelihood-estimation'
	},
	{
		id: 't22-q5',
		type: 'numeric',
		prompt:
			'You toss a coin 20 times and get 8 heads. What is the maximum likelihood estimate of P(heads)?',
		answer: 0.4,
		tolerance: 0.001,
		explanation: '8 ÷ 20 = 0.4.',
		section: '#worked-example-a-coin'
	},
	{
		id: 't22-q6',
		type: 'single',
		prompt: 'Why do we use the log of the likelihood?',
		options: [
			'It changes a product into a sum, and the best parameters stay the same',
			'It makes the data positive',
			'It removes noise',
			'It makes the likelihood equal to 1'
		],
		answer: 0,
		explanation: 'Sums are easier to work with than long products of small numbers.',
		section: '#maximum-likelihood-estimation'
	},
	{
		id: 't22-q7',
		type: 'single',
		prompt: 'A model is too simple for the data. What do we expect?',
		options: [
			'Low bias and high variance',
			'Low bias and low variance',
			'High bias and low variance',
			'No error'
		],
		answer: 2,
		explanation:
			'A simple model gives similar curves for each sample, but they are far from the truth.',
		section: '#bias-and-variance'
	},
	{
		id: 't22-q8',
		type: 'single',
		prompt: 'A model changes a lot when we train it on a different sample. What is the problem?',
		options: ['High bias', 'High variance', 'Too few features', 'A low learning rate'],
		answer: 1,
		explanation: 'High variance goes with overfitting.',
		section: '#bias-and-variance'
	},
	{
		id: 't22-q9',
		type: 'single',
		prompt: 'The correlation of hours and marks is 0.949. What does it mean?',
		options: [
			'Marks increase strongly with hours',
			'Marks decrease when hours increase',
			'There is no relationship',
			'94.9% of the students passed'
		],
		answer: 0,
		explanation: 'A value close to +1 means that both increase together.',
		section: '#covariance-and-correlation'
	},
	{
		id: 't22-q10',
		type: 'numeric',
		prompt:
			'The covariance of x and y is 6. The standard deviations are 2 and 4. What is the correlation?',
		answer: 0.75,
		explanation: 'r = 6 ÷ (2 × 4) = 0.75.',
		section: '#covariance-and-correlation'
	},
	{
		id: 't22-q11',
		type: 'single',
		prompt: 'Ice cream sales and drowning accidents both increase in summer. What can we say?',
		options: [
			'Ice cream causes drowning',
			'Drowning causes ice cream sales',
			'They have a negative correlation',
			'They are correlated, but neither one causes the other'
		],
		answer: 3,
		explanation: 'Correlation does not prove a cause. Hot weather explains both.',
		section: '#covariance-and-correlation'
	}
];
