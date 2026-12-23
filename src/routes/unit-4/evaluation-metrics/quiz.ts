import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't33-q1',
		type: 'single',
		prompt: 'A normal email is marked as spam. If spam is the positive class, what is this?',
		options: ['True positive', 'False negative', 'False positive', 'True negative'],
		answer: 2,
		explanation: 'The model said positive, and it was wrong.',
		section: '#confusion-matrix'
	},
	{
		id: 't33-q2',
		type: 'numeric',
		prompt: 'TP = 30, FP = 10, FN = 20 and TN = 40. What is the precision?',
		answer: 0.75,
		tolerance: 0.001,
		explanation: '30 ÷ (30 + 10) = 0.75.',
		section: '#classification-metrics'
	},
	{
		id: 't33-q3',
		type: 'numeric',
		prompt: 'TP = 30, FP = 10, FN = 20 and TN = 40. What is the recall?',
		answer: 0.6,
		tolerance: 0.001,
		explanation: '30 ÷ (30 + 20) = 0.6.',
		section: '#classification-metrics'
	},
	{
		id: 't33-q4',
		type: 'numeric',
		prompt: 'TP = 30, FP = 10, FN = 20 and TN = 40. What is the accuracy?',
		answer: 0.7,
		tolerance: 0.001,
		explanation: '(30 + 40) ÷ 100 = 0.7.',
		section: '#classification-metrics'
	},
	{
		id: 't33-q5',
		type: 'single',
		prompt: 'In a test for a dangerous disease, which metric is the most important?',
		options: ['Precision', 'Recall', 'Specificity', 'MAE'],
		answer: 1,
		explanation: 'We do not want to miss a sick patient, so false negatives must be low.',
		section: '#precision-or-recall'
	},
	{
		id: 't33-q6',
		type: 'single',
		prompt: 'What does an AUC of 0.5 mean?',
		options: [
			'A perfect model',
			'All predictions are wrong',
			'Half of the data is missing',
			'The model is no better than guessing'
		],
		answer: 3,
		explanation: 'The ROC curve is then close to the diagonal line.',
		section: '#threshold-and-roc-curve'
	},
	{
		id: 't33-q7',
		type: 'single',
		prompt: 'We lower the threshold of a classifier from 0.5 to 0.3. What happens to recall?',
		options: [
			'It goes up or stays the same',
			'It always goes down',
			'It becomes 0',
			'It does not depend on the threshold'
		],
		answer: 0,
		explanation: 'More examples are marked as positive, so we find more of the real positives.',
		section: '#threshold-and-roc-curve'
	},
	{
		id: 't33-q8',
		type: 'numeric',
		prompt: 'Precision is 0.5 and recall is 1. What is the F1-score? Give two decimal places.',
		answer: 0.67,
		tolerance: 0.01,
		explanation: '2 × (0.5 × 1) ÷ (0.5 + 1) = 1 ÷ 1.5 = 0.67.',
		section: '#classification-metrics'
	}
];
