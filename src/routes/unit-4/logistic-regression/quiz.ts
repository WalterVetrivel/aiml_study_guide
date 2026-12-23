import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't27-q1',
		type: 'numeric',
		prompt: 'g(x) = 2x₁ − x₂ + 1. What is g for the point (1, 5)?',
		answer: -2,
		explanation: '2 × 1 − 5 + 1 = −2. It is less than 0, so the class is −1.',
		section: '#worked-example-a-linear-discriminant'
	},
	{
		id: 't27-q2',
		type: 'numeric',
		prompt: 'What is σ(0)?',
		answer: 0.5,
		tolerance: 0.001,
		explanation: '1 ÷ (1 + e⁰) = 1 ÷ 2 = 0.5.',
		section: '#sigmoid-function'
	},
	{
		id: 't27-q3',
		type: 'single',
		prompt: 'What does logistic regression give as output?',
		options: ['Any real number', 'A cluster number', 'A probability from 0 to 1', 'A tree'],
		answer: 2,
		explanation: 'The sigmoid function changes the score into a probability.',
		section: '#logistic-regression'
	},
	{
		id: 't27-q4',
		type: 'single',
		prompt: 'What shape is the decision boundary of logistic regression with two features?',
		options: ['A straight line', 'An S-shaped curve', 'A circle', 'A tree'],
		answer: 0,
		explanation: 'The boundary is where wᵀx + b = 0, which is a straight line.',
		section: '#decision-rule'
	},
	{
		id: 't27-q5',
		type: 'single',
		prompt: 'Which loss function does logistic regression use?',
		options: ['Mean squared error', 'Gini index', 'Hinge loss', 'Binary cross-entropy'],
		answer: 3,
		explanation: 'It is also called log loss.',
		section: '#loss-function'
	},
	{
		id: 't27-q6',
		type: 'single',
		prompt: 'The true class is 1. Which prediction gives the largest loss?',
		options: ['0.9', '0.5', '0.1', '0.7'],
		answer: 2,
		explanation: 'The loss is −ln(P). It is largest when the model is sure and wrong.',
		section: '#loss-function'
	},
	{
		id: 't27-q7',
		type: 'single',
		prompt:
			'With discriminant functions, the scores are g₁ = 3, g₂ = 7 and g₃ = 5. Which class is chosen?',
		options: ['Class 1', 'Class 2', 'Class 3', 'None'],
		answer: 1,
		explanation: 'The class with the highest score wins.',
		section: '#discriminant-function'
	},
	{
		id: 't27-q8',
		type: 'single',
		prompt: 'Which method gives probabilities for many classes that add up to 1?',
		options: ['One-vs-Rest', 'Least squares', 'PCA', 'Softmax regression'],
		answer: 3,
		explanation:
			'In One-vs-Rest, each classifier is separate, so the probabilities may not add up to 1.',
		section: '#more-than-two-classes'
	},
	{
		id: 't27-q9',
		type: 'numeric',
		prompt: 'A discriminant is g(x) = 2x₁ − x₂ − 1. What is g(x) for the point (3, 2)?',
		answer: 3,
		explanation: '2 × 3 − 2 − 1 = 3. It is positive, so the class is +1.',
		section: '#worked-example-three-points'
	}
];
