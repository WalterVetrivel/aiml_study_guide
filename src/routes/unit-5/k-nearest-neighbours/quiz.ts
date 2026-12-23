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
		section: '#worked-example-classify-the-point-3-3'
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
		prompt: 'Which part of an instance-based learner decides which examples to keep?',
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
	},
	{
		id: 't39-q9',
		type: 'numeric',
		prompt: 'What is the Euclidean distance between (1, 2) and (4, 6)?',
		answer: 5,
		explanation: '√(3² + 4²) = √25 = 5.',
		section: '#worked-example-three-distances'
	},
	{
		id: 't39-q10',
		type: 'numeric',
		prompt: 'What is the Hamming distance between (red, large, round) and (blue, small, round)?',
		answer: 2,
		explanation: 'The colour and the size are different. The shape is the same.',
		section: '#worked-example-three-distances'
	},
	{
		id: 't39-q11',
		type: 'single',
		prompt:
			'In order of distance, the neighbours of a point are B, A, A, B, A. What does KNN predict for K = 1 and for K = 5?',
		options: ['A and A', 'B and A', 'A and B', 'B and B'],
		answer: 1,
		explanation: 'With K = 1, only B counts. With K = 5, A has 3 votes and B has 2.',
		section: '#worked-example-classify-the-point-4-4'
	},
	{
		id: 't39-q12',
		type: 'numeric',
		prompt:
			'The four nearest houses cost 30, 34, 36 and 40 lakh. What price does KNN predict for K = 4, in lakh?',
		answer: 35,
		explanation: '(30 + 34 + 36 + 40) ÷ 4 = 140 ÷ 4 = 35.',
		section: '#worked-example-regression'
	},
	{
		id: 't39-q13',
		type: 'single',
		prompt:
			'One feature is income in rupees and another is age in years. What should we do before we use KNN?',
		options: [
			'Scale the features',
			'Choose a larger K',
			'Remove the age',
			'Use the Hamming distance'
		],
		answer: 0,
		explanation:
			'Income has much larger numbers, so it would decide the distance almost by itself.',
		section: '#feature-scaling'
	},
	{
		id: 't39-q14',
		type: 'single',
		prompt: 'There are two classes. Why do we often use an odd value of K?',
		options: [
			'It is faster',
			'It needs less memory',
			'A tie is not possible',
			'It reduces the distance'
		],
		answer: 2,
		explanation: 'With an odd K and two classes, one class always has more votes.',
		section: '#steps-to-choose-k'
	},
	{
		id: 't39-q15',
		type: 'single',
		prompt:
			'Which method solves a new problem by finding a similar past case and adapting its solution?',
		options: [
			'Self-organising map',
			'Case-based reasoning',
			'K-means',
			'Learning vector quantisation'
		],
		answer: 1,
		explanation: 'Case-based reasoning keeps past cases and their solutions.',
		section: '#instance-based-algorithms'
	}
];
