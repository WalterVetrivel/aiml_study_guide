import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't32-q1',
		type: 'single',
		prompt: 'Training accuracy is 99% and test accuracy is 65%. What is the problem?',
		options: ['Underfitting', 'Overfitting', 'A good fit', 'Too much data'],
		answer: 1,
		explanation: 'A large gap between training and test accuracy shows overfitting.',
		section: '#symptoms-of-overfitting'
	},
	{
		id: 't32-q2',
		type: 'single',
		prompt: 'Training error and test error are both high. What is the problem?',
		options: ['Underfitting', 'Overfitting', 'Data leakage', 'A good fit'],
		answer: 0,
		explanation: 'The model is too simple to learn the pattern.',
		section: '#underfitting-good-fit-and-overfitting'
	},
	{
		id: 't32-q3',
		type: 'multiple',
		prompt: 'Which actions can reduce overfitting? Choose all that apply.',
		options: [
			'Collect more training data',
			'Use a more complex model',
			'Use regularisation',
			'Prune the decision tree'
		],
		answer: [0, 2, 3],
		explanation: 'A more complex model usually makes overfitting worse.',
		section: '#techniques-to-reduce-overfitting'
	},
	{
		id: 't32-q4',
		type: 'numeric',
		prompt: 'In 10-fold cross-validation, how many times do we train the model?',
		answer: 10,
		explanation: 'Each fold is the test fold once, so there are 10 rounds.',
		section: '#k-fold-cross-validation'
	},
	{
		id: 't32-q5',
		type: 'numeric',
		prompt:
			'The accuracies of 4 folds are 70, 80, 90 and 80. What is the final accuracy, in percent?',
		answer: 80,
		explanation: '(70 + 80 + 90 + 80) ÷ 4 = 80.',
		section: '#k-fold-cross-validation'
	},
	{
		id: 't32-q6',
		type: 'single',
		prompt: 'Only 5% of the examples are positive. Which method is best for splitting the data?',
		options: ['Hold-out', 'Time series cross-validation', 'Stratified K-fold', 'No testing'],
		answer: 2,
		explanation: 'It keeps the same share of positive examples in each fold.',
		section: '#stratified-k-fold'
	},
	{
		id: 't32-q7',
		type: 'numeric',
		prompt: 'A dataset has 40 samples. How many rounds does LOOCV need?',
		answer: 40,
		explanation: 'Each sample is the test set once.',
		section: '#leave-one-out-cross-validation-loocv'
	},
	{
		id: 't32-q8',
		type: 'single',
		prompt: 'Why must we not shuffle time series data?',
		options: [
			'It has no labels',
			'It is too large',
			'It has only one feature',
			'The model would learn from the future to predict the past'
		],
		answer: 3,
		explanation: 'We must train on past data and test on future data.',
		section: '#time-series-cross-validation'
	},
	{
		id: 't32-q9',
		type: 'single',
		prompt:
			'A tree of depth 2 has an average accuracy of 0.81, depth 5 has 0.88 and depth 20 has 0.83. Which depth should we choose?',
		options: ['2', '5', '20', 'Any of them'],
		answer: 1,
		explanation: 'Depth 5 has the best average score. Depth 2 underfits and depth 20 overfits.',
		section: '#worked-example-choosing-the-depth-of-a-tree'
	},
	{
		id: 't32-q10',
		type: 'single',
		prompt: 'When should we scale the features in cross-validation?',
		options: [
			'Once, on the whole dataset',
			'Only on the test fold',
			'Again inside each training part',
			'Never'
		],
		answer: 2,
		explanation:
			'If we scale all the data first, information leaks from the test fold into the training.',
		section: '#limitations-of-cross-validation'
	}
];
