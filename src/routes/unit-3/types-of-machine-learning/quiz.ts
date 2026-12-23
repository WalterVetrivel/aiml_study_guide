import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't17-q1',
		type: 'single',
		prompt: 'What kind of data does supervised learning use?',
		options: ['Unlabelled data', 'Labelled data', 'No data', 'Only images'],
		answer: 1,
		explanation: 'Each training example has an input and its correct output, the label.',
		section: '#supervised-learning'
	},
	{
		id: 't17-q2',
		type: 'single',
		prompt:
			'A shop groups its customers by what they buy. There are no group names in the data. Which type is this?',
		options: [
			'Supervised learning',
			'Unsupervised learning',
			'Reinforcement learning',
			'None of these'
		],
		answer: 1,
		explanation: 'The data has no labels and the algorithm finds the groups.',
		section: '#unsupervised-learning'
	},
	{
		id: 't17-q3',
		type: 'single',
		prompt:
			'A program plays a game many times. It gets +1 for a win and −1 for a loss. Which type is this?',
		options: [
			'Supervised learning',
			'Unsupervised learning',
			'Semi-supervised learning',
			'Reinforcement learning'
		],
		answer: 3,
		explanation: 'It learns from rewards and penalties by trial and error.',
		section: '#reinforcement-learning'
	},
	{
		id: 't17-q4',
		type: 'single',
		prompt:
			'A hospital has 100 labelled X-rays and 10,000 unlabelled X-rays, and wants to use all of them. Which type fits best?',
		options: [
			'Semi-supervised learning',
			'Reinforcement learning',
			'Supervised learning',
			'Regression'
		],
		answer: 0,
		explanation: 'It uses a small amount of labelled data with a large amount of unlabelled data.',
		section: '#semi-supervised-learning'
	},
	{
		id: 't17-q5',
		type: 'single',
		prompt: 'In house price prediction, which one is the label?',
		options: ['The number of rooms', 'The location', 'The price of the house', 'The area'],
		answer: 2,
		explanation: 'The label is the output that the model predicts. The others are features.',
		section: '#key-components'
	},
	{
		id: 't17-q6',
		type: 'single',
		prompt: 'Why must we not tune the model on the test set?',
		options: [
			'The test set is too large',
			'The test set has no labels',
			'It makes training slow',
			'The test result becomes too good and we cannot trust it'
		],
		answer: 3,
		explanation:
			'The test set must be new to the model, so that it shows how the model works on unseen data.',
		section: '#steps-to-train-a-supervised-model'
	},
	{
		id: 't17-q7',
		type: 'order',
		prompt: 'Put the steps to train a supervised model in order.',
		options: [
			'Split it into training and test sets',
			'Evaluate on the test set',
			'Collect and clean the data',
			'Deploy the model',
			'Train the model'
		],
		answer: [2, 0, 4, 1, 3],
		explanation: 'The data comes first and deployment comes last.',
		section: '#steps-to-train-a-supervised-model'
	},
	{
		id: 't17-q8',
		type: 'single',
		prompt: 'Why is unsupervised learning difficult to evaluate?',
		options: [
			'It uses too many labels',
			'There is no correct answer to compare with',
			'It gives only numbers',
			'It always gives the same result'
		],
		answer: 1,
		explanation: 'Without labels, we cannot calculate measures such as accuracy.',
		section: '#comparison-of-the-types'
	},
	{
		id: 't17-q9',
		type: 'single',
		prompt: 'Which is a disadvantage of supervised learning?',
		options: [
			'It cannot predict numbers',
			'It cannot be evaluated',
			'Labelling the data is slow and costs money',
			'It needs an environment'
		],
		answer: 2,
		explanation: 'Every training example needs a label, and people often have to add it by hand.',
		section: '#advantages-and-disadvantages'
	}
];
