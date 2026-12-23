import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't16-q1',
		type: 'single',
		prompt: 'Which statement describes machine learning best?',
		options: [
			'A person writes every rule by hand',
			'A system learns patterns from data without being explicitly programmed',
			'A computer stores data in tables',
			'A robot follows a fixed list of steps'
		],
		answer: 1,
		explanation: 'Machine learning finds the rules from data and improves with experience.',
		section: '#definition-of-machine-learning'
	},
	{
		id: 't16-q2',
		type: 'single',
		prompt: 'What is a model?',
		options: [
			'The raw data',
			'The computer that runs the program',
			'The person who labels the data',
			'The output of a learning algorithm applied to data'
		],
		answer: 3,
		explanation: 'The model holds the learned patterns and is used to make predictions.',
		section: '#key-components-of-machine-learning'
	},
	{
		id: 't16-q3',
		type: 'single',
		prompt: 'What does generalisation mean?',
		options: [
			'The model works well on new, unseen data',
			'The model remembers all training examples',
			'The model uses general rules written by people',
			'The model trains very fast'
		],
		answer: 0,
		explanation: 'Good results on the training data alone are not enough.',
		section: '#characteristics-of-machine-learning'
	},
	{
		id: 't16-q4',
		type: 'single',
		prompt: 'Which statement about AI, ML and DL is correct?',
		options: [
			'AI is a subset of ML',
			'ML is a subset of DL',
			'DL is a subset of ML, and ML is a subset of AI',
			'AI, ML and DL are the same thing'
		],
		answer: 2,
		explanation: 'The three fields are nested: AI is the largest and DL is the smallest.',
		section: '#ai-machine-learning-and-deep-learning'
	},
	{
		id: 't16-q5',
		type: 'single',
		prompt:
			'A medical expert system uses 500 rules written by doctors. It does not learn from data. What is it?',
		options: [
			'Deep learning',
			'Machine learning, but not AI',
			'AI, but not machine learning',
			'Neither AI nor machine learning'
		],
		answer: 2,
		explanation:
			'Rule-based systems are part of AI. They are not machine learning, because they do not learn from data.',
		section: '#differences-between-ai-ml-and-dl'
	},
	{
		id: 't16-q6',
		type: 'multiple',
		prompt: 'Which are usually true for deep learning? Choose all that apply.',
		options: [
			'It uses neural networks with many layers',
			'It needs only a few examples',
			'It learns features automatically from raw data',
			'It often needs GPUs or TPUs'
		],
		answer: [0, 2, 3],
		explanation: 'Deep learning needs large amounts of data and high computing power.',
		section: '#differences-between-ai-ml-and-dl'
	},
	{
		id: 't16-q7',
		type: 'order',
		prompt: 'Put the steps of a spam detection project in order.',
		options: [
			'Test the model on new emails',
			'Collect emails marked as spam or not spam',
			'Use the model on incoming emails',
			'Train the algorithm on the emails'
		],
		answer: [1, 3, 0, 2],
		explanation: 'First data, then training, then testing, and then prediction.',
		section: '#example-spam-detection'
	},
	{
		id: 't16-q8',
		type: 'single',
		prompt:
			'A model finds a fault in a machine before the machine breaks down. What is this application called?',
		options: [
			'Customer segmentation',
			'Predictive maintenance',
			'Sentiment analysis',
			'Credit scoring'
		],
		answer: 1,
		explanation: 'Predictive maintenance reduces repair costs and lost time.',
		section: '#significance-of-machine-learning'
	},
	{
		id: 't16-q9',
		type: 'single',
		prompt:
			'A program learns to play chess. In Mitchell’s definition, what is the percentage of games that it wins?',
		options: ['The task T', 'The performance measure P', 'The experience E', 'The model'],
		answer: 1,
		explanation:
			'It measures how well the program does the task, so it is the performance measure.',
		section: '#mitchells-definition'
	},
	{
		id: 't16-q10',
		type: 'single',
		prompt: 'In traditional programming, where do the rules come from?',
		options: [
			'A programmer writes them',
			'They are learned from data',
			'The test set gives them',
			'There are no rules'
		],
		answer: 0,
		explanation:
			'In traditional programming, a person writes the rules. In machine learning, the computer learns them from data.',
		section: '#traditional-programming-and-machine-learning'
	},
	{
		id: 't16-q11',
		type: 'order',
		prompt: 'Put these stages of the machine learning life cycle in order.',
		options: [
			'Define the problem',
			'Collect and prepare the data',
			'Train and evaluate the model',
			'Deploy and monitor'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'The life cycle goes from the problem to the data, then to training, and then to use.',
		section: '#machine-learning-life-cycle'
	}
];
