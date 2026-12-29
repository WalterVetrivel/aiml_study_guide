/** The five levels of Dust Duty. levels.test.ts proves that each one can be won and lost. */
import { roomNames, type Lesson, type Puzzle } from '../types';
import { pointsOf, type House, type State } from './rules';

export interface Level {
	brief: string;
	house: House;
	/** The student drives first, to set a score to beat */
	drive?: boolean;
	/** Ids of the cards that the student can choose */
	cards: string[];
	/** The score that wins */
	target: number;
	/** The score for the third star */
	star: number;
	/** Said after a win */
	why: string;
	/** Said after a loss, when it knows more than `reason` does */
	hint?: (end: State) => string | undefined;
	lesson: Lesson;
	puzzles: Puzzle[];
}

const agents = '/unit-1/intelligent-agents';

const two: House = {
	columns: 2,
	rooms: ['living', 'kitchen'],
	start: 0,
	dirt: [2, 1],
	battery: 12
};

export const levels: Level[] = [
	{
		brief:
			'Choose cards that tell the robot what to do. Clean both rooms and score 10 points to win.',
		house: two,
		drive: true,
		cards: ['right', 'clean', 'left', 'clean-again'],
		target: 10,
		star: 10,
		why: 'The robot cleaned both rooms with three simple rules. It looks only at the room it is in now. But it kept moving after the work was done, and lost points.',
		hint: (end) =>
			end.end === 'stuck' && !end.dirt.some(Boolean)
				? 'Both rooms are clean, but then the robot was in the kitchen and no card matched. Add a card for the kitchen.'
				: undefined,
		lesson: { path: `${agents}#simple-reflex-agents`, title: 'Simple reflex agents' },
		puzzles: [
			{
				question: 'Your robot uses only what it senses now. Which type of agent is it?',
				options: [
					'Simple reflex agent',
					'Model-based reflex agent',
					'Utility-based agent',
					'Learning agent'
				],
				answer: 0,
				why: 'A simple reflex agent uses if-then rules on the current percept. It has no memory.'
			}
		]
	},
	{
		brief: 'Every move costs a point. Score 15 points to win. The robot now has a memory.',
		house: two,
		cards: ['clean', 'right', 'left', 'stop-here', 'stop-all'],
		target: 15,
		star: 19,
		why: 'The robot remembered that both rooms were clean, so it stopped. The score is the performance measure: it gives points for clean rooms and takes points for moves.',
		hint: (end) =>
			end.end === 'empty' && !end.dirt.some(Boolean)
				? 'Both rooms are clean, but the robot kept moving and each move cost a point. It needs to remember when to stop.'
				: undefined,
		lesson: { path: `${agents}#model-based-reflex-agents`, title: 'Model-based reflex agents' },
		puzzles: [
			{
				question: 'Why can this robot stop at the right time?',
				options: [
					'It can see both rooms at once',
					'It remembers which rooms are clean',
					'It has a bigger battery',
					'It learns from its mistakes'
				],
				answer: 1,
				why: 'It senses only one room at a time. Its memory, called the internal state, tells it about the other room.'
			},
			{
				question:
					'The robot can be in 2 rooms, and each room can be clean or dirty. How many states are there?',
				options: ['2', '4', '6', '8'],
				answer: 3,
				why: '2 places for the robot × 2 × 2 = 8 states. The page on problem-solving agents shows all of them.'
			}
		]
	},
	{
		brief: 'Nine rooms, and the robot sees only the room it is in. Score 35 points to win.',
		house: {
			columns: 3,
			rooms: [
				'living',
				'kitchen',
				'dining',
				'hall',
				'study',
				'store',
				'bedroom',
				'bathroom',
				'balcony'
			],
			start: 0,
			dirt: [0, 1, 0, 2, 0, 1, 0, 2, 1],
			battery: 20,
			dark: true
		},
		cards: ['wander', 'clean', 'stop-here', 'new-room', 'stop-all'],
		target: 35,
		star: 42,
		why: 'The robot remembered where it had been, so it went to every room once. A robot without memory visits the same rooms again and again.',
		hint: (end) =>
			end.end === 'stuck' && !end.dirt.some(Boolean)
				? 'All the rooms are clean, but then no card matched. Add a card for when the work is done.'
				: undefined,
		lesson: {
			path: `${agents}#properties-of-task-environments`,
			title: 'Properties of task environments'
		},
		puzzles: [
			{
				question: 'The robot cannot see the other rooms. What kind of environment is this?',
				options: ['Fully observable', 'Partially observable', 'Multi-agent', 'Continuous'],
				answer: 1,
				why: 'Some information is missing, so the environment is partially observable. A memory helps the agent.'
			}
		]
	},
	{
		brief: 'Dust comes back every 4 turns, in one of the rooms. Score 40 points to win.',
		house: { ...two, battery: 24, dustEvery: 4 },
		cards: ['clean', 'stop-all', 'left', 'right', 'stop-here'],
		target: 40,
		star: 53,
		why: 'The robot kept checking the rooms, so it cleaned the new dust. The program that won level 2 loses here, because the environment changed.',
		hint: (end) =>
			end.end === 'stopped'
				? 'The robot stopped, and then the dust came back. What the robot remembers can be out of date.'
				: undefined,
		lesson: {
			path: `${agents}#what-rationality-depends-on`,
			title: 'What rationality depends on'
		},
		puzzles: [
			{
				question:
					'Stopping was right in level 2 and is wrong here. Which part of PEAS changed the most?',
				options: ['Performance measure', 'Environment', 'Actuators', 'Sensors'],
				answer: 1,
				why: 'The score, the wheels and the sensors are the same. The environment now makes new dust, so a different action is rational.'
			}
		]
	},
	{
		brief:
			'The battery is too small for every room. Look at the points, and score 50 points to win.',
		house: {
			columns: 3,
			rooms: ['store', 'kitchen', 'dining', 'hall', 'living', 'bedroom'],
			start: 4,
			dirt: [1, 2, 1, 1, 0, 2],
			points: [10, 20, 20, 10, 0, 40],
			battery: 6
		},
		cards: ['nearest', 'clean', 'highest', 'utility', 'stop-done'],
		target: 50,
		star: 77,
		why: 'The robot cleaned the rooms that matter most before the battery was empty.',
		hint: (end) =>
			end.dirt[5]
				? 'The battery was empty before the robot cleaned the bedroom, which gives the most points. The nearest room is not always the best one.'
				: undefined,
		lesson: { path: `${agents}#utility-based-agents`, title: 'Utility-based agents' },
		puzzles: [
			{
				question:
					'Which type of agent gives each choice a number for how good it is, and takes the highest?',
				options: [
					'Simple reflex agent',
					'Model-based reflex agent',
					'Goal-based agent',
					'Utility-based agent'
				],
				answer: 3,
				why: 'A goal-based agent only asks if it reaches the goal. A utility-based agent also asks how good each way is.'
			}
		]
	}
];

export const outcome = (level: Level, state: State): 'playing' | 'won' | 'lost' =>
	!state.end ? 'playing' : state.end !== 'stuck' && state.score >= level.target ? 'won' : 'lost';

const roomName = (house: House, room: number) => roomNames[house.rooms[room]].toLowerCase();

/** Why the run ended this way, for the result */
export function reason(level: Level, end: State): string {
	if (outcome(level, end) === 'won') return level.why;
	const hint = level.hint?.(end);
	if (hint) return hint;
	const { house } = level;
	const dirty = end.dirt.filter(Boolean).length;
	if (end.end === 'stuck')
		return `The robot was in the ${roomName(house, end.at)} and no card matched, so it did not know what to do. An agent needs an action for everything it can sense.`;
	if (dirty === house.dirt.filter(Boolean).length)
		return 'The robot did not clean any room. The first card that matches decides, so check the order of your cards.';
	const rooms = dirty === 1 ? '1 room was' : `${dirty} rooms were`;
	if (dirty)
		return end.end === 'stopped'
			? `The robot stopped, but ${rooms} still dirty.`
			: `The battery is empty, and ${rooms} still dirty.`;
	return `The robot scored ${end.score} points. It needed ${level.target}.`;
}

/** What happened in a turn, for the line under the picture and for screen readers */
export function says(house: House, state: State, before?: State): string {
	const here = roomName(house, state.at);
	if (!before) return `The robot is in the ${here}.`;
	if (state.end === 'stuck') return `No card matches in the ${here}.`;
	if (state.move === 'stop') return 'The robot stops.';
	if (state.move !== 'clean') return `The robot goes to the ${here}. −1 point.`;
	return before.dirt[before.at]
		? `The robot cleans the ${here}. +${pointsOf(house, state.at)} points.`
		: `The ${here} was already clean. −1 point.`;
}

/** The picture in words */
export function describe(house: House, state: State): string {
	const parts = house.rooms.map((_, room) => {
		const seen = !house.dark || state.visited[room];
		const look = seen ? (state.dirt[room] ? 'dirty' : 'clean') : 'not seen yet';
		const points = house.points?.[room] ? `, ${house.points[room]} points` : '';
		return `${roomName(house, room)} ${look}${points}`;
	});
	return `The robot is in the ${roomName(house, state.at)}. Rooms: ${parts.join('; ')}.`;
}
