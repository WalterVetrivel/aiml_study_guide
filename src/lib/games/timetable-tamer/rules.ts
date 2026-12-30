/**
 * The rules of Timetable Tamer. Each class is a variable, and its values are the places of the
 * timetable: a time and a room. A place is written as "9 R1".
 */
import type { CSP } from '#lib/engines/csp/csp';

export type Room = 'R1' | 'R2' | 'Lab';
export type Batch = 'A' | 'B' | 'C';
export type Place = `${number} ${Room}`;

export interface Lecture {
	id: string;
	teacher: string;
	batch: Batch;
	/** It needs the computers of the lab */
	lab?: boolean;
	/** The teacher is not free at this time */
	notAt?: number;
}

export interface Board {
	times: number[];
	rooms: Room[];
	classes: Lecture[];
}

/** Where each class is. A class that has no place yet is not in it. */
export type Timetable = Record<string, Place>;

export const timeOf = (place: Place) => Number(place.split(' ')[0]);
export const roomOf = (place: Place) => place.split(' ')[1] as Room;
export const places = ({ times, rooms }: Board) =>
	rooms.flatMap((room) => times.map((time): Place => `${time} ${room}`));

export type Clash =
	| { rule: 'room' | 'teacher' | 'batch'; other: Lecture }
	/** Rules about one class only */
	| { rule: 'lab' | 'time' };

/** The rule between two classes that these places break */
function between(a: Lecture, x: Place, b: Lecture, y: Place): Clash | undefined {
	if (x === y) return { rule: 'room', other: b };
	if (timeOf(x) !== timeOf(y)) return;
	if (a.teacher === b.teacher) return { rule: 'teacher', other: b };
	if (a.batch === b.batch) return { rule: 'batch', other: b };
}

/** Every rule that a class breaks in this place */
export function clashes(board: Board, table: Timetable, lecture: Lecture, place: Place): Clash[] {
	const found: Clash[] = [];
	if (lecture.lab && roomOf(place) !== 'Lab') found.push({ rule: 'lab' });
	if (lecture.notAt === timeOf(place)) found.push({ rule: 'time' });
	for (const other of board.classes) {
		if (other.id === lecture.id || !table[other.id]) continue;
		const clash = between(lecture, place, other, table[other.id]);
		if (clash) found.push(clash);
	}
	return found;
}

/** The places that are left for a class. Forward checking keeps this list for every class. */
export const domain = (board: Board, table: Timetable, lecture: Lecture) =>
	places(board).filter((place) => !clashes(board, table, lecture, place).length);

export const waiting = (board: Board, table: Timetable) =>
	board.classes.filter(({ id }) => !table[id]);

/** The classes that break a rule now, in a full timetable */
export const inConflict = (board: Board, table: Timetable) =>
	board.classes.filter(
		(lecture) => table[lecture.id] && clashes(board, table, lecture, table[lecture.id]).length
	);

/** The pairs of classes that clash, and the classes in a wrong place */
export const countClashes = (board: Board, table: Timetable) =>
	board.classes
		.filter(({ id }) => table[id])
		.flatMap((lecture) => clashes(board, table, lecture, table[lecture.id]))
		.reduce((sum, clash) => sum + ('other' in clash ? 0.5 : 1), 0);

/** The same problem for the search code of the topic page */
export function asCsp(board: Board): CSP {
	const ids = board.classes.map(({ id }) => id);
	const find = (id: string) => board.classes.find((lecture) => lecture.id === id)!;
	return {
		variables: ids,
		domains: Object.fromEntries(ids.map((id) => [id, places(board)])),
		neighbours: Object.fromEntries(ids.map((id) => [id, ids.filter((other) => other !== id)])),
		allowed: (a, x, b, y) => !between(find(a), x as Place, find(b), y as Place),
		unary: Object.fromEntries(
			board.classes.map((lecture) => [
				lecture.id,
				(x) => !clashes(board, {}, lecture, x as Place).length
			])
		)
	};
}
