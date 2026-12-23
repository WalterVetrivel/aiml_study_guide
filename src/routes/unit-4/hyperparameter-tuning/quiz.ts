import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't34-q1',
		type: 'single',
		prompt: 'Which one is a hyperparameter?',
		options: [
			'The weights of linear regression',
			'The value of K in KNN',
			'The mean of a feature',
			'The split points of a trained tree'
		],
		answer: 1,
		explanation: 'We choose K before training. The others are found from the data.',
		section: '#hyperparameters'
	},
	{
		id: 't34-q2',
		type: 'single',
		prompt: 'Which data do we use to choose the hyperparameters?',
		options: ['The test set', 'The validation set', 'New data from users', 'No data'],
		answer: 1,
		explanation: 'The test set is only for the final check.',
		section: '#validation-set'
	},
	{
		id: 't34-q3',
		type: 'numeric',
		prompt:
			'Grid search uses 4 values of C and 5 values of gamma. How many combinations does it try?',
		answer: 20,
		explanation: '4 × 5 = 20.',
		section: '#grid-search'
	},
	{
		id: 't34-q4',
		type: 'numeric',
		prompt:
			'Grid search tries 6 combinations with 5-fold cross-validation. How many training runs are needed?',
		answer: 30,
		explanation: 'Each combination is trained 5 times: 6 × 5 = 30.',
		section: '#grid-search'
	},
	{
		id: 't34-q5',
		type: 'single',
		prompt: 'What is an advantage of random search?',
		options: [
			'It always finds the best combination',
			'It needs no validation data',
			'It is efficient for large search spaces',
			'It checks every combination'
		],
		answer: 2,
		explanation:
			'It tests more different values of each hyperparameter with the same number of trials.',
		section: '#random-search'
	},
	{
		id: 't34-q6',
		type: 'single',
		prompt:
			'Which method of hyperparameter tuning uses the results of earlier trials to choose the next one?',
		options: ['Grid search', 'Random search', 'Hold-out', 'Bayesian optimisation'],
		answer: 3,
		explanation: 'It builds a probability model of the score.',
		section: '#bayesian-optimisation'
	},
	{
		id: 't34-q7',
		type: 'single',
		prompt: 'When does early stopping stop the training?',
		options: [
			'When the validation error starts to increase',
			'When the training error starts to decrease',
			'After one epoch',
			'When the test set is empty'
		],
		answer: 0,
		explanation: 'After this point the model begins to overfit.',
		section: '#early-stopping'
	}
];
