import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't31-q1',
		type: 'single',
		prompt: 'What is a random forest?',
		options: [
			'One very deep decision tree',
			'An ensemble of many decision trees',
			'A clustering algorithm',
			'A neural network'
		],
		answer: 1,
		explanation: 'It joins the predictions of many different trees.',
		section: '#random-forest'
	},
	{
		id: 't31-q2',
		type: 'single',
		prompt: 'How is a bootstrap sample made?',
		options: [
			'By choosing features',
			'By removing outliers',
			'By choosing rows without replacement',
			'By choosing rows at random with replacement'
		],
		answer: 3,
		explanation: 'The same row can be chosen more than once, and some rows are not chosen.',
		section: '#two-sources-of-randomness'
	},
	{
		id: 't31-q3',
		type: 'single',
		prompt: 'What is chosen at random at each split in a random forest?',
		options: [
			'A subset of the features',
			'The class label',
			'The number of trees',
			'The depth of the tree'
		],
		answer: 0,
		explanation: 'The tree takes the best split from this random subset.',
		section: '#algorithm-steps'
	},
	{
		id: 't31-q4',
		type: 'single',
		prompt: 'Seven trees vote: A, B, A, C, B, A, A. What does the forest predict?',
		options: ['B', 'C', 'A', 'It cannot decide'],
		answer: 2,
		explanation: 'A has 4 of the 7 votes.',
		section: '#worked-example-majority-vote'
	},
	{
		id: 't31-q5',
		type: 'numeric',
		prompt: 'Three regression trees predict 10, 14 and 18. What does the forest predict?',
		answer: 14,
		explanation: 'The average is 42 ÷ 3 = 14.',
		section: '#worked-example-majority-vote'
	},
	{
		id: 't31-q6',
		type: 'single',
		prompt: 'What is the out-of-bag error?',
		options: [
			'The error on the training rows of each tree',
			'The error on the rows that a tree did not see in training',
			'The error of the root node',
			'The error after pruning'
		],
		answer: 1,
		explanation: 'It works like a validation score without extra data.',
		section: '#out-of-bag-error'
	},
	{
		id: 't31-q7',
		type: 'single',
		prompt: 'Why does a random forest overfit less than one tree?',
		options: [
			'It uses fewer rows',
			'It has no leaves',
			'It uses only one feature',
			'Joining many different trees reduces the variance'
		],
		answer: 3,
		explanation: 'The random errors of the trees partly cancel each other.',
		section: '#variance-reduction'
	},
	{
		id: 't31-q8',
		type: 'numeric',
		prompt:
			'A dataset has 25 features. About how many features does each split look at in classification?',
		answer: 5,
		explanation: 'The common choice is √25 = 5.',
		section: '#two-sources-of-randomness'
	}
];
