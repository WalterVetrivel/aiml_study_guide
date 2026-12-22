import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't39-q1',
		type: 'single',
		prompt: 'Why is KNN called a lazy learner?',
		options: [
			'It uses only a few features',
			'It does almost no work until it must predict',
			'It gives wrong answers',
			'It needs no data'
		],
		answer: 1,
		explanation:
			'It only stores the training data. The distances are calculated at prediction time.',
		section: '#lazy-learning'
	},
	{
		id: 't39-q2',
		type: 'numeric',
		prompt: 'What is the Euclidean distance between (0, 0) and (6, 8)?',
		answer: 10,
		explanation: '√(36 + 64) = √100 = 10.',
		section: '#distance-measures'
	},
	{
		id: 't39-q3',
		type: 'numeric',
		prompt: 'What is the Manhattan distance between (1, 5) and (4, 1)?',
		answer: 7,
		explanation: '3 + 4 = 7.',
		section: '#distance-measures'
	},
	{
		id: 't39-q4',
		type: 'single',
		prompt:
			'The five nearest neighbours are B, A, B, A, A, in order of distance. What does KNN predict for K = 3?',
		options: ['A', 'B', 'A tie', 'It cannot decide'],
		answer: 1,
		explanation: 'The three nearest are B, A and B.',
		section: '#worked-example-classify-a-new-point'
	},
	{
		id: 't39-q5',
		type: 'single',
		prompt: 'Which distance is used for categories, such as colours?',
		options: ['Euclidean', 'Manhattan', 'Hamming'],
		answer: 2,
		explanation: 'It counts the features that are different.',
		section: '#distance-measures'
	},
	{
		id: 't39-q6',
		type: 'single',
		prompt: 'What happens when K is very small?',
		options: [
			'The boundary is very smooth',
			'The model underfits',
			'Every point gets the same class',
			'The model is unstable and sensitive to noise'
		],
		answer: 3,
		explanation: 'One noisy neighbour can change the answer.',
		section: '#choosing-k'
	},
	{
		id: 't39-q7',
		type: 'single',
		prompt: 'Which part decides which examples to keep?',
		options: [
			'Similarity function',
			'Classification function',
			'Concept description updater',
			'Distance measure'
		],
		answer: 2,
		explanation: 'It records how well the stored examples classify.',
		section: '#components'
	},
	{
		id: 't39-q8',
		type: 'single',
		prompt: 'How is KNN different from k-means?',
		options: [
			'KNN is supervised and k-means is unsupervised',
			'KNN is unsupervised and k-means is supervised',
			'KNN finds clusters',
			'There is no difference'
		],
		answer: 0,
		explanation: 'KNN needs labelled examples.',
		section: '#differences-between-knn-and-k-means'
	}
];
