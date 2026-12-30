import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';
import { lakh, LOSS, SHARP, START, TARGET, TRUST } from './rules';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'You are the new data analyst. In each level, the boss gives you two tasks.',
				`You start with ${lakh(START)} and ${TRUST} trust. Make money, and keep the boss happy.`
			]
		},
		{
			title: 'Make three choices',
			lines: [
				'For each task, choose the type of problem, then the model, and then the reason for it.',
				'A wrong type or a wrong reason costs 1 trust.'
			]
		},
		{
			title: 'See what your model earns',
			lines: [
				'Your model works on 20 new cases. Each right answer earns money.',
				'The best model for the task earns the most.',
				`A model that does not fit the task costs ${lakh(LOSS)} and 1 trust.`
			]
		}
	],
	win: [
		{ text: `After both tasks, you have ${lakh(TARGET)} or more, and the boss still trusts you.` }
	],
	lose: [
		{ text: `You lose all ${TRUST} trust, or all your money. Then you are fired.` },
		{ text: `You finish both tasks with less than ${lakh(TARGET)}.` }
	],
	stars: [
		[{ text: 'Give the boss two good reasons' }],
		[{ text: `Finish with ${lakh(SHARP)} or more` }]
	]
};
