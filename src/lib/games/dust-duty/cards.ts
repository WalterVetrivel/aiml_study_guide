/** The "if this, then that" cards of Dust Duty */
import { distance, doors, pointsOf, towards, type Card, type House, type State } from './rules';
import type { Direction } from '../types';

const inRoom = (house: House, state: State, room: string) => house.rooms[state.at] === room;
const all = (list: boolean[]) => list.every(Boolean);

/** The room with the highest value. The first one wins a tie. */
const best = (rooms: number[], value: (room: number) => number) =>
	rooms.reduce<number | undefined>(
		(top, room) => (top === undefined || value(room) > value(top) ? room : top),
		undefined
	);

const go = (house: House, state: State, room: number | undefined) =>
	room === undefined || room === state.at ? undefined : towards(house, state.at, room);

const indices = (house: House, test: (room: number) => boolean) =>
	house.rooms.map((_, room) => room).filter(test);

const list: Card[] = [
	{
		id: 'clean',
		when: 'this room is dirty',
		then: 'Clean',
		act: (_, s) => (s.dirt[s.at] ? 'clean' : undefined)
	},
	{
		id: 'clean-again',
		when: 'this room is clean',
		then: 'Clean',
		act: (_, s) => (s.dirt[s.at] ? undefined : 'clean')
	},
	{
		id: 'right',
		when: 'this is the living room',
		then: 'Go right',
		act: (h, s) => (inRoom(h, s, 'living') ? 'right' : undefined)
	},
	{
		id: 'left',
		when: 'this is the kitchen',
		then: 'Go left',
		act: (h, s) => (inRoom(h, s, 'kitchen') ? 'left' : undefined)
	},
	{
		id: 'stop-here',
		when: 'this room is clean',
		then: 'Stop',
		act: (_, s) => (s.dirt[s.at] ? undefined : 'stop')
	},
	{
		id: 'stop-all',
		when: 'I remember that all rooms are clean',
		then: 'Stop',
		act: (_, s) => (all(s.cleanBefore) ? 'stop' : undefined)
	},
	{
		id: 'new-room',
		when: 'I remember a room I have not visited',
		then: 'Go to the nearest one',
		act: (h, s) =>
			go(
				h,
				s,
				best(
					indices(h, (room) => !s.visited[room]),
					(room) => -distance(h, s.at, room)
				)
			)
	},
	{
		id: 'wander',
		when: 'this room is clean',
		then: 'Go through any door',
		// Looks random, but is the same every time
		act: (h, s) => {
			if (s.dirt[s.at]) return;
			const ways = Object.keys(doors(h, s.at)) as Direction[];
			return ways[(s.turn * 5 + s.at) % ways.length];
		}
	},
	{
		id: 'nearest',
		when: 'a room is dirty',
		then: 'Go to the nearest one',
		act: (h, s) =>
			go(
				h,
				s,
				best(
					indices(h, (room) => s.dirt[room] > 0),
					(room) => -distance(h, s.at, room)
				)
			)
	},
	{
		id: 'highest',
		when: 'a room is dirty',
		then: 'Go to the one with the most points',
		act: (h, s) =>
			go(
				h,
				s,
				best(
					indices(h, (room) => s.dirt[room] > 0),
					(room) => pointsOf(h, room)
				)
			)
	},
	{
		id: 'utility',
		when: 'a room is dirty',
		then: 'Go where each unit of battery gives the most points',
		act: (h, s) => {
			const cost = (room: number) => distance(h, s.at, room) + 1;
			const rooms = indices(h, (room) => s.dirt[room] > 0 && cost(room) <= s.battery);
			return go(
				h,
				s,
				best(rooms, (room) => (pointsOf(h, room) - cost(room) + 1) / cost(room))
			);
		}
	},
	{
		id: 'stop-done',
		when: 'no card above matches',
		then: 'Stop',
		act: () => 'stop'
	}
];

export const cards = new Map(list.map((card) => [card.id, card]));
export const toCards = (ids: readonly string[]) => ids.map((id) => cards.get(id)!);
