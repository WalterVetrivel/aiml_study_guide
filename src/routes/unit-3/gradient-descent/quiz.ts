import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't23-q1',
		type: 'single',
		prompt: 'In which direction does gradient descent move the weights?',
		options: [
			'In the direction of the gradient',
			'Opposite to the gradient',
			'In a random direction',
			'Always to the right'
		],
		answer: 1,
		explanation: 'The gradient points uphill, so we move the opposite way to go down.',
		section: '#gradient-descent'
	},
	{
		id: 't23-q2',
		type: 'numeric',
		prompt: 'J(w) = (w − 5)², w = 0 and α = 0.1. What is w after one step?',
		answer: 1,
		tolerance: 0.001,
		explanation: 'The gradient is 2(0 − 5) = −10. The new w is 0 − 0.1 × (−10) = 1.',
		section: '#worked-example-three-steps-towards-4'
	},
	{
		id: 't23-q3',
		type: 'single',
		prompt: 'In gradient descent, the cost goes up in every step. What is the most likely reason?',
		options: [
			'The learning rate is too small',
			'The learning rate is too large',
			'There is too much memory',
			'The function is convex'
		],
		answer: 1,
		explanation:
			'With a very large step, the weight jumps over the minimum and moves away from it.',
		section: '#learning-rate'
	},
	{
		id: 't23-q4',
		type: 'numeric',
		prompt:
			'There are 2000 examples and the mini-batch size is 50. How many updates are there in one epoch?',
		answer: 40,
		explanation: '2000 ÷ 50 = 40 updates.',
		section: '#types-of-gradient-descent'
	},
	{
		id: 't23-q5',
		type: 'single',
		prompt: 'Which type of gradient descent uses one training example for each update?',
		options: [
			'Batch gradient descent',
			'Mini-batch gradient descent',
			'Stochastic gradient descent',
			'Gradient ascent'
		],
		answer: 2,
		explanation: 'SGD updates the weights after each single example.',
		section: '#types-of-gradient-descent'
	},
	{
		id: 't23-q6',
		type: 'single',
		prompt: 'What is a saddle point?',
		options: [
			'The lowest point of the function',
			'The starting point',
			'A point with a very large gradient',
			'A point with zero slope that is a minimum in one direction and a maximum in another'
		],
		answer: 3,
		explanation: 'Gradient descent can slow down or stop at such a point.',
		section: '#local-minima-and-saddle-points'
	},
	{
		id: 't23-q7',
		type: 'single',
		prompt: 'In a deep network, the first layers almost stop learning. What is the problem called?',
		options: ['Vanishing gradient', 'Exploding gradient', 'Overshooting', 'Convergence'],
		answer: 0,
		explanation: 'The gradient becomes very small before it reaches the first layers.',
		section: '#vanishing-and-exploding-gradients'
	},
	{
		id: 't23-q8',
		type: 'single',
		prompt: 'What is the difference between a loss function and a cost function?',
		options: [
			'There is no error in a cost function',
			'Loss is for classification and cost is for regression',
			'Loss is the error of one example, and cost is the average over the training set',
			'Cost is always larger'
		],
		answer: 2,
		explanation: 'The cost function averages the loss over all training examples.',
		section: '#cost-function'
	},
	{
		id: 't23-q9',
		type: 'numeric',
		prompt:
			'The model is ŷ = wx with w = 1. The example is (2, 6), the loss is ½(ŷ − y)² and α = 0.1. What is w after one SGD update?',
		answer: 1.8,
		explanation: 'ŷ = 2, so the gradient is (2 − 6) × 2 = −8. Then w = 1 + 0.8 = 1.8.',
		section: '#worked-example-one-epoch-of-sgd'
	},
	{
		id: 't23-q10',
		type: 'single',
		prompt: 'The minimum of J(w) = (w − 3)² + 1 has a cost of 1. When does gradient descent stop?',
		options: [
			'When the cost is 0',
			'When w is 0',
			'When the gradient is close to 0',
			'It never stops'
		],
		answer: 2,
		explanation: 'At the minimum, the slope is zero. The cost itself does not have to be zero.',
		section: '#worked-example-a-minimum-cost-of-1'
	},
	{
		id: 't23-q11',
		type: 'single',
		prompt:
			'Training stops because the error on the validation set no longer decreases. What is this called?',
		options: ['Gradient clipping', 'Early stopping', 'Overshooting', 'Backpropagation'],
		answer: 1,
		explanation: 'Early stopping also helps to prevent overfitting.',
		section: '#stopping-criteria'
	}
];
