/** The name of the reader. It is optional, and stays in this browser. */
import { readSaved, writeSaved } from './saved';

const KEY = 'name';
export const NAME_LENGTH = 30;

/** One line without extra spaces, or nothing if it is not a name */
export const toName = (x: unknown): string =>
	typeof x === 'string'
		? [...x.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAME_LENGTH).join('').trim()
		: '';

class Student {
	#name = $state('');
	/** False until the page has hydrated, because the built page cannot know what was saved */
	ready = $state(false);
	/** The dialog to change the name is open */
	editing = $state(false);

	load() {
		this.#name = toName(readSaved(KEY));
		this.ready = true;
	}

	get name() {
		return this.#name;
	}

	/** An empty name removes it */
	rename(name: string) {
		this.#name = toName(name);
		writeSaved(KEY, this.#name || undefined);
	}
}

export const student = new Student();
