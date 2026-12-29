/**
 * The rules of Dust Duty, with no drawing code. The robot takes one turn at a
 * time: it senses, the first card that matches decides, and it acts.
 */
import type { Direction, RoomKind } from '../types';

export type Move = 'clean' | 'stop' | Direction;
export type Dirt = 0 | 1 | 2;

export interface House {
	/** Rooms in each row */
	columns: number;
	rooms: RoomKind[];
	start: number;
	dirt: Dirt[];
	/** Points for cleaning each room. Every room is worth 10 when this is not given. */
	points?: number[];
	battery: number;
	/** Dust comes back after this many turns, in each room in turn */
	dustEvery?: number;
	/** The robot sees only the room it is in */
	dark?: boolean;
}

export interface State {
	at: number;
	facing: Direction;
	dirt: Dirt[];
	/** Rooms that the robot has been in. This is its memory. */
	visited: boolean[];
	/** Rooms that were clean when the robot was last there */
	cleanBefore: boolean[];
	battery: number;
	score: number;
	turn: number;
	/** What happened in this turn */
	move?: Move;
	/** The card that decided, as an index in the program */
	card?: number;
	/** The robot stopped, its battery is empty, or no card matched */
	end?: 'stopped' | 'empty' | 'stuck';
}

export interface Card {
	id: string;
	when: string;
	then: string;
	/** The move of this card, or undefined when the card does not match */
	act: (house: House, state: State) => Move | undefined;
}

export const pointsOf = (house: House, room: number) => house.points?.[room] ?? 10;

const place = (house: House, room: number) => ({
	x: room % house.columns,
	y: Math.floor(room / house.columns)
});

export function distance(house: House, from: number, to: number) {
	const a = place(house, from);
	const b = place(house, to);
	return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** The doors of a room: the room behind each one */
export function doors(house: House, room: number): Partial<Record<Direction, number>> {
	const { x, y } = place(house, room);
	const all: [Direction, boolean, number][] = [
		['up', y > 0, room - house.columns],
		['left', x > 0, room - 1],
		['right', x < house.columns - 1, room + 1],
		['down', true, room + house.columns]
	];
	return Object.fromEntries(
		all
			.filter(([, inside, to]) => inside && to < house.rooms.length)
			.map(([way, , to]) => [way, to])
	);
}

/** The first move on the way to a room: along the row, then along the column */
export function towards(house: House, from: number, to: number): Direction {
	const a = place(house, from);
	const b = place(house, to);
	if (a.x !== b.x) return a.x < b.x ? 'right' : 'left';
	return a.y < b.y ? 'down' : 'up';
}

export function start(house: House): State {
	return look(house, {
		at: house.start,
		facing: 'right',
		dirt: [...house.dirt],
		visited: house.rooms.map(() => false),
		cleanBefore: house.rooms.map(() => false),
		battery: house.battery,
		score: 0,
		turn: 0
	});
}

/** The robot remembers what it senses in this room */
function look(house: House, state: State): State {
	const set = (list: boolean[], value: boolean) => list.with(state.at, value);
	return {
		...state,
		visited: set(state.visited, true),
		cleanBefore: set(state.cleanBefore, !state.dirt[state.at])
	};
}

/** One turn. Cleaning a dirty room gives its points, and every other move costs 1. */
export function act(house: House, state: State, move: Move, card?: number): State {
	if (state.end) return state;
	if (move === 'stop') return { ...state, move, card, end: 'stopped' };
	const next = { ...state, move, card, battery: state.battery - 1, turn: state.turn + 1 };
	if (move === 'clean') {
		next.score += state.dirt[state.at] ? pointsOf(house, state.at) : -1;
		next.dirt = state.dirt.with(state.at, 0);
	} else {
		next.at = doors(house, state.at)[move] ?? state.at;
		next.facing = move;
		next.score -= 1;
	}
	if (next.battery === 0) next.end = 'empty';
	else if (house.dustEvery && next.turn % house.dustEvery === 0)
		next.dirt = next.dirt.with((next.turn / house.dustEvery) % house.rooms.length, 1);
	return look(house, next);
}

/** One turn of the robot with its program */
export function step(house: House, state: State, program: readonly Card[]): State {
	for (const [i, card] of program.entries()) {
		const move = card.act(house, state);
		if (move) return act(house, state, move, i);
	}
	return { ...state, move: undefined, card: undefined, end: 'stuck' };
}

/** Every state from the start to the end of the run */
export function run(house: House, program: readonly Card[]): State[] {
	const states = [start(house)];
	while (!states.at(-1)!.end) states.push(step(house, states.at(-1)!, program));
	return states;
}
