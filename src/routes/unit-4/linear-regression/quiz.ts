import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't24-q1',
		type: 'single',
		prompt: 'In ŷ = 10 + 3x, how much does ŷ change when x increases by 1?',
		options: ['10', '3', '13', '30'],
		answer: 1,
		explanation: 'The coefficient of x is the slope. It gives the change in ŷ for each unit of x.',
		section: '#linear-regression'
	},
	{
		id: 't24-q2',
		type: 'single',
		prompt: 'What does least squares minimise?',
		options: [
			'The number of features',
			'The largest weight',
			'The sum of the errors',
			'The sum of the squared errors'
		],
		answer: 3,
		explanation: 'SSE is the sum of (y − ŷ)² over all points.',
		section: '#least-squares'
	},
	{
		id: 't24-q3',
		type: 'numeric',
		prompt: 'For some data, Σ(x − x̄)(y − ȳ) = 12 and Σ(x − x̄)² = 8. What is the slope?',
		answer: 1.5,
		tolerance: 0.001,
		explanation: '12 ÷ 8 = 1.5.',
		section: '#least-squares'
	},
	{
		id: 't24-q4',
		type: 'numeric',
		prompt:
			'The slope is 2, the average of x is 4 and the average of y is 11. What is the intercept?',
		answer: 3,
		tolerance: 0.001,
		explanation: 'w₀ = 11 − 2 × 4 = 3.',
		section: '#least-squares'
	},
	{
		id: 't24-q5',
		type: 'single',
		prompt: 'What is the normal equation?',
		options: ['w = (XᵀX)⁻¹Xᵀy', 'w = XᵀX y', 'w = w − α × gradient', 'w = X⁻¹ + y'],
		answer: 0,
		explanation: 'It gives the best weights directly, in one calculation.',
		section: '#normal-equation'
	},
	{
		id: 't24-q6',
		type: 'single',
		prompt: 'Linear regression with two features gives which shape?',
		options: ['A line', 'A plane', 'A circle', 'A tree'],
		answer: 1,
		explanation: 'One feature gives a line, two give a plane, and more give a hyperplane.',
		section: '#single-and-multiple-variables'
	},
	{
		id: 't24-q7',
		type: 'single',
		prompt: 'When is gradient descent better than the normal equation?',
		options: [
			'When there is only one feature',
			'When there are five examples',
			'When there are very many features',
			'When we do not want to choose a learning rate'
		],
		answer: 2,
		explanation: 'The inverse of a large matrix is slow to calculate.',
		section: '#gradient-descent-for-linear-regression'
	},
	{
		id: 't24-q8',
		type: 'single',
		prompt: 'What does homoscedasticity mean?',
		options: [
			'The features are related to each other',
			'The errors are all zero',
			'The data has two classes',
			'The errors have the same spread everywhere'
		],
		answer: 3,
		explanation: 'It means constant variance of the errors.',
		section: '#assumptions-of-linear-regression'
	},
	{
		id: 't24-q9',
		type: 'numeric',
		prompt:
			'The line is ŷ = 33.8 + 7.4x, where x is the hours of study. What are the predicted marks for 6 hours?',
		answer: 78.2,
		tolerance: 0.01,
		explanation: '33.8 + 7.4 × 6 = 33.8 + 44.4 = 78.2.',
		section: '#worked-example-hours-of-study-and-marks'
	},
	{
		id: 't24-q10',
		type: 'single',
		prompt: 'A model is ŷ = 20 + 10x₁ + 5x₂. What does the weight 5 mean?',
		options: [
			'The price is 5 when all inputs are 0',
			'ŷ increases by 5 when x₁ increases by 1',
			'ŷ increases by 5 when x₂ increases by 1 and x₁ stays the same',
			'5% of the variation is explained'
		],
		answer: 2,
		explanation:
			'Each weight shows the change in y for its own feature, when the other features do not change.',
		section: '#single-and-multiple-variables'
	}
];
