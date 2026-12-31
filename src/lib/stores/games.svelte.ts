/** The stars that the reader has won in the mini-games. They stay in this browser. */
import { games, gameById, type GameId } from '#lib/games/games';
import { play, type Sound } from '#lib/games/ui/sounds';
import { changed } from './changes';
import { readSaved, writeSaved } from './saved';

const KEY = 'games';

export type StarCount = 0 | 1 | 2 | 3;

interface Saved {
	version: 1;
	/** Stars for each level, such as { 'dust-duty': [3, 2, 0, 0, 0] } */
	stars: Partial<Record<GameId, StarCount[]>>;
	/** The level that Continue opens */
	last?: { game: GameId; level: number };
	sound: boolean;
}

const isStars = (n: unknown): n is StarCount => n === 0 || n === 1 || n === 2 || n === 3;

/** Checks what was saved, and leaves out anything that does not fit the games */
export function toProgress(saved: unknown): Saved {
	const { stars, last, sound } = (saved ?? {}) as { [K in keyof Saved]?: unknown };
	const clean: Saved = { version: 1, stars: {}, sound: sound === true };
	for (const { id, levels = [] } of games) {
		const list = (stars as Record<string, unknown> | null | undefined)?.[id];
		if (Array.isArray(list))
			clean.stars[id] = levels.map((_, i) => (isStars(list[i]) ? list[i] : 0));
	}
	const { game: id, level } = (last ?? {}) as { game?: unknown; level?: unknown };
	const game = games.find((g) => g.id === id);
	if (game?.levels && Number.isInteger(level) && game.levels[(level as number) - 1])
		clean.last = { game: game.id, level: level as number };
	return clean;
}

class Progress {
	#saved = $state.raw(toProgress(null));
	/** False until the page has hydrated, because the built page cannot know what was saved */
	ready = $state(false);

	load() {
		this.#saved = toProgress(readSaved(KEY));
		this.ready = true;
	}

	/** Another tab may have changed it. Where nothing can be saved, the stars last until the page closes. */
	#refresh() {
		const saved = readSaved(KEY);
		if (saved) this.#saved = toProgress(saved);
	}

	#save(change: Partial<Saved>) {
		this.#refresh();
		this.#saved = { ...this.#saved, ...change };
		writeSaved(KEY, this.#saved);
	}

	/** The stars of a level. Levels start at 1. */
	stars(game: GameId, level: number): StarCount {
		return this.#saved.stars[game]?.[level - 1] ?? 0;
	}

	total(game: GameId) {
		return (this.#saved.stars[game] ?? []).reduce<number>((sum, n) => sum + n, 0);
	}

	/** Level 1 is always open. Winning a level opens the next one. */
	isOpen(game: GameId, level: number) {
		return level === 1 || this.stars(game, level - 1) > 0;
	}

	/** The badge is for winning the last level */
	hasBadge(game: GameId) {
		const count = gameById(game).levels?.length;
		return !!count && this.stars(game, count) > 0;
	}

	get any() {
		return games.some((game) => this.total(game.id) > 0);
	}

	/** The first level that is not won yet */
	next(game: GameId) {
		const count = gameById(game).levels?.length ?? 1;
		for (let level = 1; level <= count; level++) if (!this.stars(game, level)) return level;
		return undefined;
	}

	get last() {
		return this.#saved.last;
	}

	opened(game: GameId, level: number) {
		this.#save({ last: { game, level } });
	}

	/** A result never lowers the stars that are already there */
	won(game: GameId, level: number, stars: StarCount) {
		this.#refresh();
		const list = (gameById(game).levels ?? []).map((_, i) => this.stars(game, i + 1));
		list[level - 1] = Math.max(list[level - 1], stars) as StarCount;
		this.#save({ stars: { ...this.#saved.stars, [game]: list } });
		changed('scores');
	}

	clear() {
		writeSaved(KEY, undefined);
		this.load();
	}

	get sound() {
		return this.#saved.sound;
	}

	toggleSound() {
		this.#save({ sound: !this.sound });
		this.play('right');
	}

	play(sound: Sound) {
		if (this.sound) play(sound);
	}
}

export const progress = new Progress();
