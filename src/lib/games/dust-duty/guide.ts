import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'You program a robot vacuum cleaner. It works alone, with the rules that you give it.',
				'It must clean the rooms and score enough points before its battery is empty.'
			]
		},
		{
			title: 'Choose the cards',
			lines: [
				'Each card is a rule: if this, then that. Tap a card to add it.',
				'The robot reads from the top. The first card that matches decides, so the order is important.',
				'In level 1, you first drive the robot yourself with the arrows.'
			]
		},
		{
			title: 'Run the robot',
			lines: [
				'Press Run the robot, and watch what it does.',
				'Cleaning a dirty room gives points. Every other move costs 1 point.',
				'Each move uses 1 unit of battery.',
				'If it goes wrong, change the cards and run it again.'
			]
		}
	],
	win: [{ text: 'The run ends, and the score has reached the target of the level.' }],
	lose: [
		{ text: 'The run ends with a score below the target.' },
		{ text: 'No card matches, so the robot does not know what to do.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[{ text: 'Reach the star score of the level' }]
	]
};
