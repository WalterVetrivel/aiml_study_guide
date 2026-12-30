import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';
import { COURIER, REACH, RENT } from './rules';

const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'Open pizza hubs in a town, so that every house gets its pizza on time.',
				'You only choose the plan. K-means moves the hubs to better places.'
			]
		},
		{
			title: 'Assign and move',
			lines: [
				'Assign: each house goes to its nearest hub.',
				'Move: each hub goes to the mean of its own houses.',
				'These two steps repeat until no house changes its hub. In level 1, you do them by hand.'
			]
		},
		{
			title: 'Plan the day',
			levels: 'Levels 2 to 5',
			lines: [
				'Tap the numbers to choose where the hubs start. The same numbers are on the map.',
				`A pizza is late if the house is more than ${REACH} km from its hub.`,
				'If the day goes wrong, change your plan and try the next day.'
			]
		},
		{
			title: 'New things later',
			levels: 'Levels 3 to 5',
			lines: [
				`In level 3, you choose the number of hubs. Each one costs ${rupees(RENT)} a day, and long deliveries also cost money.`,
				'In level 4, one house can get its own courier. The hubs do not count it.',
				`In level 5, you choose all of this, and the courier costs ${rupees(COURIER)}.`
			]
		}
	],
	win: [
		{ levels: 'Level 1', text: 'You finish all the steps.' },
		{ levels: 'Levels 2 to 5', text: 'No pizza is late, and the day is not too expensive.' }
	],
	lose: [
		{ levels: 'Level 1', text: 'Three wrong answers make three late pizzas.' },
		{ levels: 'Levels 2 to 5', text: 'You have no days left.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{ levels: 'Level 1', text: 'Make no mistake' },
			{ levels: 'Levels 2 to 5', text: 'Win on the first day' }
		]
	]
};
