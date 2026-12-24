import type { Component } from 'svelte';

/** The number of a question: its unit, its part (a is two marks) and its place in the part */
export type QuestionId = `u${number}-a${number}`;

export interface ExamQuestion {
	id: QuestionId;
	/** The wording of the course question bank */
	question: string;
	/**
	 * The topics that show the question, and the section of each that teaches it.
	 * The unit's question bank shows it under the first one.
	 */
	topics: { id: string; section: string }[];
	/** The exam that asked it */
	asked?: string;
}

export interface AnsweredQuestion extends ExamQuestion {
	Body: Component;
}

const q = (id: QuestionId, question: string, links: string, asked?: string): ExamQuestion => ({
	id,
	question,
	topics: links.split(' ').map((link) => {
		const [topic, section] = link.split('#');
		return { id: topic, section };
	}),
	asked
});

const MAY_2025 = 'April/May 2025';

/**
 * Every two-mark question. The sample answer of u1-a3 is in unit-1/a3.svx.
 * Links are topic ids with the section that teaches the answer.
 */
export const twoMarks: ExamQuestion[] = [
	// Unit 1
	q(
		'u1-a1',
		'Define Artificial Intelligence (AI). List its characteristics and applications.',
		't01#characteristics-of-ai',
		MAY_2025
	),
	q('u1-a2', 'Define an agent.', 't02#agents-and-environments'),
	q(
		'u1-a3',
		'List and define the five components of a problem.',
		't03#well-defined-problems-and-solutions'
	),
	q(
		'u1-a4',
		'Define search strategy. List its types.',
		't04#uninformed-search-strategies t05#informed-versus-uninformed-search'
	),
	q('u1-a5', 'List the uninformed search strategies.', 't04#uninformed-search-strategies'),
	q(
		'u1-a6',
		'Define heuristic search strategy. State its advantages.',
		't05#informed-heuristic-search-strategies'
	),
	q('u1-a7', 'Define heuristic function.', 't05#heuristic-functions', MAY_2025),
	q('u1-a8', 'Define adversarial search.', 't06#games-and-adversarial-search'),
	q('u1-a9', 'Describe the minimax algorithm.', 't06#optimal-decisions-the-minimax-algorithm'),
	q('u1-a10', 'Explain the purpose of alpha-beta pruning.', 't06#alpha-beta-pruning'),
	q(
		'u1-a11',
		'Define Constraint Satisfaction Problem (CSP). List some examples.',
		't07#constraint-satisfaction-problems'
	),
	q(
		'u1-a12',
		'State the properties and types of constraints in a CSP.',
		't07#types-of-constraints'
	),
	q('u1-a13', 'Describe backtracking search for CSPs.', 't08#searching-for-a-csp-solution'),
	q(
		'u1-a14',
		'Define inference in a CSP. List its techniques.',
		't07#inference-in-csps-constraint-propagation t08#forward-checking'
	),
	// Unit 2
	q(
		'u2-a1',
		'Explain why knowledge representation is important for AI systems.',
		't09#knowledge-representation-and-reasoning',
		MAY_2025
	),
	q('u2-a2', 'Define proposition. Give two examples.', 't10#propositions'),
	q(
		'u2-a3',
		'List the logical connectives used in propositional logic.',
		't10#logical-connectives'
	),
	q(
		'u2-a4',
		'Define tautology, contradiction, and contingency.',
		't10#tautology-contradiction-and-contingency'
	),
	q(
		'u2-a5',
		'List the limitations of propositional logic.',
		't10#limitations-of-propositional-logic t11#propositional-logic-versus-first-order-logic'
	),
	q('u2-a6', "State Bayes' theorem (Bayes' rule).", 't12#bayes-rule', MAY_2025),
	q('u2-a7', 'Define uncertainty.', 't12#uncertainty'),
	q('u2-a8', 'Define prior probability.', 't12#prior-and-conditional-probability'),
	q('u2-a9', 'Define posterior probability.', 't12#prior-and-conditional-probability'),
	q('u2-a10', 'Define Bayesian network (also known as a causal network).', 't13#bayesian-networks'),
	q('u2-a11', 'Name the types of approximate inference methods.', 't15#approximate-inference'),
	// Unit 3
	q('u3-a1', 'Define learning.', 't16#mitchells-definition'),
	q(
		'u3-a2',
		'Define machine learning. List its types and applications.',
		't16#definition-of-machine-learning t17#types-of-machine-learning'
	),
	q(
		'u3-a3',
		'Define deep learning. Give two examples.',
		't16#ai-machine-learning-and-deep-learning'
	),
	q(
		'u3-a4',
		'Differentiate between artificial intelligence and machine learning.',
		't16#differences-between-ai-ml-and-dl',
		MAY_2025
	),
	q(
		'u3-a5',
		'Differentiate between machine learning and deep learning.',
		't16#differences-between-ai-ml-and-dl'
	),
	q('u3-a6', 'State the significance of machine learning.', 't16#significance-of-machine-learning'),
	q('u3-a7', 'Describe the issues in machine learning.', 't16#issues-in-machine-learning'),
	q(
		'u3-a8',
		'Explain the stages of the machine learning life cycle.',
		't16#machine-learning-life-cycle'
	),
	q(
		'u3-a9',
		'Differentiate between supervised, unsupervised, semi-supervised, and reinforcement learning.',
		't17#comparison-of-the-types t19#differences-between-unsupervised-and-supervised-learning'
	),
	q(
		'u3-a10',
		'Explain reinforcement learning.',
		't20#reinforcement-learning t17#reinforcement-learning',
		MAY_2025
	),
	q(
		'u3-a11',
		'Differentiate between classification and regression.',
		't18#differences-between-regression-and-classification'
	),
	q('u3-a12', 'Define data preprocessing. List its steps.', 't21#steps-in-data-preprocessing'),
	q(
		'u3-a13',
		'Explain how missing values are handled in a dataset.',
		't21#methods-for-missing-values'
	),
	q(
		'u3-a14',
		'Differentiate between normalisation and standardisation.',
		't21#normalisation-and-standardisation'
	),
	q('u3-a15', 'Explain one-hot encoding with an example.', 't21#encoding-categorical-data'),
	q('u3-a16', 'Define feature engineering. State its importance.', 't21#feature-engineering'),
	q(
		'u3-a17',
		'Explain why probability and statistics are needed in machine learning.',
		't22#role-of-probability-and-statistics-in-ml'
	),
	q('u3-a18', 'Define mean, variance, and standard deviation.', 't22#basic-statistics'),
	q('u3-a19', 'Define gradient descent.', 't23#gradient-descent'),
	q(
		'u3-a20',
		'Explain why gradient descent is preferred for large datasets.',
		't23#gradient-descent-for-large-datasets'
	),
	q(
		'u3-a21',
		'State the stopping criterion in gradient descent algorithms.',
		't23#stopping-criteria'
	),
	// Unit 4
	q('u4-a1', 'Define linear regression. List its merits and demerits.', 't24#linear-regression'),
	q(
		'u4-a2',
		'Differentiate between least squares regression and multiple regression.',
		't24#single-and-multiple-variables',
		MAY_2025
	),
	q(
		'u4-a3',
		'Explain how feature scaling improves the performance of gradient descent.',
		't24#gradient-descent-for-linear-regression'
	),
	q(
		'u4-a4',
		'Explain why probability distributions are used for model parameters in Bayesian linear regression.',
		't26#reasons-to-use-a-distribution'
	),
	q(
		'u4-a5',
		'State the advantage of Bayesian linear regression on small datasets.',
		't26#advantages-disadvantages-and-applications'
	),
	q(
		'u4-a6',
		'Explain how Bayesian linear regression helps to avoid overfitting.',
		't26#relation-to-ridge-regression'
	),
	q(
		'u4-a7',
		'Explain how a linear classifier separates two classes.',
		't27#linear-classification-models'
	),
	q('u4-a8', 'Define discriminant function.', 't27#discriminant-function'),
	q(
		'u4-a9',
		'Define logistic regression. List its merits and demerits.',
		't27#logistic-regression'
	),
	q(
		'u4-a10',
		'Differentiate between generative and discriminative models.',
		't28#generative-and-discriminative-models'
	),
	q('u4-a11', 'Define probabilistic generative model.', 't28#generative-and-discriminative-models'),
	q(
		'u4-a12',
		"Explain Bayes' theorem and its significance in classification.",
		't28#bayes-theorem-for-classification'
	),
	q(
		'u4-a13',
		'Explain prior probability and likelihood with an example.',
		't28#bayes-theorem-for-classification'
	),
	q(
		'u4-a14',
		'Define the Naive Bayes classifier. State its assumptions, merits, and demerits.',
		't28#naive-bayes-classifier'
	),
	q('u4-a15', 'Explain how a Bayes classifier makes decisions.', 't28#steps-of-naive-bayes'),
	q(
		'u4-a16',
		'Explain how a Bayes classifier handles uncertainty.',
		't28#naive-bayes-with-many-features'
	),
	q(
		'u4-a17',
		'Explain why a Bayes classifier is effective for high-dimensional data.',
		't28#naive-bayes-with-many-features'
	),
	q(
		'u4-a18',
		'Define support vector machine (SVM). List its merits and demerits.',
		't29#support-vector-machine'
	),
	q('u4-a19', 'Define support vectors.', 't29#key-terms'),
	q('u4-a20', 'Explain the role of hyperplanes in SVM.', 't29#hard-margin-svm'),
	q('u4-a21', 'Discuss what happens when data is not linearly separable.', 't29#kernel-trick'),
	q('u4-a22', 'Explain soft margin SVM.', 't29#soft-margin-svm'),
	q(
		'u4-a23',
		'Differentiate between hard margin and soft margin.',
		't29#hard-margin-and-soft-margin'
	),
	q(
		'u4-a24',
		'Explain why SVM is effective in high-dimensional spaces.',
		't29#svm-with-many-features'
	),
	q(
		'u4-a25',
		'Distinguish between SVM and logistic regression.',
		't29#differences-between-svm-and-logistic-regression t27#logistic-regression'
	),
	q('u4-a26', 'Define decision tree. List its merits and demerits.', 't30#decision-tree'),
	q('u4-a27', 'Define tree pruning.', 't30#stopping-and-pruning'),
	q('u4-a28', 'Define post-pruning.', 't30#stopping-and-pruning'),
	q('u4-a29', 'Define random forest. List its merits and demerits.', 't31#random-forest'),
	q('u4-a30', 'Define overfitting in machine learning models.', 't32#overfitting'),
	q(
		'u4-a31',
		'Explain how overfitting can be identified using training and testing errors.',
		't32#symptoms-of-overfitting'
	),
	q(
		'u4-a32',
		'Compare overfitting and underfitting with examples.',
		't32#underfitting-good-fit-and-overfitting'
	),
	q(
		'u4-a33',
		'Explain how regularisation reduces overfitting.',
		't25#regularisation t32#techniques-to-reduce-overfitting'
	),
	q('u4-a34', 'Define cross-validation. State why it is needed.', 't32#cross-validation', MAY_2025),
	q('u4-a35', 'Explain k-fold cross-validation with an example.', 't32#k-fold-cross-validation'),
	q(
		'u4-a36',
		'Differentiate between hold-out validation and k-fold cross-validation.',
		't32#k-fold-cross-validation'
	),
	q(
		'u4-a37',
		'Explain how cross-validation helps in model selection.',
		't32#model-selection-with-cross-validation'
	),
	q(
		'u4-a38',
		'Explain how cross-validation helps to control overfitting.',
		't32#techniques-to-reduce-overfitting'
	),
	q(
		'u4-a39',
		'Explain how cross-validation is used for hyperparameter tuning.',
		't34#steps-of-tuning t32#model-selection-with-cross-validation'
	),
	q('u4-a40', 'List the limitations of cross-validation.', 't32#limitations-of-cross-validation'),
	q(
		'u4-a41',
		'Define interpretability in supervised learning. State its importance.',
		't35#interpretability'
	),
	// Unit 5
	q('u5-a1', 'Define ensemble learning.', 't36#ensemble-learning'),
	q('u5-a2', 'Define voting in ensemble learning. List its types.', 't36#voting', MAY_2025),
	q('u5-a3', 'Define bagging.', 't36#bagging'),
	q('u5-a4', 'Define boosting.', 't37#boosting'),
	q('u5-a5', 'Define stacking.', 't36#stacking'),
	q('u5-a6', 'Define clustering.', 't38#unsupervised-learning t19#clustering'),
	q('u5-a7', 'Describe K-means clustering.', 't38#k-means-clustering'),
	q('u5-a8', 'List the properties of the K-means algorithm.', 't38#properties-of-k-means'),
	q(
		'u5-a9',
		'Define instance-based learning and K-Nearest Neighbours (KNN).',
		't39#instance-based-learning'
	),
	q('u5-a10', 'Define Gaussian Mixture Model (GMM).', 't40#gaussian-mixture-model', MAY_2025),
	q(
		'u5-a11',
		'Differentiate between K-means and Gaussian Mixture Models (GMM).',
		't40#differences-between-k-means-and-gmm t38#link-to-expectation-maximisation'
	),
	q('u5-a12', 'Define Expectation Maximisation (EM).', 't40#expectation-maximisation')
];

/** A3 for u1-a3 */
export const questionNumber = (id: QuestionId) => id.split('-')[1].toUpperCase();

/** The file of a sample answer, in this folder */
export const answerFile = (id: QuestionId) => `unit-${id.slice(1).replace('-', '/')}.svx`;

export const questionsForUnit = (unit: number) =>
	twoMarks.filter((question) => question.id.startsWith(`u${unit}-`));

export const questionsForTopic = (topicId: string) =>
	twoMarks.filter((question) => question.topics.some((topic) => topic.id === topicId));
