import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';
import { levels } from './levels';

const fill = 'Levels 1 to 4';
const repair = 'Level 5';
const last = levels[levels.length - 1];

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'The college timetable is a wild monster, and every clash makes it angry.',
				'Give each class a time and a room, and the monster will be calm.'
			]
		},
		{
			title: 'Know the rules',
			lines: [
				'A teacher can teach only one class at a time. A batch can also have only one, and its letter is on the card.',
				'A room can hold only one class at a time.',
				'Some cards have a rule of their own, such as “lab” or “not at 10”.',
				'Here, AI and OS clash, because Arun cannot teach both at 9.'
			]
		},
		{
			title: 'Place the classes',
			levels: fill,
			lines: [
				'Choose a class, and then choose its place. In levels 2 and 3, the classes come in order.',
				'Each try takes one move. In levels 1 and 2, a try that breaks a rule also takes one.',
				'If you are stuck, take back the last class. This is free, but you do not get the move back.',
				'In levels 3 and 4, the number on a class shows how many places it has left. A cross marks a place that does not fit.'
			]
		},
		{
			title: 'Repair the timetable',
			levels: repair,
			lines: [
				'This timetable is already full of clashes. A class with a clash has the mark “!”.',
				'Choose a class, and then an empty place for it. Each time you move a class, it takes one move.'
			]
		}
	],
	win: [
		{ levels: fill, text: 'Every class has a place, and no rule is broken.' },
		{ levels: repair, text: 'No clash is left.' }
	],
	lose: [
		{
			levels: fill,
			text: 'You have fewer moves left than classes that still need a place.'
		},
		{ levels: repair, text: 'You have no moves left, and there is still a clash.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{ levels: fill, text: 'Use only one move for each class' },
			{ levels: repair, text: `Use only ${last.fewest} moves` }
		]
	]
};
