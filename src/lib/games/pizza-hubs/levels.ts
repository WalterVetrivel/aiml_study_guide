/** The five days of Pizza Hubs. The level tests prove that each one needs the idea that it teaches. */
import type { Lesson, Puzzle } from '../types';
import type { Point } from './rules';

/** A question about one step of the algorithm. The engine knows the right answer. */
export type Task =
	{ kind: 'house'; house: number } | { kind: 'move'; hub: number; places: Point[]; right: number };

export interface Level {
	brief: string;
	houses: Point[];
	/** How many tries the student has. In level 1, how many mistakes are too many. */
	days: number;
	/** The hubs start here, if the student does not choose */
	start?: Point[];
	/** Level 1: the student does two rounds by hand. One list for each step. */
	rounds?: Task[][];
	/** The number of hubs, or the numbers to choose from */
	hubs: number | number[];
	/** Houses where a hub can start */
	spots?: number[];
	/** Houses that can get their own courier */
	apart?: number[];
	/** The most that a day may cost */
	budget?: number;
	why: string;
	lost: string;
	lesson: Lesson;
	puzzles: Puzzle[];
}

const topic = '/unit-5/k-means';

/** Five houses around a place */
const five = (x: number, y: number): Point[] => [
	[x, y],
	[x + 1.4, y + 0.8],
	[x - 1.2, y + 1],
	[x + 0.4, y - 1.5],
	[x - 1, y - 1.1]
];
const four = (x: number, y: number): Point[] => [
	[x, y],
	[x + 1.3, y + 0.7],
	[x - 1.1, y + 1],
	[x + 0.3, y - 1.3]
];

export const levels: Level[] = [
	{
		brief:
			'Two pizza hubs opened in the wrong places. Do k-means by hand, and find better places for them.',
		houses: [
			[2, 4],
			[4, 2],
			[5, 6],
			[7, 4],
			[12, 9],
			[14, 12],
			[15, 8],
			[17, 11]
		],
		start: [
			[3, 9],
			[9, 3]
		],
		hubs: 2,
		days: 3,
		rounds: [
			[
				{ kind: 'house', house: 2 },
				{ kind: 'house', house: 1 }
			],
			[
				{
					kind: 'move',
					hub: 0,
					places: [
						[2, 4],
						[3.5, 5],
						[5.5, 9]
					],
					right: 1
				}
			],
			[{ kind: 'house', house: 3 }],
			[
				{
					kind: 'move',
					hub: 1,
					places: [
						[12, 9],
						[17, 7.5],
						[14.5, 10]
					],
					right: 2
				}
			]
		],
		why: 'You repeated two steps: give each house to its nearest hub, and move each hub to the mean of its houses. When no house changes its hub, k-means stops.',
		lost: 'Each house goes to the hub with the shortest line. Each hub goes to the middle of its own houses, not to one of them.',
		lesson: { path: `${topic}#algorithm-steps`, title: 'Algorithm steps' },
		puzzles: [
			{
				question: 'A hub has houses at (2, 4), (4, 2) and (6, 6). Where does it move?',
				options: ['(4, 4)', '(12, 12)', '(4, 2)', '(6, 6)'],
				answer: 0,
				why: 'The mean is ((2 + 4 + 6) ÷ 3, (4 + 2 + 6) ÷ 3) = (4, 4).'
			},
			{
				question: 'When does k-means stop?',
				options: [
					'When no point changes its cluster',
					'When every cluster has the same size',
					'When the error is 0',
					'After K rounds'
				],
				answer: 0,
				why: 'If the assignments stay the same, the means also stay the same.'
			}
		]
	},
	{
		brief:
			'This town needs 4 hubs. Choose where they start, and k-means moves them. No pizza may be late.',
		houses: [...five(3.5, 3.5), ...five(4, 11.5), ...five(16, 4), ...five(15.5, 11.5)],
		hubs: 4,
		spots: [0, 4, 3, 6, 11, 16, 18],
		days: 2,
		why: 'Your hubs started far apart, so each group of houses got its own hub. K-means++ chooses the starting points in this way.',
		lost: 'K-means only moves a hub to the middle of its own houses, so it can stop at a bad result. Start with the hubs far apart, one in each group.',
		lesson: {
			path: `${topic}#choosing-the-starting-centroids`,
			title: 'Choosing the starting centroids'
		},
		puzzles: [
			{
				question: 'You run k-means twice on the same data, and get different clusters. Why?',
				options: [
					'The starting centroids were different',
					'K-means never stops',
					'The data had labels',
					'The error went up in each round'
				],
				answer: 0,
				why: 'K-means can stop at a local minimum, and the start decides which one.'
			},
			{
				question: 'What do people do about this in practice?',
				options: [
					'Run it several times, and keep the smallest error',
					'Run it once with a very large K',
					'Remove half of the points',
					'Start all centroids at the same point'
				],
				answer: 0,
				why: 'Different starts give different results, and the smallest error is the best one.'
			}
		]
	},
	{
		brief:
			'How many hubs do you need? Each hub costs ₹4,000 a day, and long deliveries cost money too.',
		houses: [...five(3.5, 4), ...five(9.5, 11.5), ...five(16, 4.5)],
		hubs: [1, 2, 3, 4, 5, 6],
		days: 3,
		budget: 16000,
		why: 'With 3 hubs the error became much smaller. After that, one more hub helped only a little. This bend in the curve is the elbow.',
		lost: 'More hubs always make the error smaller, but each one costs rent. Look for the number after which the error almost stops falling.',
		lesson: { path: `${topic}#choosing-k`, title: 'Choosing K' },
		puzzles: [
			{
				question:
					'The errors for K = 1 to 5 are 90, 40, 12, 10 and 9. Which K does the elbow method choose?',
				options: ['3', '1', '2', '5'],
				answer: 0,
				why: 'The error falls a lot until K = 3, and only a little after it.'
			},
			{
				question: 'What is the error if every house has its own hub?',
				options: ['0', '1', 'The same as with one hub', 'It is infinite'],
				answer: 0,
				why: 'Each distance is 0. But so many clusters are not useful.'
			}
		]
	},
	{
		brief:
			'One house can get its own courier, and then the 2 hubs do not count it. Which one should it be?',
		houses: [...five(4, 5), ...five(10.5, 9.5), [18.7, 1.2]],
		start: [
			[4, 5],
			[10.5, 9.5]
		],
		hubs: 2,
		apart: [3, 10, 8],
		days: 2,
		why: 'The house far away is an outlier. It pulled a hub away from all the other houses, because the mean counts every point.',
		lost: 'Look at the hub that stands between its houses and the lonely house far away. The mean moves towards that one house.',
		lesson: {
			path: `${topic}#advantages-disadvantages-and-applications`,
			title: 'Advantages and disadvantages'
		},
		puzzles: [
			{
				question: 'Why does one outlier change a centroid so much?',
				options: [
					'The centroid is the mean of all its points',
					'The centroid is always the outlier',
					'K becomes larger',
					'Outliers have no distance'
				],
				answer: 0,
				why: 'A value that is far away changes the mean a lot, also when it is only one value.'
			}
		]
	},
	{
		brief: 'Your biggest town. Choose the hubs, their starts, and who gets a courier for ₹2,000.',
		houses: [
			...four(3, 3.2),
			...four(3.5, 10),
			...four(9.5, 6.5),
			...four(15.5, 11.8),
			[18.8, 1.2]
		],
		hubs: [2, 3, 4, 5],
		spots: [0, 3, 4, 9, 11, 12, 15],
		apart: [3, 11, 16],
		days: 3,
		budget: 21000,
		why: 'You removed the outlier, chose K at the elbow and started far apart. These are the three weak points of k-means, and you took care of all of them.',
		lost: 'First, find the lonely house, and give it the courier. Then count the groups that are left, and put one start in each group.',
		lesson: {
			path: `${topic}#advantages-disadvantages-and-applications`,
			title: 'Advantages and disadvantages'
		},
		puzzles: [
			{
				question: 'For which shape of clusters does k-means work best?',
				options: [
					'Round, and similar in size',
					'Long and thin',
					'One ring around another',
					'One very large and one very small'
				],
				answer: 0,
				why: 'Each point goes to the nearest centre, so round groups of similar size fit best.'
			},
			{
				question: 'K-means has no labels to learn from. What type of learning is it?',
				options: [
					'Unsupervised learning',
					'Supervised learning',
					'Reinforcement learning',
					'Regression'
				],
				answer: 0,
				why: 'It finds groups by itself, without correct answers.'
			}
		]
	}
];
