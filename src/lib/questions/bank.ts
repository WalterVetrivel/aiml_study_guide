import type { Component } from 'svelte';

/** a: two marks. b: 16 marks. p: the important problems of the unit, also 16 marks. */
export type QuestionPart = 'a' | 'b' | 'p';

/** The number of a question: its unit, its part and its place in the part */
export type QuestionId = `u${number}-${QuestionPart}${number}`;

export interface ExamQuestion {
	id: QuestionId;
	/** The wording of the course question bank */
	question: string;
	/** The numbered parts (i), (ii) and so on, printed under the question */
	parts?: string[];
	/**
	 * The topics that show the question, and the section of each that teaches it.
	 * The unit's question bank shows it under the first one.
	 */
	topics: { id: string; section: string }[];
	/** The exam that asked it */
	asked?: string;
}

export interface AnsweredQuestion extends ExamQuestion {
	/** The sample answer, or the sample outline of a 16-mark question */
	Body: Component;
}

const q = (
	id: QuestionId,
	question: string,
	links: string,
	asked?: string,
	parts?: string[]
): ExamQuestion => ({
	id,
	question,
	parts,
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

/**
 * Every 16-mark question, with the important problems of each unit after its
 * Part B. The sample outline of u1-b3 is in unit-1/b3.svx.
 */
export const longQuestions: ExamQuestion[] = [
	// Unit 1
	q(
		'u1-b1',
		'Define agent environment. Explain the types and properties of environments.',
		't02#properties-of-task-environments'
	),
	q(
		'u1-b2',
		'Discuss uninformed and informed search strategies with examples, merits, demerits and applications.',
		't05#informed-versus-uninformed-search t04#comparing-uninformed-search-strategies'
	),
	q(
		'u1-b3',
		'Compare and contrast uninformed and informed search strategies in terms of their components, advantages and limitations.',
		't05#informed-versus-uninformed-search t04#uninformed-search-strategies',
		MAY_2025
	),
	q(
		'u1-b4',
		'Define heuristic search strategy. Explain A* search with a suitable example.',
		't05#a-search'
	),
	q(
		'u1-b5',
		'Define adversarial search. Explain the following with suitable examples:',
		't06#optimal-decisions-the-minimax-algorithm',
		undefined,
		['Minimax algorithm', 'Alpha-beta pruning']
	),
	q(
		'u1-b6',
		'Define CSP. Explain in detail with suitable examples.',
		't07#constraint-satisfaction-problems t08#searching-for-a-csp-solution'
	),
	q(
		'u1-b7',
		'Explain the structure of a CSP and differentiate it from other problem types. Explain how local search methods are applied in solving CSPs, and illustrate the process with an example.',
		't07#properties-of-a-csp t08#worked-example-4-queens',
		MAY_2025
	),
	q(
		'u1-b8',
		'Explain the backtracking search algorithm for CSPs. Apply it to solve a map colouring problem.',
		't08#the-backtracking-algorithm t07#example-map-colouring'
	),
	q(
		'u1-b9',
		'Explain the inference techniques used in CSPs (forward checking, arc consistency and constraint propagation) with suitable examples.',
		't07#inference-in-csps-constraint-propagation t08#forward-checking'
	),
	q(
		'u1-p1',
		'Solve the water jug problem using state-space representation.',
		't03#toy-problem-the-water-jug-problem'
	),
	q(
		'u1-p2',
		'Solve the N-Queens problem using state-space representation.',
		't03#toy-problem-the-8-queens-problem t08#worked-example-4-queens'
	),
	q(
		'u1-p3',
		'Solve the 8-puzzle problem using state-space representation.',
		't03#toy-problem-the-8-puzzle t05#a-example-3-the-8-puzzle'
	),
	q(
		'u1-p4',
		'Solve the missionaries and cannibals problem using state-space representation.',
		't03#toy-problem-missionaries-and-cannibals'
	),
	q(
		'u1-p5',
		'Solve the following cryptarithmetic problems using constraint satisfaction:',
		't07#example-cryptarithmetic-puzzles',
		undefined,
		[
			'SEND + MORE = MONEY',
			'CROSS + ROADS = DANGER',
			'TO + GO = OUT',
			'EAT + THAT = APPLE',
			'SOME + TIME = SPENT',
			'BASE + BALL = GAMES'
		]
	),
	q(
		'u1-p6',
		'Solve the tic-tac-toe problem using the minimax algorithm.',
		't06#minimax-example-2-tic-tac-toe'
	),
	// Unit 2
	q(
		'u2-b1',
		'Explain propositional logic with its syntax, logical connectives and truth tables.',
		't10#logical-connectives'
	),
	q(
		'u2-b2',
		'Differentiate between propositional logic and first-order logic with suitable examples.',
		't11#propositional-logic-versus-first-order-logic t10#limitations-of-propositional-logic'
	),
	q(
		'u2-b3',
		'Construct truth tables for the following and identify each as a tautology, a contradiction or a contingency:',
		't10#tautology-contradiction-and-contingency',
		undefined,
		['(P → Q) ↔ (¬P ∨ Q)', '(P ∧ Q) ∧ ¬P', 'P → (P ∧ Q)']
	),
	q(
		'u2-b4',
		'Apply the rules of inference to determine whether R can be concluded from the following premises. Show the rule used at each step.',
		't10#inference-rules',
		MAY_2025,
		['P → Q', 'Q → R', 'P']
	),
	q(
		'u2-b5',
		'Discuss the need for and the structure of Bayesian networks.',
		't13#components-of-a-bayesian-network'
	),
	q(
		'u2-b6',
		'Explain the methods of performing exact inference in Bayesian networks.',
		't14#exact-inference'
	),
	q(
		'u2-b7',
		'Explain the variable elimination algorithm for answering queries on Bayesian networks.',
		't14#variable-elimination'
	),
	q(
		'u2-b8',
		"Define uncertain knowledge, prior probability and conditional probability. State Bayes' theorem and explain how it is useful for decision-making under uncertainty. Explain belief networks briefly.",
		't12#using-bayes-rule-to-make-decisions t13#components-of-a-bayesian-network'
	),
	q(
		'u2-b9',
		'Use first-order logic to represent the following statements, and explain each predicate used:',
		't11#translating-english-into-fol',
		undefined,
		[
			'Every teacher who teaches AI is an expert in Machine Learning.',
			'Some students in the class have taken both AI and Data Science courses.',
			'Every student must take at least one course.',
			'If a professor teaches a course, then the professor is an expert in that subject.'
		]
	),
	q(
		'u2-b10',
		'Use variable elimination to perform exact inference in a small example Bayesian network. Show the calculations step by step.',
		't14#variable-elimination'
	),
	q(
		'u2-b11',
		'Apply exact inference to the burglar alarm Bayesian network to compute P(Burglary | JohnCalls = true, MaryCalls = true). Use the structure of the network to factor the joint probability, and identify the conditional probabilities needed for the calculation.',
		't14#exact-inference t13#example-the-burglar-alarm',
		MAY_2025
	),
	q(
		'u2-b12',
		"Explain the derivation of Bayes' rule and how it is used for probabilistic reasoning in AI. Illustrate with an example where Bayes' theorem is applied.",
		't12#derivation'
	),
	q(
		'u2-b13',
		'A dataset contains 500 spam emails and 1,000 non-spam emails. A new email contains the word "discount", which appears in 300 of the spam emails and 100 of the non-spam emails. Apply Bayes\' theorem to classify the new email.',
		't12#worked-example-an-email-with-discount'
	),
	q(
		'u2-b14',
		'Explain how Bayesian networks are used for reasoning under uncertainty. Illustrate with a real-world application.',
		't13#applications-of-bayesian-networks'
	),
	q(
		'u2-b15',
		'Discuss the different methods used for approximate inference in Bayesian networks.',
		't15#need-for-approximate-inference'
	),
	q(
		'u2-p1',
		'Solve the burglar alarm problem using a Bayesian network.',
		't13#example-the-burglar-alarm t14#exact-inference'
	),
	// Unit 3
	q(
		'u3-b1',
		'Differentiate between Artificial Intelligence, Machine Learning and Deep Learning with suitable examples.',
		't16#differences-between-ai-ml-and-dl'
	),
	q(
		'u3-b2',
		'Discuss the various applications of machine learning.',
		't16#applications-of-machine-learning'
	),
	q(
		'u3-b3',
		'Explain supervised learning, unsupervised learning and reinforcement learning with suitable algorithms and real-time examples.',
		't17#types-of-machine-learning t18#two-supervised-tasks t19#unsupervised-learning t20#reinforcement-learning',
		MAY_2025
	),
	q(
		'u3-b4',
		'Explain the steps in data preprocessing with suitable examples.',
		't21#data-preprocessing'
	),
	q(
		'u3-b5',
		'The ages of five customers are recorded as 20, ?, 30, 40 and 50, where "?" is a missing value. Solve the following:',
		't21#normalisation-and-standardisation',
		undefined,
		[
			'Calculate the mean and use it to fill in the missing value.',
			'Compute the normalised ages in the range [0, 1].',
			'Compute the standardised ages using the mean and the population standard deviation.'
		]
	),
	q(
		'u3-b6',
		'Explain feature engineering and its steps with suitable examples.',
		't21#feature-engineering'
	),
	q(
		'u3-b7',
		'Explain the following concepts and their use in machine learning: random variables, mean and variance, Gaussian distribution, and covariance and correlation.',
		't22#role-of-probability-and-statistics-in-ml'
	),
	q(
		'u3-b8',
		'Explain the working principle of gradient descent with a suitable diagram.',
		't23#gradient-descent',
		MAY_2025
	),
	q(
		'u3-b9',
		'Discuss how the learning rate affects the convergence of gradient descent. Explain what happens if the learning rate is too high or too low.',
		't23#learning-rate'
	),
	q(
		'u3-b10',
		'Differentiate between batch gradient descent and stochastic gradient descent.',
		't23#stochastic-gradient-descent'
	),
	q(
		'u3-b11',
		'Use gradient descent to minimise J(w) = (w − 4)², starting at w = 0 with a learning rate of 0.1. Show the first three iterations.',
		't23#steps-of-gradient-descent'
	),
	// Unit 4
	q(
		'u4-b1',
		'Demonstrate linear regression using the least squares method for single and multiple variables. Problems may also be asked.',
		't24#least-squares',
		MAY_2025
	),
	q(
		'u4-b2',
		'Differentiate between simple linear regression and multiple linear regression with an example.',
		't24#single-and-multiple-variables'
	),
	q(
		'u4-b3',
		'Explain how gradient descent is applied to linear regression.',
		't24#gradient-descent-for-linear-regression t23#gradient-descent'
	),
	q(
		'u4-b4',
		'Explain Bayesian linear regression. Differentiate it from ordinary least squares (frequentist) regression.',
		't26#bayesian-linear-regression'
	),
	q(
		'u4-b5',
		'Explain the role of the prior, likelihood and posterior in Bayesian linear regression.',
		't26#prior-likelihood-and-posterior'
	),
	q(
		'u4-b6',
		'Explain how uncertainty is modelled in Bayesian linear regression.',
		't26#predictive-distribution'
	),
	q(
		'u4-b7',
		'Explain the discriminant function for linear classification with a suitable example.',
		't27#discriminant-function'
	),
	q(
		'u4-b8',
		'Explain logistic regression as a probabilistic discriminative model.',
		't27#logistic-regression t28#generative-and-discriminative-models'
	),
	q(
		'u4-b9',
		'Demonstrate the working of the following with the algorithm, a diagram, merits and demerits (problems may also be asked):',
		't28#naive-bayes-classifier t30#building-a-tree',
		MAY_2025,
		['Naive Bayes classifier (probabilistic generative model)', 'Decision tree']
	),
	q(
		'u4-b10',
		'Explain the following with the algorithm, a diagram, merits and demerits:',
		't29#support-vector-machine t31#random-forest',
		undefined,
		['Support vector machine (maximum margin classifier)', 'Random forest']
	),
	q(
		'u4-b11',
		'Explain interpretability in supervised learning and the techniques used to achieve it.',
		't35#importance-of-interpretability'
	),
	// Unit 5
	q(
		'u5-b1',
		'Explain in detail the methods of combining learners.',
		't36#types-of-voting t37#boosting'
	),
	q(
		'u5-b2',
		'Explain the concept of ensemble learning. Illustrate its techniques with neat diagrams.',
		't36#ensemble-learning t37#boosting',
		MAY_2025
	),
	q(
		'u5-b3',
		'Define clustering. Demonstrate the working of K-means clustering with a suitable example. Problems may also be asked.',
		't38#k-means-clustering t19#clustering',
		MAY_2025
	),
	q(
		'u5-b4',
		'Define instance-based learning. Demonstrate the working of KNN with a suitable example. Problems may also be asked.',
		't39#instance-based-learning'
	),
	q(
		'u5-b5',
		'Define Gaussian Mixture Model (GMM). Explain in detail how its parameters are estimated, with suitable examples.',
		't40#learning-the-parameters'
	),
	q('u5-b6', 'Explain the Expectation Maximisation (EM) algorithm.', 't40#expectation-maximisation')
];

const questions = [...twoMarks, ...longQuestions];

export const partOf = (id: QuestionId) => id.split('-')[1][0] as QuestionPart;

/** 16-mark questions have a sample outline, not a sample answer */
export const isLong = (id: QuestionId) => partOf(id) !== 'a';

/** A3 for u1-a3, and P1 for the first important problem */
export const questionNumber = (id: QuestionId) => id.split('-')[1].toUpperCase();

/** The file of a sample answer or outline, in this folder */
export const answerFile = (id: QuestionId) => `unit-${id.slice(1).replace('-', '/')}.svx`;

export const questionsForUnit = (unit: number) =>
	questions.filter((question) => question.id.startsWith(`u${unit}-`));

export const questionsForTopic = (topicId: string) =>
	questions.filter((question) => question.topics.some((topic) => topic.id === topicId));
