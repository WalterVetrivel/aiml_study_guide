import type { Guide } from '../guides';
import Picture from './GuidePicture.svelte';

export const guide: Guide = {
	Picture,
	steps: [
		{
			title: 'Your job',
			lines: [
				'Walk down to the camp at the lowest point, before your steps or your time run out.',
				'Thick fog hides the camp. You only feel the slope under your feet.',
				'Your place is the weights of a model, and your height is the cost. Walking down is training.'
			]
		},
		{
			title: 'Take a step',
			lines: [
				'You always go against the slope, so you go downhill.',
				'You choose the learning rate (α). The length of your step is α × the slope.',
				'The small map shows where you were. In levels 1 and 2, a dashed line shows your next step.'
			]
		},
		{
			title: 'Watch your height',
			lines: [
				'If the learning rate is too small, you hardly move.',
				'If it is too large, you jump over the valley and land higher on the other side.',
				'You can change the learning rate before every step.'
			]
		},
		{
			title: 'Ask the guides',
			levels: 'Levels 3 to 5',
			lines: [
				'Eight guides tell you the slope. Each one is a little wrong, but their mean is exact.',
				'Each guide takes 1 minute. Asking all of them is slow, and asking one is quick but noisy.'
			]
		}
	],
	win: [{ text: 'You reach the camp.' }],
	lose: [
		{ text: 'You have no steps or no time left.' },
		{ text: 'You take a step that is too long, and land outside the map.' }
	],
	stars: [
		[{ text: 'Get every puzzle right the first time' }],
		[
			{ levels: 'Level 1', text: 'Use 4 steps or fewer' },
			{ levels: 'Level 2', text: 'Use 9 steps or fewer' },
			{ levels: 'Level 3', text: 'Use 6 minutes or less' },
			{ levels: 'Levels 4 and 5', text: 'Use 8 minutes or less' }
		]
	]
};
