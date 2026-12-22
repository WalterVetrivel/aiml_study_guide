import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't37-q1',
		type: 'single',
		prompt: 'What does each new learner do in boosting?',
		options: [
			'It copies the first learner',
			'It uses a random subset of features',
			'It concentrates on the mistakes of the previous learners',
			'It removes the wrong examples'
		],
		answer: 2,
		explanation: 'The learners are trained in sequence.',
		section: '#boosting'
	},
	{
		id: 't37-q2',
		type: 'single',
		prompt: 'What is a weak learner?',
		options: [
			'A learner with an error probability less than 1/2',
			'A learner that is always wrong',
			'A learner with an error of 0',
			'A learner without training data'
		],
		answer: 0,
		explanation: 'It is only a little better than guessing.',
		section: '#weak-and-strong-learners'
	},
	{
		id: 't37-q3',
		type: 'single',
		prompt: 'In the original algorithm, d1 and d2 disagree. What happens?',
		options: [
			'The answer of d1 is used',
			'There is no answer',
			'The answer of d2 is used',
			'The answer of d3 is used'
		],
		answer: 3,
		explanation: 'The third learner decides when the first two disagree.',
		section: '#the-original-boosting-algorithm'
	},
	{
		id: 't37-q4',
		type: 'numeric',
		prompt: 'There are 20 training examples. What is the first weight of each example in AdaBoost?',
		answer: 0.05,
		explanation: 'The first weight is 1/N = 1/20.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q5',
		type: 'numeric',
		prompt: 'A learner has error ε = 0.2. What is β?',
		answer: 0.25,
		explanation: 'β = 0.2 ÷ 0.8 = 0.25.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q6',
		type: 'single',
		prompt: 'What happens to the weight of a wrongly classified example after normalising?',
		options: ['It becomes 0', 'It increases', 'It decreases', 'It stays the same'],
		answer: 1,
		explanation: 'The correct examples become smaller, so the wrong ones have a larger share.',
		section: '#worked-example-three-rounds'
	},
	{
		id: 't37-q7',
		type: 'single',
		prompt: 'Which learner has the largest vote in AdaBoost?',
		options: [
			'The first learner',
			'The last learner',
			'The learner with the smallest error',
			'All votes are equal'
		],
		answer: 2,
		explanation: 'The vote is log((1 − ε)/ε), which is larger for a small error.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q8',
		type: 'order',
		prompt: 'Put the steps of one AdaBoost round in order.',
		options: [
			'Find the weighted error',
			'Train a weak learner on the weighted examples',
			'Normalise the weights',
			'Multiply the weights of the correct examples by β'
		],
		answer: [1, 0, 3, 2],
		explanation: 'The new weights are ready for the next learner after normalising.',
		section: '#algorithm-steps'
	}
];
