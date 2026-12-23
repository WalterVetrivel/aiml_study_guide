import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't37-q1',
		type: 'single',
		prompt: 'What does each new learner do in boosting?',
		options: [
			'It copies the first learner',
			'It uses a random subset of features',
			'It concentrates on the mistakes of the previous learners',
			'It removes the wrong examples'
		],
		answer: 2,
		explanation: 'The learners are trained in sequence.',
		section: '#boosting'
	},
	{
		id: 't37-q2',
		type: 'single',
		prompt: 'What is a weak learner?',
		options: [
			'A learner with an error probability less than 1/2',
			'A learner that is always wrong',
			'A learner with an error of 0',
			'A learner without training data'
		],
		answer: 0,
		explanation: 'It is only a little better than guessing.',
		section: '#weak-and-strong-learners'
	},
	{
		id: 't37-q3',
		type: 'single',
		prompt:
			'The original boosting algorithm trains three learners: d1, d2 and d3. For a new example, d1 and d2 disagree. What happens?',
		options: [
			'The answer of d1 is used',
			'There is no answer',
			'The answer of d2 is used',
			'The answer of d3 is used'
		],
		answer: 3,
		explanation: 'The third learner decides when the first two disagree.',
		section: '#the-original-boosting-algorithm'
	},
	{
		id: 't37-q4',
		type: 'numeric',
		prompt: 'There are 20 training examples. What is the first weight of each example in AdaBoost?',
		answer: 0.05,
		explanation: 'The first weight is 1/N = 1/20.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q5',
		type: 'numeric',
		prompt: 'A learner has error ε = 0.2. What is β?',
		answer: 0.25,
		explanation: 'β = 0.2 ÷ 0.8 = 0.25.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q6',
		type: 'single',
		prompt:
			'In AdaBoost, what happens to the weight of a wrongly classified example after normalising?',
		options: ['It becomes 0', 'It increases', 'It decreases', 'It stays the same'],
		answer: 1,
		explanation: 'The correct examples become smaller, so the wrong ones have a larger share.',
		section: '#worked-example-three-rounds'
	},
	{
		id: 't37-q7',
		type: 'single',
		prompt: 'Which learner has the largest vote in AdaBoost?',
		options: [
			'The first learner',
			'The last learner',
			'The learner with the smallest error',
			'All votes are equal'
		],
		answer: 2,
		explanation: 'The vote is log((1 − ε)/ε), which is larger for a small error.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q8',
		type: 'order',
		prompt: 'Put the steps of one AdaBoost round in order.',
		options: [
			'Find the weighted error',
			'Train a weak learner on the weighted examples',
			'Normalise the weights',
			'Multiply the weights of the correct examples by β'
		],
		answer: [1, 0, 3, 2],
		explanation: 'The new weights are ready for the next learner after normalising.',
		section: '#algorithm-steps'
	},
	{
		id: 't37-q9',
		type: 'numeric',
		prompt:
			'Ten examples have the weight 0.1 each. A learner classifies 3 of them wrongly. What is its error ε?',
		answer: 0.3,
		explanation: 'ε is the total weight of the wrong examples: 3 × 0.1 = 0.3.',
		section: '#worked-example-one-update'
	},
	{
		id: 't37-q10',
		type: 'numeric',
		prompt:
			'In AdaBoost, a learner has β = 0.25. What is its vote, ln(1 ÷ β)? Give two decimal places.',
		answer: 1.39,
		tolerance: 0.01,
		explanation: 'ln(1 ÷ 0.25) = ln 4 = 1.39.',
		section: '#worked-example-error-and-vote'
	},
	{
		id: 't37-q11',
		type: 'single',
		prompt: 'An AdaBoost learner has an error of 0.5. What is its vote?',
		options: ['0', '0.5', '1', '2'],
		answer: 0,
		explanation: 'β = 1, and ln 1 = 0. The learner is only guessing, so it has no vote.',
		section: '#worked-example-error-and-vote'
	},
	{
		id: 't37-q12',
		type: 'numeric',
		prompt:
			'After an AdaBoost update, the weights are 0.0429 for each of 7 examples and 0.1 for each of 3 examples. The total is 0.6. What is the normalised weight of one of the 3 examples? Give two decimal places.',
		answer: 0.17,
		tolerance: 0.01,
		explanation: '0.1 ÷ 0.6 = 0.17.',
		section: '#worked-example-one-update'
	},
	{
		id: 't37-q13',
		type: 'single',
		prompt:
			'Three stumps vote on an example. Two say −, with votes 0.85 and 1.50. One says +, with a vote of 1.30. What is the final class?',
		options: ['+', '−', 'It is a tie', 'We cannot know'],
		answer: 1,
		explanation: 'The total for − is 0.85 + 1.50 = 2.35, and the total for + is 1.30.',
		section: '#worked-example-three-rounds'
	},
	{
		id: 't37-q14',
		type: 'single',
		prompt: 'Why is AdaBoost sensitive to noisy labels?',
		options: [
			'It ignores hard examples',
			'It uses only one learner',
			'Wrong labels get larger and larger weights',
			'It needs scaled features'
		],
		answer: 2,
		explanation:
			'An example with a wrong label is misclassified again and again, so its weight becomes very large.',
		section: '#advantages-disadvantages-and-applications'
	},
	{
		id: 't37-q15',
		type: 'single',
		prompt: 'Why does AdaBoost work well?',
		options: [
			'It increases the margin',
			'It uses deep trees',
			'It trains the learners in parallel',
			'It removes difficult examples'
		],
		answer: 0,
		explanation:
			'With a larger margin, the examples are better separated, and an error is less likely.',
		section: '#why-adaboost-works'
	}
];
