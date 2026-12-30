import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'The game thinks of a mystery animal. Find it with only a few questions.',
				'Luck does not help. The game always gives the answer that leaves the most work for you.'
			]
		},
		{
			title: 'Choose a question',
			lines: [
				'Tap a question. Every card shows its answer.',
				'Count the answers, and compare the groups that they make. Then ask the best question.',
				'Animals with a different answer leave the game.'
			]
		},
		{
			title: 'Watch the entropy',
			lines: [
				'Entropy shows how mixed the group is. At 0 bits, you know the answer.',
				'The information gain of a question is how much the entropy goes down.',
				'After each question, you see your gain, and also the question with the highest gain.'
			]
		},
		{
			title: 'New things later',
			levels: 'Levels 3 to 5',
			lines: [
				'In levels 3 and 4, you find the food, not the name. You are done when all the animals left eat the same kind of food.',
				'In level 4, the mystery animal is new, so it is not on the cards.',
				'In level 5, you build a whole tree. Every branch needs its own question until all the animals in it have the same group.'
			]
		}
	],
	win: [
		{ levels: 'Levels 1 and 2', text: 'Only one animal is left.' },
		{ levels: 'Levels 3 and 4', text: 'You know what the mystery animal eats.' },
		{ levels: 'Level 5', text: 'Every animal is sorted into its group.' }
	],
	lose: [
		{ text: 'You have no questions left, and the animals are still mixed.' },
		{ levels: 'Level 4', text: 'You ask for something that a new animal does not share.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{ levels: 'Level 1', text: 'Use 3 questions' },
			{ levels: 'Levels 2 and 5', text: 'Use 4 questions' },
			{ levels: 'Levels 3 and 4', text: 'Use 2 questions' }
		]
	]
};
