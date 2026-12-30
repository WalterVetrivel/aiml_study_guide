import { describe, expect, it } from 'vitest';
import { parse } from '#lib/engines/logic/formula';
import { entails } from '#lib/engines/logic/propositional';
import { gameById } from '../games';
import { levels, type Level } from './levels';
import {
	against,
	beside,
	breeze,
	clue,
	edge,
	enter,
	fits,
	found,
	next,
	prove,
	smell,
	ways,
	WRONG_CLAIM,
	type Cave,
	type Trip
} from './rules';

/** No breeze and no smell in a room that the student has seen next to it */
const quiet = (cave: Cave, trip: Trip, room: number) =>
	beside(cave, room).some(
		(other) => trip.seen.includes(other) && !breeze(cave, other) && !smell(cave, other)
	);

/**
 * The fewest steps to the gem without a guess. `cave` has the clues that the student uses, and
 * `real` has the pits.
 */
function walk({ cave: real, boards }: Level, cave = real, feed = true) {
	const queue: { trip: Trip; steps: number; closed: number[] }[] = [
		{ trip: enter(real), steps: 0, closed: [] }
	];
	const done = new Set<string>();
	for (const { trip, steps, closed } of queue) {
		if (trip.seen.includes(real.gem) && (!boards || closed.length === real.pits.length))
			return steps;
		const key = `${trip.at} ${[...trip.seen].sort((a, b) => a - b).join()} ${trip.fed}`;
		if (done.has(key)) continue;
		done.add(key);
		const all = fits(cave, trip);
		for (const way of ways) {
			const room = next(real, trip.at, way);
			if (!room) continue;
			const verdict = trip.seen.includes(room) ? 'safe' : prove(cave, trip, room, all);
			const fed = trip.fed || verdict === 'monster';
			if (verdict !== 'safe' && !(feed && verdict === 'monster')) continue;
			const after = { at: room, seen: [...new Set([...trip.seen, room])], fed };
			const caves = fits(cave, after);
			const boarded = real.pits.filter((pit) => prove(cave, after, pit, caves) === 'pit');
			queue.push({ trip: after, steps: steps + 1, closed: boarded });
		}
	}
}

/** Every trip that a careful student can be on */
function trips({ cave }: Level) {
	const all = new Map<string, Trip>();
	const go = (trip: Trip) => {
		const key = `${[...trip.seen].sort((a, b) => a - b).join()} ${trip.fed}`;
		if (all.has(key)) return;
		all.set(key, trip);
		for (const room of edge(cave, trip)) {
			const verdict = prove(cave, trip, room);
			if (verdict === 'safe') go({ ...trip, at: room, seen: [...trip.seen, room] });
			if (verdict === 'monster') go({ ...trip, fed: true });
		}
	};
	go(enter(cave));
	return [...all.values()];
}

describe('Cave of Clues', () => {
	it('has a name for every level', () => {
		expect(gameById('cave-of-clues').levels).toHaveLength(levels.length);
	});

	it.each(levels.map((level, i) => [i + 1, level] as const))(
		'level %i can be won with proofs alone, with light for a wrong claim',
		(_, level) => {
			const steps = walk(level);
			expect(steps).toBeDefined();
			expect(level.light - steps!).toBeGreaterThan(WRONG_CLAIM);
			// But not with light to walk everywhere twice
			expect(level.light).toBeLessThan(steps! * 2 + 4);
		}
	);

	it.each(levels.map((level, i) => [i + 1, level] as const))(
		'the proofs in level %i are never wrong',
		(_, level) => {
			const { cave } = level;
			for (const trip of trips(level)) {
				const all = fits(cave, trip);
				expect(all.length).toBeGreaterThan(0);
				for (const room of edge(cave, trip)) {
					const verdict = prove(cave, trip, room, all);
					const real = cave.pits.includes(room)
						? 'pit'
						: cave.monster === room && !trip.fed
							? 'monster'
							: 'safe';
					if (verdict === 'unknown') expect(against(all, room, real)).toBeDefined();
					else expect(verdict).toBe(real);
				}
			}
		}
	);

	it('agrees with the truth tables of the topic page', () => {
		for (const level of [levels[0], levels[2]]) {
			const { cave } = level;
			for (const trip of trips(level)) {
				const seen = trip.seen.map((room) => `¬P${room}`);
				const winds = trip.seen.map((room) => {
					const pits = beside(cave, room).map((other) => `P${other}`);
					return `${breeze(cave, room) ? '' : '¬'}(${pits.join(' ∨ ')})`;
				});
				const notes = found(cave, trip).map(({ note }) => note);
				const kb = [`¬P${cave.gem}`, ...seen, ...winds, ...notes].map(parse);
				for (const room of edge(cave, trip)) {
					const verdict = prove(cave, trip, room);
					expect(entails(kb, parse(`¬P${room}`)).entailed).toBe(verdict === 'safe');
					expect(entails(kb, parse(`P${room}`)).entailed).toBe(verdict === 'pit');
				}
			}
		}
	});

	it('level 1 needs only the quiet rooms, and levels 3 to 5 need more', () => {
		const calm = ({ cave }: Level) => {
			let trip = enter(cave);
			for (;;) {
				const room = edge(cave, trip).find((room) => room === cave.gem || quiet(cave, trip, room));
				if (!room) return trip.seen.includes(cave.gem);
				trip = { ...trip, at: room, seen: [...trip.seen, room] };
			}
		};
		expect(levels.map(calm)).toEqual([true, true, false, false, false]);
	});

	it('cannot be proved without the notes, the samosa or the number of pits', () => {
		const [, , notes, monster, count] = levels;
		expect(walk(notes, { ...notes.cave, notes: undefined })).toBeUndefined();
		expect(walk(monster, monster.cave, false)).toBeUndefined();
		expect(walk(count, { ...count.cave, counted: false })).toBeUndefined();
	});

	it('writes the clue of a room in symbols', () => {
		const { cave } = levels[3];
		const trip = { at: 5, seen: [9, 5], fed: false };
		expect(clue(cave, trip, 5, 'P')).toBe('¬P1 ∧ ¬P6');
		expect(clue(cave, trip, 5, 'M')).toBe('M1 ∨ M6');
	});

	it('gives every puzzle one right answer', () => {
		for (const { puzzles } of levels)
			for (const { options, answer } of puzzles) {
				expect(new Set(options).size).toBe(4);
				expect(options[answer]).toBeDefined();
			}
	});
});
