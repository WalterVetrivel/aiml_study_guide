/** Draws from a list in random order, and starts again only when every item has had its turn */
export function bag<T>(items: () => T[]) {
	let left: T[] = [];
	let last: T | undefined;
	return (): T | undefined => {
		if (!left.length) left = items().filter((item, _, all) => all.length === 1 || item !== last);
		last = left.splice(Math.floor(Math.random() * left.length), 1)[0];
		return last;
	};
}
