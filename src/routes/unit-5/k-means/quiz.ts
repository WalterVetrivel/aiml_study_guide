import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't38-q1',
		type: 'single',
		prompt: 'What data does unsupervised learning use?',
		options: ['Labelled data', 'Unlabelled data', 'Only images', 'Only numbers from 0 to 1'],
		answer: 1,
		explanation: 'There are no correct answers in the data.',
		section: '#unsupervised-learning'
	},
	{
		id: 't38-q2',
		type: 'single',
		prompt: 'What is the centroid of a cluster?',
		options: [
			'Its largest point',
			'Its first point',
			'The mean of its points',
			'The point farthest from the others'
		],
		answer: 2,
		explanation: 'The update step moves the centroid to the mean.',
		section: '#k-means-clustering'
	},
	{
		id: 't38-q3',
		type: 'order',
		prompt: 'Put the steps of k-means in order.',
		options: [
			'Move each centroid to the mean of its points',
			'Choose K and the starting centroids',
			'Stop when the assignments do not change',
			'Give each point to its nearest centroid'
		],
		answer: [1, 3, 0, 2],
		explanation: 'Steps 2 and 3 are repeated until nothing changes.',
		section: '#algorithm-steps'
	},
	{
		id: 't38-q4',
		type: 'numeric',
		prompt: 'A cluster has the points 4, 6 and 11. What is its centroid?',
		answer: 7,
		explanation: '(4 + 6 + 11) ÷ 3 = 7.',
		section: '#worked-example-six-numbers'
	},
	{
		id: 't38-q5',
		type: 'single',
		prompt: 'The centroids are 3 and 11. To which centroid does the point 6 belong?',
		options: ['3', '11', 'Both', 'None'],
		answer: 0,
		explanation: 'The distances are 3 and 5. The nearest centroid is 3.',
		section: '#worked-example-six-numbers'
	},
	{
		id: 't38-q6',
		type: 'single',
		prompt: 'What happens to the reconstruction error during k-means?',
		options: ['It always goes up', 'It goes up and down', 'It never goes up', 'It is always 0'],
		answer: 2,
		explanation: 'Both steps keep the error the same or make it smaller.',
		section: '#reconstruction-error'
	},
	{
		id: 't38-q7',
		type: 'single',
		prompt: 'What does the elbow method choose?',
		options: [
			'The starting centroids',
			'The distance measure',
			'The number of features',
			'The number of clusters'
		],
		answer: 3,
		explanation: 'We choose the K where the error curve bends.',
		section: '#choosing-k'
	},
	{
		id: 't38-q8',
		type: 'single',
		prompt: 'What are the centroids in colour quantisation?',
		options: [
			'The pixels of the image',
			'The colours of the palette',
			'The rows of the image',
			'The number of bits'
		],
		answer: 1,
		explanation: 'Each pixel is replaced with its nearest centroid colour.',
		section: '#application-colour-quantisation'
	}
];
