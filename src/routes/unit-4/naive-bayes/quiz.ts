import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't28-q1',
		type: 'single',
		prompt: 'Why is naive Bayes called "naive"?',
		options: [
			'It does not use data',
			'It is only for beginners',
			'It assumes that the features are independent given the class',
			'It gives random answers'
		],
		answer: 2,
		explanation: 'This assumption is simple and rarely true, but the classifier still works well.',
		section: '#naive-independence-assumption'
	},
	{
		id: 't28-q2',
		type: 'single',
		prompt: 'What kind of model is naive Bayes?',
		options: [
			'Probabilistic generative model',
			'Discriminative model',
			'Clustering model',
			'Regression model'
		],
		answer: 0,
		explanation: 'It learns how each class makes its data.',
		section: '#generative-and-discriminative-models'
	},
	{
		id: 't28-q3',
		type: 'numeric',
		prompt: 'In the tennis data, what is P(Humidity = Normal | Yes)? Give two decimal places.',
		answer: 0.67,
		tolerance: 0.01,
		explanation: '6 of the 9 Yes days have normal humidity. 6 ÷ 9 = 0.67.',
		section: '#worked-example-play-tennis'
	},
	{
		id: 't28-q4',
		type: 'numeric',
		prompt:
			'For a new example, the results are 0.03 for Spam and 0.01 for Not spam. What is the probability of Spam?',
		answer: 0.75,
		tolerance: 0.001,
		explanation: '0.03 ÷ (0.03 + 0.01) = 0.75.',
		section: '#worked-example-play-tennis'
	},
	{
		id: 't28-q5',
		type: 'single',
		prompt: 'Which type fits word counts in a document?',
		options: ['Gaussian', 'Multinomial', 'Linear', 'Bernoulli'],
		answer: 1,
		explanation: 'Multinomial naive Bayes works with counts.',
		section: '#types-of-naive-bayes'
	},
	{
		id: 't28-q6',
		type: 'single',
		prompt: 'What problem does Laplace smoothing solve?',
		options: [
			'Slow training',
			'Too many classes',
			'Outliers',
			'A zero count that makes the whole product zero'
		],
		answer: 3,
		explanation: 'It adds 1 to each count, so no probability is 0.',
		section: '#zero-probability-problem'
	},
	{
		id: 't28-q7',
		type: 'single',
		prompt: 'Why can we leave out P(x) when we choose the class?',
		options: [
			'It is always 1',
			'It is always 0',
			'It is the same for every class',
			'It does not depend on the data'
		],
		answer: 2,
		explanation:
			'Dividing every result by the same number does not change which one is the largest.',
		section: '#bayes-theorem-for-classification'
	}
];
