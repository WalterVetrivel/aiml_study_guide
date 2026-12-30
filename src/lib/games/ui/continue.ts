/** Where a student goes on playing */
import { progress } from '#lib/stores/games.svelte';
import { gameById, gamePath, games, type GameId } from '../games';

/** The level to go on with: the one that was open last, or the first one that is not won */
export function levelToPlay(id: GameId) {
	const { last } = progress;
	if (last?.game === id && progress.isOpen(id, last.level) && !progress.stars(id, last.level))
		return last.level;
	return progress.total(id) ? progress.next(id) : undefined;
}

/** The address of a game, at the level to go on with */
export const playPath = (id: GameId) => {
	const level = levelToPlay(id);
	return gamePath(id) + (level ? `?level=${level}` : '');
};

/** The game to go on with: the last one, or the next one if every level of it is won */
export function gameToContinue() {
	const { last } = progress;
	if (!last) return undefined;
	const open = progress.next(last.game)
		? last.game
		: games.find((game) => game.levels && progress.next(game.id))?.id;
	return open && { game: gameById(open), level: levelToPlay(open) ?? 1 };
}
