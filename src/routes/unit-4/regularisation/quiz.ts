import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't25-q1',
		type: 'single',
		prompt: 'What is the aim of regularisation?',
		options: [
			'To make the training error zero',
			'To reduce overfitting by keeping the weights small',
			'To add more features',
			'To make training data larger'
		],
		answer: 1,
		explanation: 'The penalty for large weights gives a simpler model.',
		section: '#regularisation'
	},
	{
		id: 't25-q2',
		type: 'single',
		prompt: 'Which penalty does ridge regression use?',
		options: [
			'Sum of absolute weights (L1)',
			'Number of features',
			'Sum of squared weights (L2)',
			'Largest weight'
		],
		answer: 2,
		explanation: 'Ridge uses L2 and lasso uses L1.',
		section: '#ridge-regression'
	},
	{
		id: 't25-q3',
		type: 'single',
		prompt: 'Which method can make some weights exactly 0?',
		options: ['Ridge', 'Least squares', 'None of them', 'Lasso'],
		answer: 3,
		explanation: 'Lasso gives sparse weights, so it also selects features.',
		section: '#lasso-regression'
	},
	{
		id: 't25-q4',
		type: 'single',
		prompt: 'What happens when λ = 0 in ridge regression?',
		options: [
			'It becomes ordinary least squares',
			'All weights become 0',
			'The model underfits',
			'The cost is infinite'
		],
		answer: 0,
		explanation: 'With λ = 0 there is no penalty.',
		section: '#regularisation'
	},
	{
		id: 't25-q5',
		type: 'numeric',
		prompt: 'Σ(x − x̄)(y − ȳ) = 20 and Σ(x − x̄)² = 15. What is the ridge slope for λ = 5?',
		answer: 1,
		tolerance: 0.001,
		explanation: '20 ÷ (15 + 5) = 1.',
		section: '#worked-example-one-weight'
	},
	{
		id: 't25-q6',
		type: 'single',
		prompt: 'In ridge regression, λ is very large. What do we expect?',
		options: [
			'Overfitting',
			'Underfitting, because the weights are almost 0',
			'A perfect model',
			'Larger weights'
		],
		answer: 1,
		explanation: 'The model becomes too simple.',
		section: '#regularisation'
	},
	{
		id: 't25-q7',
		type: 'single',
		prompt: 'You have 100 features, but you think that only 5 are useful. Which method fits best?',
		options: ['Lasso', 'Ridge', 'Least squares', 'K-means'],
		answer: 0,
		explanation: 'Lasso can set the weights of the useless features to 0.',
		section: '#differences-between-ridge-and-lasso'
	},
	{
		id: 't25-q8',
		type: 'single',
		prompt: 'In regularisation, λ increases. What happens to bias and variance?',
		options: [
			'Both go down',
			'Bias goes down and variance goes up',
			'Both go up',
			'Bias goes up and variance goes down'
		],
		answer: 3,
		explanation: 'The model becomes simpler, so it changes less with a new sample.',
		section: '#regularisation-and-bias-variance'
	}
];
