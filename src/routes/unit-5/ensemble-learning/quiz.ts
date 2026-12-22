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
		prompt: 'What does the meta-model learn from?',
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
	}
];
