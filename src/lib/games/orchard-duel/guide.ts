import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';
import { MANGOES, WRONG_CUT } from './rules';

const climb = 'Levels 1 and 2';
const saw = 'Levels 3 to 5';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'You and a clever robot share the mangoes of a tree.',
				`Each branch end has ${MANGOES} mangoes. The number is how many you get, and the robot gets the rest.`
			]
		},
		{
			title: 'Take turns',
			levels: climb,
			lines: [
				'You choose a branch, and then the robot chooses. In level 2, you choose once more.',
				'The robot always leaves you as few mangoes as it can.',
				'Here, branch B is best. The robot can leave you 2 on A and 1 on C, but 5 on B.'
			]
		},
		{
			title: 'Check or cut',
			levels: saw,
			lines: [
				`The ends are hidden. To check one takes 1 minute, and a wrong cut costs ${WRONG_CUT}.`,
				'α is the best number that you have so far. β is the best one for the robot.',
				'Cut the rest of a branch when α is equal to β or larger. Here, on branch B, α = 5 and β = 3.',
				'In level 5, you also choose which branch to search first.'
			]
		}
	],
	win: [
		{ levels: climb, text: 'After the last tree, you have more mangoes than the robot.' },
		{ levels: saw, text: 'You finish every tree before the time is over.' }
	],
	lose: [
		{ levels: climb, text: 'The robot has as many mangoes as you, or more.' },
		{ levels: saw, text: 'The time runs out before you finish the last tree.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{ levels: climb, text: 'Make the best move every time' },
			{ levels: saw, text: 'Waste no time: no wrong cuts, and no checks that you do not need' }
		]
	]
};
