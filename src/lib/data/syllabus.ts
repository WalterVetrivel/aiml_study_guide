/**
 * Every syllabus line, and every extra topic taught in the unit notes,
 * mapped to the topic pages that teach it. Drives the Syllabus map page.
 */

export type LineKind = 'syllabus' | 'notes';

export interface SyllabusLine {
	text: string;
	kind: LineKind;
	topics: string[];
}

export const syllabus: Record<number, SyllabusLine[]> = {
	1: [
		{ text: 'Introduction to AI', kind: 'syllabus', topics: ['t01'] },
		{ text: 'AI applications', kind: 'syllabus', topics: ['t01'] },
		{ text: 'Problem-solving agents', kind: 'syllabus', topics: ['t02', 't03'] },
		{ text: 'Uninformed search strategies', kind: 'syllabus', topics: ['t04'] },
		{ text: 'Informed search strategies', kind: 'syllabus', topics: ['t05'] },
		{ text: 'Adversarial search: alpha-beta pruning', kind: 'syllabus', topics: ['t06'] },
		{
			text: 'Constraint satisfaction problems: inference in CSP',
			kind: 'syllabus',
			topics: ['t07']
		},
		{ text: 'Backtracking search for CSP', kind: 'syllabus', topics: ['t08'] },
		{ text: 'Types of AI', kind: 'notes', topics: ['t01'] },
		{ text: 'Agent types', kind: 'notes', topics: ['t02'] },
		{ text: 'Water jug problem', kind: 'notes', topics: ['t03'] },
		{ text: 'Forward checking, MRV and back-jumping', kind: 'notes', topics: ['t08'] }
	],
	2: [
		{ text: 'Knowledge representation', kind: 'syllabus', topics: ['t09'] },
		{ text: 'Propositional logic', kind: 'syllabus', topics: ['t10'] },
		{ text: 'First-order logic', kind: 'syllabus', topics: ['t11'] },
		{ text: 'Probabilistic reasoning: Bayes rule', kind: 'syllabus', topics: ['t12'] },
		{ text: 'Bayesian networks', kind: 'syllabus', topics: ['t13'] },
		{ text: 'Exact inference in Bayesian networks', kind: 'syllabus', topics: ['t14'] },
		{ text: 'Approximate inference in Bayesian networks', kind: 'syllabus', topics: ['t15'] },
		{ text: 'KR techniques and types of reasoning', kind: 'notes', topics: ['t09'] },
		{
			text: 'Logical equivalences, modus ponens and modus tollens',
			kind: 'notes',
			topics: ['t10']
		},
		{ text: 'Junction tree and belief propagation', kind: 'notes', topics: ['t14'] },
		{ text: 'Variational inference and loopy belief propagation', kind: 'notes', topics: ['t15'] }
	],
	3: [
		{ text: 'Definition and significance of ML', kind: 'syllabus', topics: ['t16'] },
		{ text: 'Differences between AI, ML and DL', kind: 'syllabus', topics: ['t16'] },
		{ text: 'Applications of ML', kind: 'syllabus', topics: ['t16'] },
		{ text: 'Supervised learning', kind: 'syllabus', topics: ['t17', 't18'] },
		{ text: 'Unsupervised learning', kind: 'syllabus', topics: ['t17', 't19'] },
		{ text: 'Reinforcement learning', kind: 'syllabus', topics: ['t17', 't20'] },
		{ text: 'Data preprocessing and feature engineering', kind: 'syllabus', topics: ['t21'] },
		{ text: 'Probability and statistics for ML', kind: 'syllabus', topics: ['t22'] },
		{ text: 'Gradient descent and stochastic gradient descent', kind: 'syllabus', topics: ['t23'] },
		{ text: 'Semi-supervised learning', kind: 'notes', topics: ['t17'] },
		{ text: 'Regression and classification types and metrics', kind: 'notes', topics: ['t18'] },
		{ text: 'Q-learning, SARSA, policy gradient and actor-critic', kind: 'notes', topics: ['t20'] },
		{
			text: 'Local minima, saddle points, vanishing and exploding gradients',
			kind: 'notes',
			topics: ['t23']
		}
	],
	4: [
		{ text: 'Linear regression models and least squares', kind: 'syllabus', topics: ['t24'] },
		{ text: 'Single and multiple variables', kind: 'syllabus', topics: ['t24'] },
		{ text: 'Bayesian linear regression', kind: 'syllabus', topics: ['t26'] },
		{ text: 'Gradient descent', kind: 'syllabus', topics: ['t23', 't24'] },
		{ text: 'Discriminant function and logistic regression', kind: 'syllabus', topics: ['t27'] },
		{ text: 'Naive Bayes', kind: 'syllabus', topics: ['t28'] },
		{ text: 'Support vector machine', kind: 'syllabus', topics: ['t29'] },
		{ text: 'Decision tree', kind: 'syllabus', topics: ['t30'] },
		{ text: 'Random forests', kind: 'syllabus', topics: ['t31'] },
		{ text: 'Overfitting and cross-validation', kind: 'syllabus', topics: ['t32'] },
		{ text: 'Hyperparameter tuning', kind: 'syllabus', topics: ['t34'] },
		{ text: 'Interpretability in supervised learning', kind: 'syllabus', topics: ['t35'] },
		{ text: 'Ridge and lasso regularisation', kind: 'notes', topics: ['t25'] },
		{ text: 'Evaluation metrics', kind: 'notes', topics: ['t33'] }
	],
	5: [
		{ text: 'Ensemble learning: voting, bagging and stacking', kind: 'syllabus', topics: ['t36'] },
		{ text: 'Boosting', kind: 'syllabus', topics: ['t37'] },
		{ text: 'K-means clustering', kind: 'syllabus', topics: ['t38'] },
		{ text: 'K-nearest neighbours', kind: 'syllabus', topics: ['t39'] },
		{
			text: 'Gaussian mixture models and expectation maximisation',
			kind: 'syllabus',
			topics: ['t40']
		},
		{ text: 'Bayesian combination and unstable learners', kind: 'notes', topics: ['t36'] },
		{ text: 'Reference and codebook vectors', kind: 'notes', topics: ['t38'] }
	]
};
