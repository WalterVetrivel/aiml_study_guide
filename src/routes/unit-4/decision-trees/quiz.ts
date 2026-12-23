import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't30-q1',
		type: 'numeric',
		prompt: 'A node has 8 examples, and all are Yes. What is its entropy?',
		answer: 0,
		explanation: 'The group is pure, so its entropy is 0.',
		section: '#entropy'
	},
	{
		id: 't30-q2',
		type: 'numeric',
		prompt: 'A node has 5 Yes and 5 No. What is its Gini index?',
		answer: 0.5,
		tolerance: 0.001,
		explanation: '1 − 0.5² − 0.5² = 0.5.',
		section: '#gini-index'
	},
	{
		id: 't30-q3',
		type: 'numeric',
		prompt: 'A node has 3 Yes and 1 No. What is its Gini index? Give three decimal places.',
		answer: 0.375,
		tolerance: 0.001,
		explanation: '1 − 0.75² − 0.25² = 1 − 0.5625 − 0.0625 = 0.375.',
		section: '#gini-index'
	},
	{
		id: 't30-q4',
		type: 'single',
		prompt: 'ID3 chooses the feature with which value?',
		options: [
			'The lowest information gain',
			'The highest entropy after the split',
			'The highest information gain',
			'The largest number of values'
		],
		answer: 2,
		explanation: 'A high gain means that the groups after the split are purer.',
		section: '#information-gain'
	},
	{
		id: 't30-q5',
		type: 'single',
		prompt: 'Which algorithm uses the Gini index?',
		options: ['CART', 'ID3', 'C4.5', 'Apriori'],
		answer: 0,
		explanation: 'CART uses the Gini index and always makes two branches.',
		section: '#gain-ratio'
	},
	{
		id: 't30-q6',
		type: 'single',
		prompt:
			'In the play tennis tree, all 4 Overcast days are Yes. Why does the Overcast branch become a leaf?',
		options: [
			'It has the most examples',
			'All its examples are Yes',
			'It has no examples',
			'Its entropy is 1'
		],
		answer: 1,
		explanation: 'The branch is pure: 4 Yes and 0 No.',
		section: '#worked-example-the-root-node'
	},
	{
		id: 't30-q7',
		type: 'single',
		prompt: 'What is post-pruning?',
		options: [
			'Stopping the tree when it reaches a depth limit',
			'Adding more branches',
			'Removing examples with noise',
			'Growing the full tree and then cutting branches that do not help'
		],
		answer: 3,
		explanation: 'Pre-pruning stops the growth early.',
		section: '#stopping-and-pruning'
	},
	{
		id: 't30-q8',
		type: 'multiple',
		prompt: 'Which are disadvantages of decision trees? Choose all that apply.',
		options: [
			'They easily overfit',
			'They need feature scaling',
			'A small change in the data can change the tree a lot',
			'They are hard to understand'
		],
		answer: [0, 2],
		explanation:
			'Trees need no scaling and are easy to understand, but they overfit and are unstable.',
		section: '#advantages-disadvantages-and-applications'
	},
	{
		id: 't30-q9',
		type: 'numeric',
		prompt: 'A node has 6 Yes samples and 2 No samples. What is its Gini index?',
		answer: 0.375,
		tolerance: 0.001,
		explanation: '1 − (0.75² + 0.25²) = 1 − 0.625 = 0.375.',
		section: '#worked-example-impurity-of-a-node'
	},
	{
		id: 't30-q10',
		type: 'single',
		prompt:
			'A full tree is grown first. Then branches that do not help are replaced with leaves. What is this called?',
		options: ['Bagging', 'Early stopping', 'Pre-pruning', 'Post-pruning'],
		answer: 3,
		explanation: 'Post-pruning starts after the full tree has grown.',
		section: '#stopping-and-pruning'
	}
];
