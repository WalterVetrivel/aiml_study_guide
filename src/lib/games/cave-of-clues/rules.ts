/**
 * The rules of Cave of Clues, a small Wumpus world. P6 means "room 6 has a pit". A room has a
 * breeze if and only if a room next to it has a pit, and a smell works the same way for the monster.
 */
import { evaluate, parse, type Formula, type Model } from '#lib/engines/logic/formula';
import type { Direction } from '../types';

export interface Cave {
	cols: number;
	rows: number;
	start: number;
	/** The room of the gem. The student can see it from the start, so it is safe. */
	gem: number;
	pits: number[];
	/** The student knows how many pits there are */
	counted?: boolean;
	/** There is one monster at most, and its room has no pit */
	monster?: number;
	/** True statements on the walls, in the notation of the topic page */
	notes?: Record<number, string>;
}

/** What the student has done so far */
export interface Trip {
	at: number;
	seen: number[];
	/** The monster got the samosa, and its room is safe now */
	fed: boolean;
}

/** One way to put the pits and the monster in the dark rooms that fits every clue */
export interface Guess {
	pits: number[];
	monster?: number;
}

/** What the clues prove about a room */
export type Verdict = 'safe' | 'pit' | 'monster' | 'unknown';

/** What a wrong claim costs, in minutes of lamp light. A step costs 1. */
export const WRONG_CLAIM = 2;

export const enter = ({ start }: Cave): Trip => ({ at: start, seen: [start], fed: false });

const steps: Record<Direction, [number, number]> = {
	up: [0, -1],
	left: [-1, 0],
	right: [1, 0],
	down: [0, 1]
};
/** The room on this side, if the cave goes on there. Rooms count from 1, row by row. */
export function next({ cols, rows }: Cave, room: number, way: Direction): number | undefined {
	const x = ((room - 1) % cols) + steps[way][0];
	const y = Math.floor((room - 1) / cols) + steps[way][1];
	return x < 0 || y < 0 || x >= cols || y >= rows ? undefined : y * cols + x + 1;
}
export const ways = Object.keys(steps) as Direction[];
export const beside = (cave: Cave, room: number) =>
	ways
		.map((way) => next(cave, room, way))
		.filter((other) => other !== undefined)
		.sort((a, b) => a - b);

export const breeze = (cave: Cave, room: number) =>
	beside(cave, room).some((other) => cave.pits.includes(other));
export const smell = (cave: Cave, room: number) =>
	cave.monster !== undefined && beside(cave, room).includes(cave.monster);

const rooms = ({ cols, rows }: Cave) => Array.from({ length: cols * rows }, (_, i) => i + 1);
/** Dark rooms next to a room that the student has seen */
export const edge = (cave: Cave, { seen }: Trip) =>
	rooms(cave).filter(
		(room) => !seen.includes(room) && beside(cave, room).some((other) => seen.includes(other))
	);

/** The propositions of a note, such as [7, 10] for P7 → P10 */
const about = (note: string) => [...note.matchAll(/P(\d+)/g)].map(([, room]) => Number(room));
const parsed = new Map<string, Formula>();
const read = (note: string) => {
	if (!parsed.has(note)) parsed.set(note, parse(note));
	return parsed.get(note)!;
};
/** The notes that the student has found */
export const found = ({ notes = {} }: Cave, { seen }: Trip) =>
	seen.filter((room) => notes[room]).map((room) => ({ room, note: notes[room] }));

/**
 * Every way to fill the dark rooms that fits the clues: the models of the knowledge base. Rooms
 * that no clue is about are left out, unless the student knows the number of pits.
 */
export function fits(cave: Cave, trip: Trip): Guess[] {
	const notes = found(cave, trip).map(({ note }) => note);
	const dark = [
		...new Set(cave.counted ? rooms(cave) : [...edge(cave, trip), ...notes.flatMap(about)])
	]
		.filter((room) => !trip.seen.includes(room) && room !== cave.gem)
		.filter((room) => !(trip.fed && room === cave.monster))
		.sort((a, b) => a - b);
	const smells = trip.seen.filter((room) => smell(cave, room));
	const homes =
		cave.monster === undefined || trip.fed
			? [undefined]
			: rooms(cave).filter(
					(room) =>
						!trip.seen.includes(room) &&
						room !== cave.gem &&
						trip.seen.every((seen) => beside(cave, seen).includes(room) === smells.includes(seen))
				);
	const pits: number[][] = [];
	for (let i = 0; i < 2 ** dark.length; i++) {
		const guess = dark.filter((_, k) => (i >> (dark.length - 1 - k)) & 1);
		if (cave.counted && guess.length !== cave.pits.length) continue;
		const model: Model = Object.fromEntries(guess.map((room) => [`P${room}`, true]));
		if (
			trip.seen.every(
				(room) => beside(cave, room).some((other) => guess.includes(other)) === breeze(cave, room)
			) &&
			notes.every((note) => evaluate(read(note), model))
		)
			pits.push(guess);
	}
	return homes.flatMap((monster) =>
		pits
			.filter((guess) => monster === undefined || !guess.includes(monster))
			.map((guess) => ({ pits: guess, monster }))
	);
}

const inside = ({ pits, monster }: Guess, room: number): Verdict =>
	pits.includes(room) ? 'pit' : monster === room ? 'monster' : 'safe';

/** What must be true about a dark room. It is "unknown" if the clues fit two answers. */
export function prove(cave: Cave, trip: Trip, room: number, all = fits(cave, trip)): Verdict {
	const verdicts = new Set(all.map((guess) => inside(guess, room)));
	const known =
		cave.counted ||
		room === cave.gem ||
		edge(cave, trip).includes(room) ||
		found(cave, trip).some(({ note }) => about(note).includes(room));
	return known && verdicts.size === 1 ? [...verdicts][0] : 'unknown';
}

/** A cave that fits every clue, and where the claim about this room is wrong */
export const against = (all: Guess[], room: number, claim: Verdict) =>
	all.find((guess) => inside(guess, room) !== claim);

/** Why the claim is true, in one sentence */
export function because(cave: Cave, trip: Trip, room: number, verdict: Verdict): string {
	const all = fits(cave, trip);
	const near = beside(cave, room).filter((other) => trip.seen.includes(other));
	const calm = near.find(
		(other) => !breeze(cave, other) && (!cave.monster || trip.fed || !smell(cave, other))
	);
	if (verdict === 'safe' && calm)
		return `Room ${calm} has no ${cave.monster && !trip.fed ? 'breeze and no smell' : 'breeze'}, so every room next to it is safe.`;
	const sign = verdict === 'pit' ? breeze : smell;
	const only =
		verdict !== 'safe' &&
		near.find(
			(other) =>
				sign(cave, other) &&
				beside(cave, other).every(
					(third) =>
						third === room ||
						trip.seen.includes(third) ||
						!all.some((guess) => inside(guess, third) === verdict)
				)
		);
	if (only)
		return `Room ${only} has a ${verdict === 'pit' ? 'breeze' : 'smell'}, and it cannot come from any other room.`;
	return verdict === 'safe'
		? 'It is safe in every cave that fits the clues.'
		: `It has the ${verdict} in every cave that fits the clues.`;
}

/** The new clue of a room in symbols, such as "P2 ∨ P6". Rooms that the student has seen are left out. */
export function clue(cave: Cave, trip: Trip, room: number, sign: 'P' | 'M'): string {
	const dark = beside(cave, room).filter((other) => !trip.seen.includes(other));
	const yes = sign === 'P' ? breeze(cave, room) : smell(cave, room);
	return dark.map((other) => `${yes ? '' : '¬'}${sign}${other}`).join(yes ? ' ∨ ' : ' ∧ ');
}
