/**
 * The lab exercises, in order. The Labs page, sidebar, breadcrumbs, search and
 * previous/next links all read from this file. Each lab has a page at
 * src/routes/labs/<slug>/+page.svx, with `lab: <slug>` in its frontmatter.
 */
import { topicById, topicPath, type Topic } from './nav';

export interface Lab {
	/** Exercise number as in the lab manual, for example "4.i" */
	no: string;
	slug: string;
	title: string;
	summary: string;
	/** File name in the notebooks folder of the lab repository */
	notebook: string;
	/** File names in the Datasets folder of the lab repository */
	datasets: string[];
	/** Ids of the topics that teach the ideas behind the exercise */
	topics: string[];
}

export interface Experiment {
	number: number;
	title: string;
	labs: Lab[];
}

export const LAB_REPO = 'https://github.com/WalterVetrivel/aiml_lab_2026';

export const COLAB = 'https://colab.research.google.com/';

export const experiments: Experiment[] = [
	{
		number: 1,
		title: 'Informed search algorithms',
		labs: [
			{
				no: '1',
				slug: 'informed-search',
				title: 'A* and memory-bounded A*',
				summary: 'Find the shortest path in a graph, first with A*, then with a limit on memory.',
				notebook: 'Expt1_InformedSearch.ipynb',
				datasets: [],
				topics: ['t05']
			}
		]
	},
	{
		number: 2,
		title: 'Naive Bayes models',
		labs: [
			{
				no: '2',
				slug: 'naive-bayes',
				title: 'Naive Bayes spam filter',
				summary: 'Classify text messages as spam or ham from the words they contain.',
				notebook: 'Expt2_NaiveBayes.ipynb',
				datasets: ['spam.csv'],
				topics: ['t28', 't33']
			}
		]
	},
	{
		number: 3,
		title: 'Bayesian networks',
		labs: [
			{
				no: '3',
				slug: 'bayesian-networks',
				title: 'Bayesian network for heart disease',
				summary: 'Learn the probabilities of a network from patient data and ask it questions.',
				notebook: 'Expt3_BayesianNetworks.ipynb',
				datasets: ['heart.csv'],
				topics: ['t13', 't14']
			}
		]
	},
	{
		number: 4,
		title: 'Regression models',
		labs: [
			{
				no: '4.i',
				slug: 'linear-regression',
				title: 'Linear regression',
				summary: 'Predict a salary from the years of experience with a straight line.',
				notebook: 'Expt4i_LinearRegression.ipynb',
				datasets: ['Salary_Data.csv'],
				topics: ['t24']
			},
			{
				no: '4.ii',
				slug: 'multiple-linear-regression',
				title: 'Multiple linear regression',
				summary: 'Predict the profit of a startup from its spending and its state.',
				notebook: 'Expt4ii_MultipleLinearRegression.ipynb',
				datasets: ['50_Startups.csv'],
				topics: ['t24', 't21']
			}
		]
	},
	{
		number: 5,
		title: 'Decision trees and random forests',
		labs: [
			{
				no: '5.i',
				slug: 'decision-trees',
				title: 'Decision trees',
				summary: 'Decide who is eligible, and draw the tree that makes the decision.',
				notebook: 'Expt5i_DecisionTrees.ipynb',
				datasets: [],
				topics: ['t30']
			},
			{
				no: '5.ii',
				slug: 'random-forests',
				title: 'Random forests',
				summary: 'Predict house prices with 100 trees and see which features matter most.',
				notebook: 'Expt5ii_RandomForests.ipynb',
				datasets: ['boston.csv'],
				topics: ['t31', 't35']
			}
		]
	},
	{
		number: 6,
		title: 'SVM models',
		labs: [
			{
				no: '6',
				slug: 'support-vector-machines',
				title: 'Support vector machine',
				summary: 'Separate apples from oranges by weight and size, and plot the decision regions.',
				notebook: 'Expt6_SVM.ipynb',
				datasets: ['apples_and_oranges.csv'],
				topics: ['t29']
			}
		]
	},
	{
		number: 7,
		title: 'Ensemble techniques',
		labs: [
			{
				no: '7.i',
				slug: 'averaging',
				title: 'Averaging method',
				summary: 'Combine 100 small KNN classifiers with bagging and compare them with one KNN.',
				notebook: 'Expt7_EnsembleTechniques.ipynb',
				datasets: [],
				topics: ['t36', 't39']
			},
			{
				no: '7.ii',
				slug: 'adaboost',
				title: 'AdaBoost',
				summary: 'Train weak learners one after another on the same iris data.',
				notebook: 'Expt7_EnsembleTechniques.ipynb',
				datasets: [],
				topics: ['t37']
			},
			{
				no: '7.iii',
				slug: 'gradient-boosting',
				title: 'Gradient boosting',
				summary: 'Predict house prices with boosted trees and compare them with linear regression.',
				notebook: 'Expt7_EnsembleTechniques.ipynb',
				datasets: ['boston.csv'],
				topics: ['t37', 't23']
			}
		]
	},
	{
		number: 8,
		title: 'Clustering algorithms',
		labs: [
			{
				no: '8.i',
				slug: 'k-means',
				title: 'K-means clustering',
				summary: 'Divide customers into two groups by what they spend and how often they visit.',
				notebook: 'Expt8i_KMeansClustering.ipynb',
				datasets: ['customer_purchases.csv'],
				topics: ['t38']
			},
			{
				no: '8.ii',
				slug: 'hierarchical-clustering',
				title: 'Hierarchical clustering',
				summary: 'Group animals by their features by merging the closest ones first.',
				notebook: 'Expt8ii_HierarchicalClustering.ipynb',
				datasets: ['animals.csv'],
				topics: ['t19']
			},
			{
				no: '8.iii',
				slug: 'dbscan',
				title: 'DBSCAN clustering',
				summary: 'Find dense groups of customers and mark the rest as outliers.',
				notebook: 'Expt8iii_DBSCANClustering.ipynb',
				datasets: ['customer_purchases.csv'],
				topics: ['t19']
			}
		]
	}
];

export const labs: Lab[] = experiments.flatMap((e) => e.labs);

export const labPath = (lab: Lab): string => `/labs/${lab.slug}`;

export const labBySlug = (slug: string): Lab | undefined => labs.find((l) => l.slug === slug);

export const notebookUrl = (lab: Lab): string => `${LAB_REPO}/blob/main/notebooks/${lab.notebook}`;

export const datasetUrl = (file: string): string => `${LAB_REPO}/blob/main/Datasets/${file}`;

/** The topics that teach the ideas behind a lab */
export const labTopics = (lab: Lab): Topic[] =>
	lab.topics.map(topicById).filter((t): t is Topic => t?.status === 'ready');

export const labsForTopic = (id: string): Lab[] => labs.filter((l) => l.topics.includes(id));

export interface PageLink {
	title: string;
	path: string;
}

export function prevNextLab(slug: string): { prev?: PageLink; next?: PageLink } {
	const i = labs.findIndex((l) => l.slug === slug);
	const link = (l?: Lab) => l && { title: `${l.no}. ${l.title}`, path: labPath(l) };
	return i === -1 ? {} : { prev: link(labs[i - 1]), next: link(labs[i + 1]) };
}

export const topicLink = (t: Topic): PageLink => ({ title: t.title, path: topicPath(t) });
