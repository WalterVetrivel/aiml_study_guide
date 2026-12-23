import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't18-q1',
		type: 'single',
		prompt: 'Which problem is a regression problem?',
		options: [
			'Is this email spam?',
			'What will the temperature be tomorrow?',
			'Which digit is in this image?',
			'Does the patient have diabetes?'
		],
		answer: 1,
		explanation: 'Temperature is a continuous number. The other outputs are categories.',
		section: '#two-supervised-tasks'
	},
	{
		id: 't18-q2',
		type: 'single',
		prompt:
			'A photo can have the labels "cat", "tree" and "car" at the same time. What type of classification is this?',
		options: ['Binary', 'Multi-class', 'Multi-label', 'Imbalanced'],
		answer: 2,
		explanation: 'In multi-label classification, one input can have many labels.',
		section: '#types-of-classification'
	},
	{
		id: 't18-q3',
		type: 'numeric',
		prompt: 'The errors of a model are 3, −1 and 2. What is the MAE?',
		answer: 2,
		explanation: '(3 + 1 + 2) ÷ 3 = 2. We use the size of each error, without its sign.',
		section: '#evaluation-metrics-for-regression'
	},
	{
		id: 't18-q4',
		type: 'numeric',
		prompt: 'The errors of a model are 3, −1 and 2. What is the MSE? Give two decimal places.',
		answer: 4.67,
		tolerance: 0.01,
		explanation: '(9 + 1 + 4) ÷ 3 = 14 ÷ 3 = 4.67.',
		section: '#evaluation-metrics-for-regression'
	},
	{
		id: 't18-q5',
		type: 'single',
		prompt: 'Which metric gives large errors a bigger penalty?',
		options: ['MAE', 'MSE', 'Accuracy', 'Recall'],
		answer: 1,
		explanation: 'MSE squares each error, so a large error becomes much larger.',
		section: '#evaluation-metrics-for-regression'
	},
	{
		id: 't18-q6',
		type: 'single',
		prompt: 'What is the goal of a classification algorithm?',
		options: [
			'To find the best-fit line',
			'To reduce the number of features',
			'To predict a continuous value',
			'To find a decision boundary that separates the classes'
		],
		answer: 3,
		explanation: 'The decision boundary divides the inputs into classes.',
		section: '#classification'
	},
	{
		id: 't18-q7',
		type: 'single',
		prompt: 'Logistic regression is used for which task?',
		options: ['Classification', 'Regression only', 'Clustering', 'Association rules'],
		answer: 0,
		explanation: 'It predicts the probability of a class.',
		section: '#common-algorithms-for-classification'
	},
	{
		id: 't18-q8',
		type: 'single',
		prompt: 'Only 1% of transactions are fraud. A model says "normal" every time. What is true?',
		options: [
			'Accuracy and recall are both high',
			'Accuracy is low and recall is high',
			'Accuracy is 99% but recall for fraud is 0',
			'The model is perfect'
		],
		answer: 2,
		explanation: 'The model finds none of the fraud cases, so its recall is 0.',
		section: '#evaluation-metrics-for-classification'
	},
	{
		id: 't18-q9',
		type: 'numeric',
		prompt: 'A spam filter has TP = 40, FN = 10, FP = 5 and TN = 45. What is its recall?',
		answer: 0.8,
		explanation: 'Recall = TP ÷ (TP + FN) = 40 ÷ 50 = 0.8.',
		section: '#worked-example-spam-confusion-matrix'
	},
	{
		id: 't18-q10',
		type: 'numeric',
		prompt: 'A classifier has TP = 40, FN = 10, FP = 5 and TN = 45. What is its accuracy?',
		answer: 0.85,
		explanation: 'Accuracy = (40 + 45) ÷ 100 = 0.85.',
		section: '#worked-example-spam-confusion-matrix'
	},
	{
		id: 't18-q11',
		type: 'single',
		prompt: 'House prices are in lakhs. Which metric is also in lakhs?',
		options: ['MSE', 'RMSE', 'R²', 'Accuracy'],
		answer: 1,
		explanation: 'RMSE is the square root of MSE, so it has the same unit as the price.',
		section: '#evaluation-metrics-for-regression'
	},
	{
		id: 't18-q12',
		type: 'numeric',
		prompt:
			'The squared errors of a model add up to 18. The squared distances of y from its mean add up to 500. What is R²?',
		answer: 0.964,
		tolerance: 0.001,
		explanation: 'R² = 1 − 18 ÷ 500 = 0.964.',
		section: '#worked-example-four-house-prices'
	}
];
