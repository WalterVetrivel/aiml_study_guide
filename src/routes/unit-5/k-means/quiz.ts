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
		prompt: 'In k-means, the centroids are 3 and 11. To which centroid does the point 6 belong?',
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
	},
	{
		id: 't38-q9',
		type: 'single',
		prompt:
			'In k-means, the centroids are (1, 1) and (5, 7). To which cluster does the point (1.5, 2) belong?',
		options: ['The cluster of (1, 1)', 'The cluster of (5, 7)', 'Both clusters', 'Neither cluster'],
		answer: 0,
		explanation: 'Its distance to (1, 1) is 1.12, and its distance to (5, 7) is 6.10.',
		section: '#worked-example-seven-points'
	},
	{
		id: 't38-q10',
		type: 'numeric',
		prompt:
			'A cluster has the points (1, 1) and (1.5, 2). What is the first coordinate of its centroid?',
		answer: 1.25,
		tolerance: 0.01,
		explanation: '(1 + 1.5) ÷ 2 = 1.25.',
		section: '#worked-example-seven-points'
	},
	{
		id: 't38-q11',
		type: 'single',
		prompt:
			'The WCSS is 37 for K = 1, 8.5 for K = 2, 5.5 for K = 3 and 4 for K = 4. Which K does the elbow method choose?',
		options: ['1', '2', '3', '4'],
		answer: 1,
		explanation: 'The WCSS falls a lot from K = 1 to 2, and only a little after that.',
		section: '#choosing-k'
	},
	{
		id: 't38-q12',
		type: 'single',
		prompt: 'What does k-means++ do?',
		options: [
			'It chooses K',
			'It gives each point a probability',
			'It chooses starting centroids that are far apart',
			'It removes outliers'
		],
		answer: 2,
		explanation: 'Starting centroids that are far apart usually give a better result.',
		section: '#choosing-the-starting-centroids'
	},
	{
		id: 't38-q13',
		type: 'numeric',
		prompt:
			'For a point, the average distance to its own cluster is a = 2, and to the nearest other cluster it is b = 8. What is its silhouette score?',
		answer: 0.75,
		explanation: '(8 − 2) ÷ 8 = 0.75.',
		section: '#silhouette-score'
	},
	{
		id: 't38-q14',
		type: 'numeric',
		prompt:
			'A cluster has the numbers 10, 11 and 12. Its centroid is 11. What is its sum of squared errors?',
		answer: 2,
		explanation: '1 + 0 + 1 = 2.',
		section: '#worked-example-six-numbers'
	},
	{
		id: 't38-q15',
		type: 'single',
		prompt: 'Why do we run k-means several times with different starts?',
		options: [
			'To find K',
			'To label the data',
			'Because it never stops',
			'Because the result depends on the starting centroids'
		],
		answer: 3,
		explanation: 'K-means can stop at a local minimum. We keep the result with the smallest error.',
		section: '#choosing-the-starting-centroids'
	}
];
