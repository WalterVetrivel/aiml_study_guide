/** The four quarters of the year. Each one has two tasks, in a new order each time. */
import { tasks, type Task } from './tasks';

export interface Level {
	brief: string;
	tasks: [Task, Task];
	/** Shown after a win */
	why: string;
}

export const levels: Level[] = [
	{
		brief:
			'Welcome! Finish the quarter with ₹6 lakh, and keep my trust. Two mistakes are fine. Three, and you are out.',
		tasks: [tasks.sales, tasks.spam],
		why: 'You looked at the answer that the boss wants. A number needs regression, and a label needs classification.'
	},
	{
		brief:
			'New quarter, new ₹3 lakh. This time, nobody has labelled the data. Reach ₹6 lakh again.',
		tasks: [tasks.groups, tasks.baskets],
		why: 'You learned from data without labels. Clustering finds similar customers, and association rules find products that sell together.'
	},
	{
		brief:
			'This quarter, a high score is not enough. Think about what a mistake costs us. Reach ₹6 lakh.',
		tasks: [tasks.leavers, tasks.loans],
		why: 'You chose the model for the job, not for the highest accuracy. Recall finds the customers who leave, and a tree can give its reasons.'
	},
	{
		brief:
			'Last quarter! These models look perfect on old data, and I do not trust them. Reach ₹6 lakh.',
		tasks: [tasks.houses, tasks.machines],
		why: 'You stopped overfitting. A model must work on new data, so keep it simple and test it on data that it has not seen.'
	}
];
