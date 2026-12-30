import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'You drive a delivery van. Take each parcel to the red pin before the clock runs out.',
				'Some levels have more than one parcel. The clock does not start again for the next one.'
			]
		},
		{
			title: 'Choose an algorithm',
			lines: [
				'A search algorithm finds a route for you. Choose one, and watch it search the map.',
				'From level 3, searching takes time too: half a minute for each junction that it expands.'
			]
		},
		{
			title: 'Drive the route',
			lines: [
				'Drive with the arrow buttons, or with the arrow keys.',
				'A clear road takes 1 minute. A dashed red road has a traffic jam, and its number is the minutes it takes.',
				'At the pin, press Deliver.'
			]
		}
	],
	win: [{ text: 'You deliver every parcel before the time is over.' }],
	lose: [
		{
			text: 'The clock runs out before the last delivery. A slow search or a long route uses too much time.'
		}
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[{ text: 'Use no more time than the best algorithm needs' }]
	]
};
