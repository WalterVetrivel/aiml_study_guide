import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't19-q1',
		type: 'single',
		prompt: 'Which task groups similar data points together?',
		options: ['Regression', 'Clustering', 'Classification', 'Association rule learning'],
		answer: 1,
		explanation: 'Clustering makes groups from unlabelled data.',
		section: '#clustering'
	},
	{
		id: 't19-q2',
		type: 'single',
		prompt: 'What does the first principal component of PCA show?',
		options: [
			'The direction with the smallest variance',
			'The average of the data',
			'The direction with the largest variance',
			'The number of clusters'
		],
		answer: 2,
		explanation: 'PCA keeps the directions in which the data is most spread out.',
		section: '#principal-component-analysis-pca'
	},
	{
		id: 't19-q3',
		type: 'single',
		prompt: 'Which algorithm finds association rules?',
		options: ['K-means', 'PCA', 'DBSCAN', 'Apriori'],
		answer: 3,
		explanation: 'Apriori finds frequent itemsets and makes rules from them.',
		section: '#apriori-algorithm'
	},
	{
		id: 't19-q4',
		type: 'numeric',
		prompt:
			'There are 10 baskets. Tea is in 5 of them, and tea and sugar are together in 4. What is the confidence of tea → sugar?',
		answer: 0.8,
		tolerance: 0.001,
		explanation: 'Confidence = 4 ÷ 5 = 0.8.',
		section: '#association-rule-learning'
	},
	{
		id: 't19-q5',
		type: 'numeric',
		prompt:
			'There are 10 baskets. Tea is in 5 of them, and tea and sugar are together in 4. What is the support of tea → sugar?',
		answer: 0.4,
		tolerance: 0.001,
		explanation: 'Support = 4 ÷ 10 = 0.4.',
		section: '#association-rule-learning'
	},
	{
		id: 't19-q6',
		type: 'single',
		prompt: 'A bank wants to find unusual transactions, but it has no labels. Which task fits?',
		options: ['Anomaly detection', 'Regression', 'Dimensionality reduction', 'Classification'],
		answer: 0,
		explanation: 'Anomaly detection finds points that are very different from most of the data.',
		section: '#anomaly-detection'
	},
	{
		id: 't19-q7',
		type: 'single',
		prompt:
			'The set "bread, eggs" is not frequent. What does Apriori know about "bread, eggs, milk"?',
		options: [
			'It must be frequent',
			'It cannot be frequent, so there is no need to check it',
			'Its support is higher',
			'It needs one more check'
		],
		answer: 1,
		explanation: 'A larger set cannot occur more often than a smaller set inside it.',
		section: '#apriori-algorithm'
	},
	{
		id: 't19-q8',
		type: 'multiple',
		prompt: 'Which are advantages of dimensionality reduction? Choose all that apply.',
		options: [
			'The data is easier to draw',
			'Algorithms run faster',
			'It adds labels to the data',
			'It can remove noise'
		],
		answer: [0, 1, 3],
		explanation: 'It keeps the essential information in fewer features. It does not make labels.',
		section: '#dimensionality-reduction'
	},
	{
		id: 't19-q9',
		type: 'numeric',
		prompt: 'The confidence of bread → butter is 0.75, and P(butter) = 0.6. What is the lift?',
		answer: 1.25,
		explanation: 'Lift = 0.75 ÷ 0.6 = 1.25. It is more than 1, so bread makes butter more likely.',
		section: '#worked-example-five-transactions'
	},
	{
		id: 't19-q10',
		type: 'single',
		prompt: 'The lift of a rule X → Y is 0.8. What does it mean?',
		options: [
			'X makes Y more likely',
			'X makes Y less likely',
			'X and Y are always together',
			'The rule is used in 80% of baskets'
		],
		answer: 1,
		explanation: 'A lift of less than 1 means that Y is bought less often when X is bought.',
		section: '#association-rule-learning'
	}
];
