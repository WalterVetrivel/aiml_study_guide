/** The five valleys of Foggy Valley. The level tests prove that each one needs the idea that it teaches. */
import type { Lesson, Puzzle } from '../types';
import { bowl, twoValleys, type Errors, type Spot, type Valley } from './rules';

export interface Level {
	brief: string;
	valley: Valley;
	start: Spot;
	/** The learning rates that the student can choose */
	rates: number[];
	/** Steps, or minutes when there are guides */
	budget: number;
	/** The second star needs no more than this */
	goal: number;
	/**
	 * Eight guides who each know the slope only roughly. Asking one takes a minute. Without
	 * guides, the student feels the exact slope, and a step has no other cost.
	 */
	guides?: {
		errors: Errors;
		/** The order in which they take turns */
		order: number[];
		/** How many guides the student can ask for one step */
		sizes: number[];
	};
	why: string;
	lost: string;
	lesson: Lesson;
	puzzles: Puzzle[];
}

const topic = '/unit-3/gradient-descent';
const errors = (list: [number, number][]): Errors => list.map(([x, y]) => ({ x, y }));

export const levels: Level[] = [
	{
		brief:
			'You cannot see the camp, but you feel the slope. Choose a learning rate, and take a step.',
		valley: bowl(1, 1, 1, -0.5),
		start: { x: -3.2, y: 3 },
		rates: [0.03, 0.3, 1.2],
		budget: 6,
		goal: 4,
		why: 'With a learning rate of 0.3, each step was long at first. Near the bottom the slope is smaller, so the steps became smaller by themselves.',
		lost: 'With 0.03 the steps are too small, and with 1.2 you jump over the whole valley. Try the one between them.',
		lesson: { path: `${topic}#learning-rate`, title: 'Learning rate' },
		puzzles: [
			{
				question: 'The gradient points uphill. Which way does gradient descent go?',
				options: [
					'The opposite way',
					'The same way',
					'Always to the left',
					'Straight to the lowest point'
				],
				answer: 0,
				why: 'The update subtracts the learning rate × the gradient, so it goes downhill.'
			},
			{
				question: 'w = 5, the gradient is 4 and α = 0.5. What is the new w?',
				options: ['3', '7', '1', '4.5'],
				answer: 0,
				why: 'w − α × gradient = 5 − 0.5 × 4 = 3.'
			}
		]
	},
	{
		brief:
			'This valley is long, with steep sides. If a step is too long, you bounce from side to side.',
		valley: bowl(0.25, 1.4, 2.5, 0),
		start: { x: -4.8, y: 1.4 },
		rates: [0.05, 0.3, 0.6, 0.8],
		budget: 11,
		goal: 9,
		why: 'With 0.6 you crossed the valley in each step, but each time you were a little lower. With 0.8 you land higher and higher on the other side. This is called diverging.',
		lost: 'Look at the height after each step. If it goes up, the learning rate is too large. If you are slow on the flat ground, it is too small.',
		lesson: { path: `${topic}#learning-rate`, title: 'Learning rate' },
		puzzles: [
			{
				question: 'The cost goes up after every step. What should you change?',
				options: [
					'Use a smaller learning rate',
					'Use a larger learning rate',
					'Take more steps',
					'Start with different weights'
				],
				answer: 0,
				why: 'The steps jump over the minimum and land higher each time. Smaller steps fix this.'
			},
			{
				question: 'What often helps when a valley is long in one direction and steep in the other?',
				options: [
					'Scaling the features',
					'Removing the cost function',
					'A learning rate of 1',
					'Fewer training examples'
				],
				answer: 0,
				why: 'Scaled features make the valley rounder, so one learning rate suits every direction.'
			}
		]
	},
	{
		brief:
			'Eight guides know the slope. Each one is a little wrong, but their mean is exact. Asking takes time.',
		valley: bowl(1, 1, 1.5, 1.2),
		start: { x: -4.5, y: -4 },
		rates: [0.1, 0.3],
		budget: 10,
		goal: 6,
		guides: {
			errors: errors([
				[4, 1],
				[-3, 3],
				[1, -4],
				[-4, -2],
				[3, 3],
				[-1, 4],
				[2, -3],
				[-2, -2]
			]),
			order: [2, 5, 0, 7, 4, 3, 6, 1],
			sizes: [1, 4, 8]
		},
		why: 'One guide was enough to know roughly which way is down, so you could take many quick steps. This is stochastic gradient descent, or SGD.',
		lost: 'Asking all eight guides takes 8 minutes for one step. One guide gives a rough direction in 1 minute.',
		lesson: { path: `${topic}#types-of-gradient-descent`, title: 'Types of gradient descent' },
		puzzles: [
			{
				question:
					'There are 1,000 training examples. How many updates does SGD make in one epoch, with one example for each update?',
				options: ['1,000', '1', '32', '2,000'],
				answer: 0,
				why: 'Each example gives one update. Batch gradient descent makes only 1 update in an epoch.'
			},
			{
				question: 'You ask 4 of the 8 guides for each step. Which type is this?',
				options: [
					'Mini-batch gradient descent',
					'Batch gradient descent',
					'Stochastic gradient descent with one example',
					'Gradient ascent'
				],
				answer: 0,
				why: 'A mini-batch is a small group. It is between one example and all of them.'
			}
		]
	},
	{
		brief: 'These guides make big mistakes. Come near the camp quickly, and then be careful.',
		valley: bowl(1, 1, 2, -1.5),
		start: { x: -4.5, y: 4.5 },
		rates: [0.1, 0.4],
		budget: 14,
		goal: 8,
		guides: {
			errors: errors([
				[-6, -4],
				[4, -2],
				[4, -1],
				[-6, -5],
				[-2, 5],
				[3, 3],
				[-3, 6],
				[6, -2]
			]),
			order: [0, 1, 5, 7, 2, 3, 4, 6],
			sizes: [1, 8]
		},
		why: 'Long steps brought you near the camp, and then short steps made the mistakes of the guides small. SGD needs a learning rate that becomes smaller over time.',
		lost: 'With 0.4 all the time, the noise pushes you around the camp. With 0.1 all the time, you are too slow. Start with one, and change to the other.',
		lesson: {
			path: `${topic}#stochastic-gradient-descent`,
			title: 'Stochastic gradient descent'
		},
		puzzles: [
			{
				question: 'Why does SGD often use a learning rate that becomes smaller?',
				options: [
					'So that it settles near the minimum',
					'So that each update uses more examples',
					'So that the gradient becomes exact',
					'So that it can climb uphill'
				],
				answer: 0,
				why: 'The noise stays, but smaller steps make its effect small.'
			}
		]
	},
	{
		brief:
			'There are two valleys, and the camp is in the deeper one on the right. The first slope is very steep.',
		valley: twoValleys(),
		start: { x: -5.4, y: 2.5 },
		rates: [0.05, 0.3],
		budget: 16,
		goal: 8,
		guides: {
			errors: errors([
				[-1, 0],
				[-3, -1],
				[0, 2],
				[6, -1],
				[-1, 2],
				[-5, -1],
				[2, -1],
				[2, 0]
			]),
			order: [1, 5, 4, 2, 3, 0, 7, 6],
			sizes: [1, 8]
		},
		why: 'The bottom of the left valley is a local minimum: the true slope there is zero. The noise of one guide and a large learning rate pushed you out of it.',
		lost: 'All eight guides together say that the bottom of the left valley is flat, so you stay there. One noisy guide and long steps can push you over the ridge.',
		lesson: {
			path: `${topic}#local-minima-and-saddle-points`,
			title: 'Local minima and saddle points'
		},
		puzzles: [
			{
				question: 'What is a local minimum?',
				options: [
					'Lower than the points near it, but not the lowest of all',
					'The lowest point of the whole function',
					'A point where the slope is very steep',
					'The highest point near the start'
				],
				answer: 0,
				why: 'The lowest point of all is the global minimum. In this land, the camp was there.'
			},
			{
				question: 'Which model has only one minimum, so that this problem cannot happen?',
				options: [
					'Linear regression',
					'A deep neural network',
					'Every model',
					'Only models trained with SGD'
				],
				answer: 0,
				why: 'The mean squared error of a line is a convex bowl. Neural networks have many valleys.'
			}
		]
	}
];
