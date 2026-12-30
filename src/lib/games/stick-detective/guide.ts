import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';
import { COST, GAIN, SHARP, SURE, TRUST, WRONG } from './rules';

const guess = 'Levels 1 to 3';
const decide = 'Level 4';
const sure = `${SURE * 100}%`;

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'Someone took the last samosa. Use the clues to find out how likely it is that a student is guilty.',
				'You cannot be certain, but you can work out the probability.'
			]
		},
		{
			title: 'Count who matches',
			lines: [
				'After a clue, look only at the people who match it.',
				'Divide the guilty ones by everyone who matches.',
				'Example: 6 guilty and 4 innocent students match. 6 ÷ 10 = 60%.'
			]
		},
		{
			title: 'Make your guess',
			levels: guess,
			lines: [
				'Move the slider to your answer, and check it.',
				`A guess is right when it is less than ${WRONG} points away.`,
				'A wrong guess costs 1 trust. Then you get a hint and try again.'
			]
		},
		{
			title: 'Accuse or let go',
			levels: decide,
			lines: [
				`Accuse from ${sure}. Below ${sure}, let the student go.`,
				'A new clue costs 1 coin.',
				'Each decision that breaks this rule costs 1 trust.',
				`A right accusation gives ${GAIN} points, and a wrong one costs ${COST}.`
			]
		}
	],
	win: [
		{ levels: guess, text: 'You solve every case and still have trust.' },
		{ levels: decide, text: 'You decide on every suspect, still have trust, and reach 20 points.' }
	],
	lose: [
		{ text: `You lose all ${TRUST} trust.` },
		{ levels: decide, text: 'You finish with fewer than 20 points.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{ levels: guess, text: `Make every first guess within ${SHARP} points` },
			{ levels: decide, text: `Follow the ${sure} rule every time, and keep a coin` }
		]
	]
};
