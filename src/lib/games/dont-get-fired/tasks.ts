/** The eight tasks from the boss: the problem, the models to choose from, and the reasons */
import type { Lesson } from '../types';
import { baskets, groups, houses, leavers, loans, machines, sales, spam, type Run } from './models';
import type { Fit } from './rules';

export interface Choice {
	name: string;
	fit: Fit;
	run: (seed: number) => Run;
	/** Why it suits the task. A trap has no good reason, so the boss does not ask. */
	why?: string;
	/** What happened, from the number of right answers and an extra number of the model */
	report: (right: number, extra: number) => string;
}

export interface Task {
	title: string;
	brief: string;
	question: string;
	types: string[];
	/** The index of the right type */
	type: number;
	/** What the boss says after a wrong type */
	hint: string;
	choices: Choice[];
	/** Two reasons that are wrong for every model of the task */
	excuses: [string, string];
	/** What the 20 new cases are */
	cases: string;
	lesson: Lesson;
	/**
	 * Example data that shows the lesson clearly. Small samples can be lucky or unlucky, so
	 * levels.test.ts checks each of these, and a game picks one of them.
	 */
	seeds: number[];
}

const question = 'What type of problem is it?';
const types = ['Regression', 'Classification', 'Clustering', 'Association rules'];

export const tasks = {
	sales: {
		title: 'Sales forecast',
		brief: 'Forecast next month’s sales in rupees from the money we spend on advertisements.',
		question,
		types,
		type: 0,
		hint: 'I want an amount in rupees, and a number is a regression problem.',
		choices: [
			{
				name: 'Linear regression',
				fit: 'best',
				run: (seed) => sales(seed, 'line'),
				why: 'It predicts a number, and sales rise in a straight line with advertisements',
				report: (right) =>
					`The line was close to the real sales in ${right} of 20 months. It is simple, so 12 old months were enough to train it.`
			},
			{
				name: 'Polynomial regression, degree 6',
				fit: 'fair',
				run: (seed) => sales(seed, 'curve'),
				why: 'It predicts a number, and a curve can bend to follow the sales',
				report: (right) =>
					`The curve was close in ${right} of 20 months. It also bent to follow the noise in the 12 old months. A straight line was enough.`
			},
			{
				name: 'Logistic regression',
				fit: 'trap',
				run: (seed) => sales(seed, 'logistic'),
				report: (right) =>
					`It was close in only ${right} of 20 months. In spite of its name, logistic regression chooses a class. It could say “high month” or “low month”, but not an amount.`
			}
		],
		excuses: ['It groups the months that look alike', 'It works without any old sales figures'],
		cases: 'new months',
		lesson: {
			path: '/unit-3/regression-and-classification#differences-between-regression-and-classification',
			title: 'Differences between regression and classification'
		},
		seeds: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13]
	},
	spam: {
		title: 'Spam filter',
		brief:
			'Keep spam out of the support inbox. We have 80 old emails, each marked spam or not spam.',
		question,
		types,
		type: 1,
		hint: 'Each email gets one of two labels, and that is a classification problem.',
		choices: [
			{
				name: 'Naive Bayes',
				fit: 'best',
				run: (seed) => spam(seed, 'bayes'),
				why: 'It learns from the labels how likely each word is in spam, and joins all the words',
				report: (right) =>
					`It sorted ${right} of 20 emails correctly. It used every word of an email, and 80 emails were enough.`
			},
			{
				name: 'Decision tree',
				fit: 'fair',
				run: (seed) => spam(seed, 'tree'),
				why: 'It learns from the labels which words to ask about, one after the other',
				report: (right) =>
					`It sorted ${right} of 20 emails correctly. It asks about only a few words, so it misses spam that uses other words.`
			},
			{
				name: 'K-means with 2 groups',
				fit: 'trap',
				run: (seed) => spam(seed, 'clusters'),
				report: (right) =>
					`It sorted only ${right} of 20 emails correctly. It ignored the labels, and grouped the emails by their language, Tamil or English.`
			}
		],
		excuses: ['It predicts the price of each email', 'It does not need the old labels'],
		cases: 'new emails',
		lesson: { path: '/unit-4/naive-bayes#naive-bayes-classifier', title: 'Naive Bayes classifier' },
		seeds: [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
	},
	groups: {
		title: 'Customer groups',
		brief:
			'Marketing can print 3 different posters. Find the groups of similar customers. Nobody has named the groups yet.',
		question,
		types,
		type: 2,
		hint: 'We have no labels, and we want groups of similar customers. That is clustering.',
		choices: [
			{
				name: 'K-means with 3 groups',
				fit: 'best',
				run: (seed) => groups(seed, 'three'),
				why: 'It finds groups without labels, and 3 groups match the 3 posters',
				report: (right) =>
					`${right} of 20 new customers got the right poster. K-means found the 3 groups without any labels.`
			},
			{
				name: 'K-means with 10 groups',
				fit: 'fair',
				run: (seed) => groups(seed, 'ten'),
				why: 'It finds groups without labels, and small groups hold very similar customers',
				report: (right) =>
					`Only ${right} of 20 new customers got the right poster. K was too large, so K-means cut each real group into small pieces.`
			},
			{
				name: 'Logistic regression',
				fit: 'trap',
				run: (seed) => groups(seed, 'classifier'),
				report: () =>
					'Nothing could be trained. A classifier learns from labels, and these customers have none.'
			}
		],
		excuses: [
			'It learns from customers whose group is known',
			'It predicts how much each customer will spend'
		],
		cases: 'new customers',
		lesson: { path: '/unit-5/k-means#k-means-clustering', title: 'K-means clustering' },
		seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
	},
	baskets: {
		title: 'Sold together',
		brief:
			'Look at 100 old bills. What should we offer to a customer who takes tea, so that they buy it too?',
		question,
		types,
		type: 3,
		hint: 'We want products that are bought together. Association rules find them.',
		choices: [
			{
				name: 'Association rules (Apriori)',
				fit: 'best',
				run: (seed) => baskets(seed, 'rules'),
				why: 'It finds products that are in the same bill more often than by chance',
				report: (right) =>
					`${right} of 20 tea buyers also took the offer. The rule “tea, then biscuits” had the highest lift.`
			},
			{
				name: 'Offer the best seller',
				fit: 'fair',
				run: (seed) => baskets(seed, 'popular'),
				why: 'Many customers buy it anyway, so many tea buyers will too',
				report: (right) =>
					`${right} of 20 tea buyers took the offer, which was milk. Milk sells well to everyone, and has no special link with tea.`
			},
			{
				name: 'Linear regression',
				fit: 'trap',
				run: (seed) => baskets(seed, 'regression'),
				report: () =>
					'Nothing could be trained. Linear regression predicts a number, and here there is no number to predict.'
			}
		],
		excuses: [
			'It draws a straight line through the bills',
			'It learns from bills that are marked good or bad'
		],
		cases: 'new tea buyers',
		lesson: {
			path: '/unit-3/unsupervised-learning#association-rule-learning',
			title: 'Association rule learning'
		},
		seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]
	},
	leavers: {
		title: 'Customers who leave',
		brief:
			'About 10 of every 100 customers leave us. Find them, so that we can call them in time. A call costs very little.',
		question,
		types,
		type: 1,
		hint: 'The answer is “leaves” or “stays”. Two labels mean classification.',
		choices: [
			{
				name: 'Logistic regression, chosen by recall',
				fit: 'best',
				run: (seed) => leavers(seed, 'recall'),
				why: 'Recall counts how many of the leaving customers we find',
				report: (right, extra) =>
					`It found ${right} of 20 customers who left. It also called some who wanted to stay, so its accuracy is only ${extra}%. A call is cheap, so that is fine.`
			},
			{
				name: 'Decision tree, chosen by recall',
				fit: 'fair',
				run: (seed) => leavers(seed, 'tree'),
				why: 'Recall counts how many of the leaving customers a tree finds',
				report: (right) =>
					`It found ${right} of 20 customers who left. The right measure, but the tree had only 20 old leavers to learn from.`
			},
			{
				name: 'Logistic regression, chosen by accuracy',
				fit: 'trap',
				run: (seed) => leavers(seed, 'accuracy'),
				report: (right, extra) =>
					`Its accuracy is ${extra}%, but it found only ${right} of 20 customers who left. Most customers stay, so a model that says “stays” is nearly always right, and does not help us.`
			}
		],
		excuses: [
			'It gives the highest accuracy, and that is all we need',
			'It groups the customers without labels'
		],
		cases: 'customers who left',
		lesson: {
			path: '/unit-4/evaluation-metrics#classification-metrics',
			title: 'Classification metrics'
		},
		seeds: [1, 2, 11, 12, 18, 27, 31, 45, 46, 47, 48, 49]
	},
	loans: {
		title: 'Loans',
		brief:
			'Decide who gets a loan. The law says that we must tell each customer the reason for our decision.',
		question,
		types,
		type: 1,
		hint: 'The answer is “give the loan” or “do not”. Two labels mean classification.',
		choices: [
			{
				name: 'Decision tree',
				fit: 'best',
				run: (seed) => loans(seed, 'tree'),
				why: 'Its path of questions is the reason, and we can read it to the customer',
				report: (right) =>
					`It was right for ${right} of 20 customers. Each one could hear the reason, such as “low income, so no loan”.`
			},
			{
				name: 'Logistic regression',
				fit: 'fair',
				run: (seed) => loans(seed, 'logistic'),
				why: 'Its weights show how much each fact counts for or against the customer',
				report: (right) =>
					`It was right for ${right} of 20 customers. But weights are harder to explain than questions, so the staff needed more time.`
			},
			{
				name: 'Random forest',
				fit: 'trap',
				run: (seed) => loans(seed, 'forest'),
				report: (right, extra) =>
					`It was right for ${right} of 20 customers. But ${extra} trees voted, and nobody could tell a customer the reason. The company had to pay a fine.`
			}
		],
		excuses: ['Many trees vote, and that is easy to explain', 'It does not need any old loans'],
		cases: 'new customers',
		lesson: {
			path: '/unit-4/interpretability#interpretable-and-black-box-models',
			title: 'Interpretable and black-box models'
		},
		seeds: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14]
	},
	houses: {
		title: 'House prices',
		brief:
			'Predict the price of a house. We have 20 columns of facts, but only 23 old sales. Most columns may be useless.',
		question,
		types,
		type: 0,
		hint: 'A price is a number, and that is a regression problem.',
		choices: [
			{
				name: 'Lasso regression',
				fit: 'best',
				run: (seed) => houses(seed, 'lasso'),
				why: 'It makes the weights of useless columns exactly 0',
				report: (right, extra) =>
					`It was close for ${right} of 20 houses. It kept ${extra} of the 20 columns, and gave the others a weight of 0.`
			},
			{
				name: 'Ridge regression',
				fit: 'fair',
				run: (seed) => houses(seed, 'ridge'),
				why: 'It makes all the weights smaller, so no column counts too much',
				report: (right) =>
					`It was close for ${right} of 20 houses. It made the weights small, but it kept all 20 columns, also the useless ones.`
			},
			{
				name: 'Plain least squares',
				fit: 'trap',
				run: (seed) => houses(seed, 'plain'),
				report: (right) =>
					`It was close for only ${right} of 20 houses. With 20 columns and 23 sales, it learned the noise. This is overfitting.`
			}
		],
		excuses: [
			'It fits the old prices perfectly, so it is right for new ones',
			'It puts each house into a price class'
		],
		cases: 'new houses',
		lesson: { path: '/unit-4/regularisation#lasso-regression', title: 'Lasso regression' },
		seeds: [1, 3, 4, 12, 13, 25, 26, 29, 30, 33, 36, 43]
	},
	machines: {
		title: 'A model that fails',
		brief:
			'Our decision tree says which machines will stop. It is 100% right on old data, but often wrong on new data. Fix it.',
		question: 'What is wrong with the tree?',
		types: ['Overfitting', 'Underfitting', 'It needs clustering', 'The learning rate is too high'],
		type: 0,
		hint: 'It is perfect on old data and bad on new data. That is overfitting.',
		choices: [
			{
				name: 'Cross-validation, then a random forest',
				fit: 'best',
				run: (seed) => machines(seed, 'forest'),
				why: 'It tests on data that was held back, and many trees together cancel their mistakes',
				report: (right) =>
					`It was right for ${right} of 20 new machines. Cross-validation chose the settings, and 45 trees voted.`
			},
			{
				name: 'Prune the tree to 2 questions',
				fit: 'fair',
				run: (seed) => machines(seed, 'pruned'),
				why: 'A smaller tree cannot learn all the noise in the old data',
				report: (right) =>
					`It was right for ${right} of 20 new machines. The small tree does not learn the noise, but 2 questions are too few here.`
			},
			{
				name: 'Let the tree grow deeper',
				fit: 'trap',
				run: (seed) => machines(seed, 'deeper'),
				report: (right) =>
					`It was right for only ${right} of 20 new machines. The tree was already perfect on old data, so more questions only learn more noise.`
			}
		],
		excuses: ['It makes the score on the old data even better', 'It needs no test on new data'],
		cases: 'new machines',
		lesson: { path: '/unit-4/overfitting-cross-validation#overfitting', title: 'Overfitting' },
		seeds: [7, 11, 12, 14, 17, 21, 27, 39, 40, 41, 57, 58]
	}
} satisfies Record<string, Task>;
