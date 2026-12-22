import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't35-q1',
		type: 'single',
		prompt: 'Which model is the easiest to interpret?',
		options: ['Neural network', 'Random forest', 'Decision tree', 'SVM with an RBF kernel'],
		answer: 2,
		explanation: 'We can read the path of a decision tree as a rule.',
		section: '#interpretable-and-black-box-models'
	},
	{
		id: 't35-q2',
		type: 'single',
		prompt: 'What is a black-box model?',
		options: [
			'A model whose reasons are hard to understand',
			'A model that is stored in a box',
			'A model with no output',
			'A model with only one feature'
		],
		answer: 0,
		explanation: 'We see the input and the output, but not the reason.',
		section: '#interpretable-and-black-box-models'
	},
	{
		id: 't35-q3',
		type: 'single',
		prompt: 'Which method shows how the average prediction changes when one feature changes?',
		options: ['LIME', 'Confusion matrix', 'K-fold', 'Partial dependence plot'],
		answer: 3,
		explanation: 'A PDP draws the average prediction for each value of one feature.',
		section: '#partial-dependence-plot-pdp'
	},
	{
		id: 't35-q4',
		type: 'multiple',
		prompt: 'Which methods explain one single prediction? Choose all that apply.',
		options: ['Partial dependence plot', 'SHAP', 'LIME', 'ROC curve'],
		answer: [1, 2],
		explanation: 'SHAP and LIME give local explanations.',
		section: '#post-hoc-interpretability'
	},
	{
		id: 't35-q5',
		type: 'numeric',
		prompt:
			"A linear model has weight 0.5 for a feature. Its average is 10 and the patient's value is 16. What is the SHAP value?",
		answer: 3,
		tolerance: 0.001,
		explanation: '0.5 × (16 − 10) = 3.',
		section: '#worked-example-one-patient'
	},
	{
		id: 't35-q6',
		type: 'single',
		prompt: 'What does a negative SHAP value mean?',
		options: [
			'The feature is not used',
			'The feature pushes this prediction down',
			'The model is wrong',
			'The feature has a negative value'
		],
		answer: 1,
		explanation: 'Positive values push the prediction up and negative values push it down.',
		section: '#shap-values'
	},
	{
		id: 't35-q7',
		type: 'single',
		prompt: 'What does LIME do?',
		options: [
			'Trains a larger neural network',
			'Removes features from the data',
			'Fits a simple model near one example',
			'Sorts the training data'
		],
		answer: 2,
		explanation: 'The simple model explains the complex one near that example.',
		section: '#lime'
	},
	{
		id: 't35-q8',
		type: 'single',
		prompt: 'Why should we scale the features before we compare the weights of a linear model?',
		options: [
			'The size of a weight depends on the unit of its feature',
			'Weights cannot be negative',
			'The model needs no intercept',
			'Scaling removes the noise'
		],
		answer: 0,
		explanation:
			'The weight for height in metres is very different from the weight for height in centimetres.',
		section: '#coefficients-of-linear-models'
	}
];
