/**
 * The single source of truth for site navigation. The top bar, sidebar,
 * breadcrumbs, unit pages and previous/next links all read
 * from this file. To publish a topic, add its folder under src/routes and
 * change its status here to 'ready'.
 */

export type Status = 'planned' | 'draft' | 'ready';
export type Book = 'aima' | 'alpaydin';

export interface TextbookRef {
	book: Book;
	/** Section number(s) in the edition named in BOOKS, for example "3.5" or "3.5 to 3.6" */
	sections: string;
	/** Section title(s), so readers of other editions can find them */
	title: string;
}

/** Part of a unit's syllabus: an optional heading and the topics under it */
export interface SyllabusPart {
	group?: string;
	items: string[];
}

export interface Unit {
	id: string;
	number: number;
	title: string;
	short: string;
	slug: string;
	accent: string;
	summary: string;
	overview: string;
	/** The syllabus of the unit, in the syllabus's own words and order */
	syllabus: SyllabusPart[];
}

export interface Topic {
	id: string;
	unit: number;
	slug: string;
	title: string;
	summary: string;
	status: Status;
	refs: TextbookRef[];
}

export const BOOKS: Record<Book, string> = {
	aima: 'Russell and Norvig, Artificial Intelligence: A Modern Approach (4th ed.)',
	alpaydin: 'Alpaydin, Introduction to Machine Learning (3rd ed.)'
};

export const SITE_NAME = 'Foundations of AI and ML';
export const SITE_TAGLINE = 'A study guide for the AI and machine learning foundations course';

export const units: Unit[] = [
	{
		id: 'unit-1',
		number: 1,
		title: 'Problem solving',
		short: 'Problem solving',
		slug: 'unit-1',
		accent: 'accent-unit-1',
		summary: 'Agents, search algorithms, games and constraint satisfaction.',
		overview:
			'This unit shows how an AI agent solves a problem by searching. You start with what AI is and how agents work. Then you learn to describe a problem as states and actions, and to search for a solution with uninformed and informed search. Games add an opponent, so you learn minimax and alpha-beta pruning. Finally, constraint satisfaction problems use constraints to cut the search down.',
		syllabus: [
			{ items: ['Introduction to AI', 'AI Applications', 'Problem Solving Agents'] },
			{
				group: 'Search Algorithms',
				items: ['Informed Search Strategies', 'Uninformed Search Strategies']
			},
			{ group: 'Adversarial Search', items: ['Alpha-Beta Pruning'] },
			{
				group: 'Constraint Satisfaction Problems (CSP)',
				items: ['Backtracking Search for CSP', 'Inference in CSP']
			}
		]
	},
	{
		id: 'unit-2',
		number: 2,
		title: 'Knowledge representation and reasoning',
		short: 'Knowledge and reasoning',
		slug: 'unit-2',
		accent: 'accent-unit-2',
		summary: 'Logic, probability, Bayes rule and Bayesian networks.',
		overview:
			'This unit shows how an agent stores what it knows and reasons with it. Logic gives exact true or false answers. Probability handles uncertainty. Bayesian networks store probabilities in a compact graph, and inference answers questions with it, either exactly or by sampling.',
		syllabus: [
			{ group: 'Knowledge Representation', items: ['First-Order Logic', 'Propositional Logic'] },
			{
				group: 'Probabilistic Reasoning',
				items: [
					'Bayes Rule',
					'Bayesian Networks (BN)',
					'Exact Inference in BN',
					'Approximate Inference in BN'
				]
			}
		]
	},
	{
		id: 'unit-3',
		number: 3,
		title: 'Introduction to machine learning',
		short: 'Intro to ML',
		slug: 'unit-3',
		accent: 'accent-unit-3',
		summary: 'What ML is, its types, data preparation and the maths behind it.',
		overview:
			'This unit introduces machine learning. You learn what ML is, how it differs from AI and deep learning, and the main types of learning. You then prepare data for a model, and learn the probability, statistics and optimisation that every learning algorithm uses.',
		syllabus: [
			{
				group: 'Fundamentals of ML',
				items: [
					'Definition and Significance',
					'Differences between AI, ML and Deep Learning',
					'Applications'
				]
			},
			{
				group: 'Types of Machine Learning',
				items: ['Supervised Learning', 'Unsupervised Learning', 'Reinforcement Learning']
			},
			{ group: 'Data Preprocessing and Feature Engineering', items: [] },
			{
				group: 'Mathematical Foundations for ML',
				items: [
					'Probability and Statistics for ML',
					'Optimization Techniques (Gradient Descent, Stochastic Gradient Descent)'
				]
			}
		]
	},
	{
		id: 'unit-4',
		number: 4,
		title: 'Supervised learning',
		short: 'Supervised learning',
		slug: 'unit-4',
		accent: 'accent-unit-4',
		summary: 'Regression, classification models and how to evaluate them.',
		overview:
			'This unit covers models that learn from labelled examples. Regression models predict numbers. Classification models predict classes, from logistic regression to decision trees and random forests. The unit ends with how to measure, tune and explain a model.',
		syllabus: [
			{
				group: 'Supervised learning',
				items: [
					'Linear Regression Models',
					'Least Squares, Single & Multiple Variables',
					'Bayesian Linear Regression',
					'Gradient Descent'
				]
			},
			{ group: 'Linear Classification Models', items: ['Discriminant Function'] },
			{
				group: 'Logistic regression',
				items: [
					'Naive Bayes (Probabilistic Generative Model), Support Vector Machine (Maximum Margin Classifier)',
					'Decision Tree',
					'Random forests'
				]
			},
			{
				group: 'Model Evaluation Techniques',
				items: [
					'Overfitting, Cross-validation, and Hyperparameter Tuning',
					'Interpretability in Supervised Learning'
				]
			}
		]
	},
	{
		id: 'unit-5',
		number: 5,
		title: 'Ensemble techniques and unsupervised learning',
		short: 'Ensembles and unsupervised',
		slug: 'unit-5',
		accent: 'accent-unit-5',
		summary: 'Combining models, clustering and instance-based learning.',
		overview:
			'This unit shows how to combine many models into a stronger one with voting, bagging, boosting and stacking. It then covers learning without labels using k-means clustering and Gaussian mixture models, and learning by comparing with stored examples using k-nearest neighbours.',
		syllabus: [
			{ group: 'Ensemble Learning', items: ['Voting', 'Bagging', 'Boosting', 'Stacking'] },
			{ group: 'Unsupervised learning', items: ['K-means Clustering'] },
			{
				group: 'Instance Based Learning',
				items: ['K-Nearest Neighbors (KNN)', 'Gaussian Mixture Models and Expectation Maximization']
			}
		]
	}
];

const t = (
	id: string,
	unit: number,
	slug: string,
	title: string,
	summary: string,
	refs: TextbookRef[]
): Topic => ({ id, unit, slug, title, summary, refs, status: 'planned' });

export const topics: Topic[] = [
	// Unit 1
	t('t01', 1, 'what-is-ai', 'What is AI', 'Definitions, history, types of AI and applications.', [
		{
			book: 'aima',
			sections: '1.1, 1.3, 1.4',
			title: 'What Is AI?; The History of AI; The State of the Art'
		}
	]),
	t(
		't02',
		1,
		'intelligent-agents',
		'Intelligent agents',
		'Agents, rationality, PEAS, environments and agent types.',
		[
			{
				book: 'aima',
				sections: '2.1 to 2.4',
				title: 'Agents and Environments to The Structure of Agents'
			}
		]
	),
	t(
		't03',
		1,
		'problem-solving-agents',
		'Problem-solving agents',
		'Formulating problems as states, actions and goals.',
		[
			{
				book: 'aima',
				sections: '3.1 to 3.3',
				title: 'Problem-Solving Agents; Example Problems; Search Algorithms'
			}
		]
	),
	t(
		't04',
		1,
		'uninformed-search',
		'Uninformed search',
		'BFS, DFS, uniform-cost, depth-limited, iterative deepening and bidirectional search.',
		[{ book: 'aima', sections: '3.4', title: 'Uninformed Search Strategies' }]
	),
	t(
		't05',
		1,
		'informed-search',
		'Informed search',
		'Heuristics, greedy best-first search and A*.',
		[
			{ book: 'aima', sections: '3.5', title: 'Informed (Heuristic) Search Strategies' },
			{ book: 'aima', sections: '3.6', title: 'Heuristic Functions' }
		]
	),
	t(
		't06',
		1,
		'adversarial-search',
		'Adversarial search',
		'Games, minimax and alpha-beta pruning.',
		[
			{
				book: 'aima',
				sections: '5.1 to 5.3',
				title: 'Game Theory; Optimal Decisions in Games; Alpha-Beta Tree Search'
			}
		]
	),
	t(
		't07',
		1,
		'constraint-satisfaction',
		'Constraint satisfaction problems',
		'Variables, domains, constraints and inference with arc consistency.',
		[
			{ book: 'aima', sections: '6.1', title: 'Defining Constraint Satisfaction Problems' },
			{ book: 'aima', sections: '6.2', title: 'Constraint Propagation: Inference in CSPs' }
		]
	),
	t(
		't08',
		1,
		'backtracking-search',
		'Backtracking search for CSPs',
		'Backtracking with heuristics, forward checking and back-jumping, and local search.',
		[
			{ book: 'aima', sections: '6.3', title: 'Backtracking Search for CSPs' },
			{ book: 'aima', sections: '6.4', title: 'Local Search for CSPs' }
		]
	),
	// Unit 2
	t(
		't09',
		2,
		'knowledge-representation',
		'Knowledge representation and reasoning',
		'How agents store knowledge and the main kinds of reasoning.',
		[
			{ book: 'aima', sections: '7.1', title: 'Knowledge-Based Agents' },
			{ book: 'aima', sections: '8.1', title: 'Representation Revisited' }
		]
	),
	t(
		't10',
		2,
		'propositional-logic',
		'Propositional logic',
		'Syntax, semantics, truth tables, equivalences and inference rules.',
		[
			{
				book: 'aima',
				sections: '7.3 to 7.5',
				title: 'Logic; Propositional Logic; Propositional Theorem Proving'
			}
		]
	),
	t(
		't11',
		2,
		'first-order-logic',
		'First-order logic',
		'Objects, relations, quantifiers and translating English into logic.',
		[
			{
				book: 'aima',
				sections: '8.1 to 8.3',
				title: 'Representation Revisited to Using First-Order Logic'
			}
		]
	),
	t(
		't12',
		2,
		'probability-bayes-rule',
		'Probability and Bayes rule',
		'Uncertainty, conditional probability, independence and Bayes rule.',
		[
			{
				book: 'aima',
				sections: '12.1 to 12.5',
				title: 'Acting under Uncertainty to Bayes Rule and Its Use'
			}
		]
	),
	t(
		't13',
		2,
		'bayesian-networks',
		'Bayesian networks',
		'Network structure, conditional probability tables and independence.',
		[
			{
				book: 'aima',
				sections: '13.1 to 13.2',
				title: 'Representing Knowledge in an Uncertain Domain; The Semantics of Bayesian Networks'
			}
		]
	),
	t(
		't14',
		2,
		'exact-inference',
		'Exact inference in Bayesian networks',
		'Enumeration, variable elimination, junction trees and belief propagation.',
		[{ book: 'aima', sections: '13.3', title: 'Exact Inference in Bayesian Networks' }]
	),
	t(
		't15',
		2,
		'approximate-inference',
		'Approximate inference in Bayesian networks',
		'Sampling, MCMC, variational inference and loopy belief propagation.',
		[{ book: 'aima', sections: '13.4', title: 'Approximate Inference in Bayesian Networks' }]
	),
	// Unit 3
	t(
		't16',
		3,
		'what-is-machine-learning',
		'What is machine learning',
		'Definitions, significance, AI versus ML versus deep learning.',
		[
			{
				book: 'alpaydin',
				sections: '1.1 to 1.2',
				title: 'What Is Machine Learning?; Examples of Machine Learning Applications'
			}
		]
	),
	t(
		't17',
		3,
		'types-of-machine-learning',
		'Types of machine learning',
		'Supervised, unsupervised, semi-supervised and reinforcement learning.',
		[{ book: 'alpaydin', sections: '1.2', title: 'Examples of Machine Learning Applications' }]
	),
	t(
		't18',
		3,
		'regression-and-classification',
		'Regression and classification',
		'The two supervised tasks, their types, algorithms and metrics.',
		[
			{
				book: 'alpaydin',
				sections: '2.1, 2.5, 2.6',
				title: 'Learning a Class from Examples; Learning Multiple Classes; Regression'
			}
		]
	),
	t(
		't19',
		3,
		'unsupervised-learning',
		'Unsupervised learning',
		'Clustering, dimensionality reduction, association rules and anomaly detection.',
		[
			{ book: 'alpaydin', sections: '6.3', title: 'Principal Component Analysis' },
			{ book: 'alpaydin', sections: '7.1', title: 'Clustering: Introduction' }
		]
	),
	t(
		't20',
		3,
		'reinforcement-learning',
		'Reinforcement learning',
		'Agents, rewards, policies, Q-learning and SARSA.',
		[
			{
				book: 'alpaydin',
				sections: '18.1 to 18.5',
				title: 'Reinforcement Learning: Introduction to Temporal Difference Learning'
			}
		]
	),
	t(
		't21',
		3,
		'data-preprocessing',
		'Data preprocessing and feature engineering',
		'Cleaning, transforming and selecting data and features.',
		[
			{
				book: 'alpaydin',
				sections: '6.1 to 6.3',
				title: 'Dimensionality Reduction: Introduction; Subset Selection; PCA'
			}
		]
	),
	t(
		't22',
		3,
		'probability-statistics-ml',
		'Probability and statistics for ML',
		'Distributions, maximum likelihood, bias and variance.',
		[
			{ book: 'alpaydin', sections: 'Ch. 3', title: 'Bayesian Decision Theory' },
			{ book: 'alpaydin', sections: 'Ch. 4', title: 'Parametric Methods' }
		]
	),
	t(
		't23',
		3,
		'gradient-descent',
		'Gradient descent and SGD',
		'Cost functions, learning rate, batch, stochastic and mini-batch descent.',
		[
			{ book: 'alpaydin', sections: '10.6', title: 'Gradient Descent' },
			{ book: 'aima', sections: '19.6', title: 'Linear Regression and Classification' }
		]
	),
	// Unit 4
	t(
		't24',
		4,
		'linear-regression',
		'Linear regression and least squares',
		'Fitting a line, the normal equation and multiple variables.',
		[
			{ book: 'alpaydin', sections: '2.6, 4.6, 5.8', title: 'Regression; Multivariate Regression' },
			{ book: 'aima', sections: '19.6', title: 'Linear Regression and Classification' }
		]
	),
	t(
		't25',
		4,
		'regularisation',
		'Regularisation: ridge and lasso',
		'L2 and L1 penalties and why they reduce overfitting.',
		[
			{
				book: 'aima',
				sections: '19.4, 19.6',
				title: 'Model Selection and Optimization; Linear Regression and Classification'
			}
		]
	),
	t(
		't26',
		4,
		'bayesian-linear-regression',
		'Bayesian linear regression',
		'Priors, posteriors and predictions with uncertainty.',
		[
			{
				book: 'alpaydin',
				sections: '16.4',
				title: 'Bayesian Estimation of the Parameters of a Function'
			}
		]
	),
	t(
		't27',
		4,
		'logistic-regression',
		'Discriminant functions and logistic regression',
		'Linear decision boundaries and the sigmoid model.',
		[
			{
				book: 'alpaydin',
				sections: '10.1 to 10.7',
				title: 'Linear Discrimination to Logistic Discrimination'
			}
		]
	),
	t(
		't28',
		4,
		'naive-bayes',
		'Naive Bayes',
		'A probabilistic generative classifier with an independence assumption.',
		[
			{ book: 'alpaydin', sections: 'Ch. 3', title: 'Bayesian Decision Theory' },
			{ book: 'aima', sections: '12.5', title: 'Bayes Rule and Its Use' }
		]
	),
	t(
		't29',
		4,
		'support-vector-machines',
		'Support vector machines',
		'Maximum margin, soft margin and the kernel trick.',
		[
			{
				book: 'alpaydin',
				sections: '13.1 to 13.5',
				title: 'Kernel Machines: Optimal Separating Hyperplane to Kernel Trick'
			},
			{ book: 'aima', sections: '19.7', title: 'Nonparametric Models (Support Vector Machines)' }
		]
	),
	t(
		't30',
		4,
		'decision-trees',
		'Decision trees',
		'Entropy, information gain, Gini index and pruning.',
		[
			{
				book: 'alpaydin',
				sections: '9.1 to 9.3',
				title: 'Decision Trees: Introduction; Univariate Trees; Pruning'
			},
			{ book: 'aima', sections: '19.3', title: 'Learning Decision Trees' }
		]
	),
	t('t31', 4, 'random-forests', 'Random forests', 'Many randomised trees voting together.', [
		{ book: 'alpaydin', sections: '17.6', title: 'Bagging' }
	]),
	t(
		't32',
		4,
		'overfitting-cross-validation',
		'Overfitting and cross-validation',
		'Bias and variance, remedies for overfitting and k-fold validation.',
		[
			{
				book: 'alpaydin',
				sections: '2.7, 4.7 to 4.8, 19.6',
				title: 'Model Selection and Generalization; Cross-Validation'
			},
			{ book: 'aima', sections: '19.4', title: 'Model Selection and Optimization' }
		]
	),
	t(
		't33',
		4,
		'evaluation-metrics',
		'Evaluation metrics',
		'Confusion matrix, precision, recall, F1, ROC-AUC and error measures.',
		[{ book: 'alpaydin', sections: '19.7', title: 'Measuring Classifier Performance' }]
	),
	t(
		't34',
		4,
		'hyperparameter-tuning',
		'Hyperparameter tuning',
		'Validation sets, grid search and random search.',
		[
			{
				book: 'alpaydin',
				sections: '19.2 to 19.6',
				title: 'Design and Analysis of Machine Learning Experiments'
			}
		]
	),
	t(
		't35',
		4,
		'interpretability',
		'Interpretability',
		'Coefficients, decision paths, feature importance, PDP, SHAP and LIME.',
		[]
	),
	// Unit 5
	t(
		't36',
		5,
		'ensemble-learning',
		'Ensemble learning: voting, bagging and stacking',
		'Combining several models into one stronger model.',
		[
			{ book: 'alpaydin', sections: '17.1 to 17.6, 17.9', title: 'Combining Multiple Learners' },
			{ book: 'aima', sections: '19.8', title: 'Ensemble Learning' }
		]
	),
	t(
		't37',
		5,
		'boosting',
		'Boosting',
		'Weak learners trained in sequence, with AdaBoost step by step.',
		[{ book: 'alpaydin', sections: '17.7', title: 'Boosting' }]
	),
	t('t38', 5, 'k-means', 'K-means clustering', 'Grouping unlabelled points around k centres.', [
		{
			book: 'alpaydin',
			sections: '7.3, 7.9',
			title: 'k-Means Clustering; Choosing the Number of Clusters'
		}
	]),
	t(
		't39',
		5,
		'k-nearest-neighbours',
		'K-nearest neighbours',
		'Classifying a point by its closest stored examples.',
		[
			{ book: 'alpaydin', sections: '8.4', title: 'Nonparametric Classification' },
			{ book: 'aima', sections: '19.7', title: 'Nonparametric Models' }
		]
	),
	t(
		't40',
		5,
		'gaussian-mixture-models',
		'Gaussian mixture models and EM',
		'Soft clustering with mixtures and the expectation-maximisation algorithm.',
		[
			{
				book: 'alpaydin',
				sections: '7.2, 7.4',
				title: 'Mixture Densities; Expectation-Maximization Algorithm'
			},
			{ book: 'aima', sections: '20.3', title: 'Learning with Hidden Variables: The EM Algorithm' }
		]
	)
];

/** Extra pages that are not topics but appear in breadcrumbs */
export const pages: Record<string, string> = {
	'/about': 'About',
	'/revision': 'Revision sheets',
	'/revision/unit-1': 'Unit 1 revision sheet',
	'/revision/unit-2': 'Unit 2 revision sheet',
	'/revision/unit-3': 'Unit 3 revision sheet',
	'/revision/unit-4': 'Unit 4 revision sheet',
	'/revision/unit-5': 'Unit 5 revision sheet',
	'/problems': 'Worked problems',
	'/problems/unit-1': 'Unit 1 worked problems',
	'/problems/unit-2': 'Unit 2 worked problems',
	'/problems/unit-3': 'Unit 3 worked problems',
	'/problems/unit-4': 'Unit 4 worked problems',
	'/problems/unit-5': 'Unit 5 worked problems',
	'/quiz': 'Quizzes',
	'/quiz/unit-1': 'Unit 1 quiz',
	'/quiz/unit-2': 'Unit 2 quiz',
	'/quiz/unit-3': 'Unit 3 quiz',
	'/quiz/unit-4': 'Unit 4 quiz',
	'/quiz/unit-5': 'Unit 5 quiz',
	'/quiz/custom': 'Custom quiz',
	'/games': 'Games',
	'/games/dust-duty': 'Dust Duty',
	'/games/city-courier': 'City Courier',
	'/games/stick-detective': 'Stick Detective',
	'/games/dont-get-fired': "Don't Get Fired",
	'/games/orchard-duel': 'Orchard Duel',
	'/games/timetable-tamer': 'Timetable Tamer',
	'/games/cave-of-clues': 'Cave of Clues',
	'/games/foggy-valley': 'Foggy Valley',
	'/games/twenty-questions': 'Twenty Questions',
	'/games/pizza-hubs': 'Pizza Hubs',
	'/progress': 'Your progress',
	'/glossary': 'Glossary',
	'/labs': 'Labs',
	'/questions': 'Question bank',
	'/questions/unit-1': 'Unit 1 question bank',
	'/questions/unit-2': 'Unit 2 question bank',
	'/questions/unit-3': 'Unit 3 question bank',
	'/questions/unit-4': 'Unit 4 question bank',
	'/questions/unit-5': 'Unit 5 question bank',
	'/teacher': 'Teacher dashboard',
	'/styleguide': 'Style guide'
};

export function unitByNumber(n: number): Unit {
	const unit = units.find((u) => u.number === n);
	if (!unit) throw new Error(`No unit ${n}`);
	return unit;
}

export function topicPath(topic: Topic): string {
	return `/${unitByNumber(topic.unit).slug}/${topic.slug}`;
}

export function topicsForUnit(n: number): Topic[] {
	return topics.filter((topic) => topic.unit === n);
}

export function topicById(id: string): Topic | undefined {
	return topics.find((topic) => topic.id === id);
}

/** Topics whose pages are published. Change a topic's status here when its page is finished. */
const published: Record<string, Status> = {
	t01: 'ready',
	t02: 'ready',
	t03: 'ready',
	t04: 'ready',
	t05: 'ready',
	t06: 'ready',
	t07: 'ready',
	t08: 'ready',
	t09: 'ready',
	t10: 'ready',
	t11: 'ready',
	t12: 'ready',
	t13: 'ready',
	t14: 'ready',
	t15: 'ready',
	t16: 'ready',
	t17: 'ready',
	t18: 'ready',
	t19: 'ready',
	t20: 'ready',
	t21: 'ready',
	t22: 'ready',
	t23: 'ready',
	t24: 'ready',
	t25: 'ready',
	t26: 'ready',
	t27: 'ready',
	t28: 'ready',
	t29: 'ready',
	t30: 'ready',
	t31: 'ready',
	t32: 'ready',
	t33: 'ready',
	t34: 'ready',
	t35: 'ready',
	t36: 'ready',
	t37: 'ready',
	t38: 'ready',
	t39: 'ready',
	t40: 'ready'
};
for (const topic of topics) topic.status = published[topic.id] ?? topic.status;

/** Published topics in reading order: unit order, then topic order */
export function readyTopics(): Topic[] {
	return topics.filter((topic) => topic.status === 'ready');
}

/** Previous and next published topics. Planned and draft topics are skipped. */
export function prevNext(id: string): { prev?: Topic; next?: Topic } {
	const list = readyTopics();
	const i = list.findIndex((topic) => topic.id === id);
	if (i === -1) return {};
	return { prev: list[i - 1], next: list[i + 1] };
}

export interface Crumb {
	label: string;
	href: string;
}

/** Breadcrumb trail for a path (without the base path). Home is always first. */
export function breadcrumbs(pathname: string): Crumb[] {
	const clean = pathname.replace(/\/+$/, '') || '/';
	const crumbs: Crumb[] = [{ label: 'Home', href: '/' }];
	if (clean === '/') return crumbs;

	const [first, second] = clean.split('/').filter(Boolean);
	const unit = units.find((u) => u.slug === first);
	if (unit) {
		crumbs.push({ label: `Unit ${unit.number}: ${unit.title}`, href: `/${unit.slug}` });
		if (second) {
			const topic = topics.find((x) => x.unit === unit.number && x.slug === second);
			crumbs.push({ label: topic ? topic.title : humanise(second), href: clean });
		}
		return crumbs;
	}

	crumbs.push({ label: pages[`/${first}`] ?? humanise(first), href: `/${first}` });
	if (second) crumbs.push({ label: pages[clean] ?? humanise(second), href: clean });
	return crumbs;
}

function humanise(slug: string): string {
	const text = slug.replace(/-/g, ' ');
	return text.charAt(0).toUpperCase() + text.slice(1);
}

/** True when a path points at a page that exists now (topics only once they are ready). */
export function isLive(path: string): boolean {
	const clean = path.split('#')[0].replace(/\/+$/, '');
	const topic = topics.find((t) => topicPath(t) === clean);
	return topic ? topic.status === 'ready' : true;
}
