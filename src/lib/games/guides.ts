/**
 * How to play each game. The record needs an entry for every GameId, so a new game does not pass
 * the type check until it has a guide.
 */
import type { Component } from 'svelte';
import { guide as caveOfClues } from './cave-of-clues/guide';
import { guide as cityCourier } from './city-courier/guide';
import { guide as dontGetFired } from './dont-get-fired/guide';
import { guide as dustDuty } from './dust-duty/guide';
import { guide as foggyValley } from './foggy-valley/guide';
import { guide as twentyQuestions } from './twenty-questions/guide';
import { guide as pizzaHubs } from './pizza-hubs/guide';
import type { GameId } from './games';
import { guide as orchardDuel } from './orchard-duel/guide';
import { guide as stickDetective } from './stick-detective/guide';
import { guide as timetableTamer } from './timetable-tamer/guide';

export interface Step {
	title: string;
	/** Where this is true, such as "Levels 1 to 3", if it is not true in the whole game */
	levels?: string;
	/** One short sentence or two in each line */
	lines: string[];
}

/** A way to win, to lose or to get a star */
export interface Rule {
	levels?: string;
	text: string;
}

export interface Guide {
	/** Two to four pages: the goal first, and then what the student does */
	steps: Step[];
	win: Rule[];
	lose: Rule[];
	/** What the second and the third star are for. The first one is always for winning. */
	stars: [Rule[], Rule[]];
	/** Draws a step by its index (400 by 250), and the end of a level (400 by 150) */
	Picture: Component<{ scene: number | 'win' | 'lose' }>;
}

export const guides: Record<GameId, Guide> = {
	'dust-duty': dustDuty,
	'city-courier': cityCourier,
	'stick-detective': stickDetective,
	'dont-get-fired': dontGetFired,
	'orchard-duel': orchardDuel,
	'timetable-tamer': timetableTamer,
	'cave-of-clues': caveOfClues,
	'foggy-valley': foggyValley,
	'twenty-questions': twentyQuestions,
	'pizza-hubs': pizzaHubs
};
