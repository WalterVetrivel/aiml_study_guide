import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't36-q1',
		type: 'single',
		prompt: 'What is ensemble learning?',
		options: [
			'Training one very large model',
			'Combining several models to get a better prediction',
			'Removing noisy data',
			'Choosing the best feature'
		],
		answer: 1,
		explanation: 'The models work as a group.',
		section: '#ensemble-learning'
	},
	{
		id: 't36-q2',
		type: 'single',
		prompt: 'Which combination rule gives each learner a veto?',
		options: ['Sum', 'Median', 'Product', 'Maximum'],
		answer: 2,
		explanation: 'If one output is 0, the product is 0.',
		section: '#combination-rules'
	},
	{
		id: 't36-q3',
		type: 'numeric',
		prompt: 'Three learners give 0.2, 0.3 and 0.9 for a class. What does the median rule give?',
		answer: 0.3,
		explanation: 'The median is the middle value.',
		section: '#combination-rules'
	},
	{
		id: 't36-q4',
		type: 'numeric',
		prompt:
			'The weights are 0.5, 0.3 and 0.2. The votes for a class are 0.4, 1 and 0.5. What is the weighted sum?',
		answer: 0.6,
		explanation: '0.5 × 0.4 + 0.3 × 1 + 0.2 × 0.5 = 0.2 + 0.3 + 0.1 = 0.6.',
		section: '#worked-example-combining-three-learners'
	},
	{
		id: 't36-q5',
		type: 'single',
		prompt: 'We average L independent learners. What happens?',
		options: [
			'The variance decreases and the bias stays the same',
			'The bias decreases and the variance stays the same',
			'Both increase',
			'Nothing changes'
		],
		answer: 0,
		explanation: 'The variance is divided by L.',
		section: '#bias-and-variance-of-the-average'
	},
	{
		id: 't36-q6',
		type: 'multiple',
		prompt: 'Which algorithms are unstable, so that bagging helps? Choose all that apply.',
		options: ['Decision tree', 'Multilayer perceptron', 'Nearest neighbour'],
		answer: [0, 1],
		explanation:
			'A small change in the data can change these two a lot. Nearest neighbour is stable.',
		section: '#stable-and-unstable-algorithms'
	},
	{
		id: 't36-q7',
		type: 'single',
		prompt: 'In stacking, what does the meta-model learn from?',
		options: [
			'The raw images only',
			'The bootstrap samples',
			'The test set',
			'The predictions of the base models'
		],
		answer: 3,
		explanation: 'These predictions are the features of the new training set.',
		section: '#how-stacking-works'
	},
	{
		id: 't36-q8',
		type: 'single',
		prompt: 'Which ensemble trains its learners one after another?',
		options: ['Bagging', 'Random forest', 'Boosting', 'Simple voting'],
		answer: 2,
		explanation: 'Each new learner works on the mistakes of the previous ones.',
		section: '#two-types-of-ensemble'
	},
	{
		id: 't36-q9',
		type: 'numeric',
		prompt:
			'Three independent classifiers are each correct with probability 0.7. What is the probability that the majority vote is correct?',
		answer: 0.784,
		tolerance: 0.001,
		explanation: '0.7³ + 3 × 0.7² × 0.3 = 0.343 + 0.441 = 0.784.',
		section: '#worked-example-the-majority-of-three'
	},
	{
		id: 't36-q10',
		type: 'numeric',
		prompt:
			'Each learner has a variance of 0.04. We average 10 independent learners. What is the variance of the result?',
		answer: 0.004,
		tolerance: 0.0001,
		explanation: 'The variance is divided by the number of learners: 0.04 ÷ 10 = 0.004.',
		section: '#worked-example-averaging-ten-learners'
	},
	{
		id: 't36-q11',
		type: 'single',
		prompt:
			'The training set is A, B, C, D, E, F. A bootstrap sample is A, B, B, D, F, F. Which examples are out of the bag?',
		options: ['B and F', 'A and D', 'C and E', 'None'],
		answer: 2,
		explanation: 'C and E are not in the sample.',
		section: '#worked-example-bootstrap-samples'
	},
	{
		id: 't36-q12',
		type: 'numeric',
		prompt: 'Three learners give 0.5, 0.6 and 0.4 for a class. What does the product rule give?',
		answer: 0.12,
		tolerance: 0.001,
		explanation: '0.5 × 0.6 × 0.4 = 0.12.',
		section: '#worked-example-combining-three-learners'
	},
	{
		id: 't36-q13',
		type: 'multiple',
		prompt: 'How can we make the base learners different? Choose all that apply.',
		options: [
			'Use different algorithms',
			'Use different training sets',
			'Copy the same model many times',
			'Use different features'
		],
		answer: [0, 1, 3],
		explanation: 'Copies of the same model make the same mistakes, so they do not help.',
		section: '#making-the-learners-different'
	},
	{
		id: 't36-q14',
		type: 'single',
		prompt: 'Why does stacking use K folds?',
		options: [
			'To make the training faster',
			'So that the meta-model learns from predictions on data that the base models did not see',
			'To remove outliers',
			'To give more weight to wrong examples'
		],
		answer: 1,
		explanation:
			'If the base models have seen the examples, their predictions are too good, and the meta-model overfits.',
		section: '#how-stacking-works'
	},
	{
		id: 't36-q15',
		type: 'single',
		prompt: 'Which method uses a model to combine the base learners?',
		options: ['Simple voting', 'Bagging', 'The median rule', 'Stacking'],
		answer: 3,
		explanation: 'In stacking, the meta-model learns how to combine the predictions.',
		section: '#differences-between-bagging-boosting-and-stacking'
	}
];
