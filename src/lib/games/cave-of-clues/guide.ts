import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';
import { WRONG_CLAIM } from './rules';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'Walk through a dark cave to the gem before your lamp goes out.',
				'Some dark rooms have a pit. Each step takes 1 minute of light.'
			]
		},
		{
			title: 'Read the clues',
			lines: [
				'You feel a breeze in every room next to a pit. Rooms are next to each other up, down, left and right.',
				'No breeze means that all rooms next to you are safe.',
				'P6 means "room 6 has a pit", and ¬P6 means that it does not. Here, the breeze in room 5 tells you P1 ∨ P6.'
			]
		},
		{
			title: 'Prove a room',
			lines: [
				'Tap a dark room, and say if it is safe or has a pit. Your clues must prove it.',
				`If they do not, you lose ${WRONG_CLAIM} minutes, and you see another cave that fits the clues.`,
				'You can also walk into a room without this. Do it only when you are sure.'
			]
		},
		{
			title: 'New things later',
			levels: 'Levels 2 to 5',
			lines: [
				'In level 2, you put a warning board at every pit.',
				'In level 3, notes on the walls give you true statements.',
				'In level 4, rooms next to the monster smell. Throw your only samosa into its room.',
				'In level 5, small maps show every cave that fits your clues.'
			]
		}
	],
	win: [
		{ levels: 'Levels 1, 3, 4 and 5', text: 'You reach the gem.' },
		{ levels: 'Level 2', text: 'You reach the gem, and every pit has a warning board.' }
	],
	lose: [
		{ text: 'You walk into a pit, or your lamp goes out.' },
		{
			levels: 'Level 4',
			text: 'You meet the hungry monster, or throw the samosa to the wrong room.'
		}
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{
				text: 'Never guess: go only into rooms that your clues prove to be safe, and claim nothing wrong'
			}
		]
	]
};
