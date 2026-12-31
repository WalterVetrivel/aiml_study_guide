/** The records of the students, kept while the tab is open so that each section is read once */
import { inTime } from '#lib/account/errors';
import type { Place } from '#lib/account/college';
import { toStudent, type Student } from './students';

const nameOf = ({ batch, dept, section }: Place) => `${batch} ${dept} ${section}`;

class Roster {
	#sections = $state.raw<Record<string, Student[]>>({});
	loading = $state(false);
	failed = $state(false);
	/** Counts the requests, so that a slow old one does not end a new one */
	#request = 0;
	/** Changes at sign-out, so that an answer that comes later is not kept */
	#visit = 0;

	/** Nothing until every section is there */
	of(places: Place[]): Student[] | undefined {
		const lists = places.map((place) => this.#sections[nameOf(place)]);
		return lists.every(Boolean) ? lists.flat() : undefined;
	}

	/** Reads the sections that are not here yet, or all of them again */
	async load(places: Place[], again = false) {
		const missing = places.filter((place) => again || !this.#sections[nameOf(place)]);
		const request = ++this.#request;
		const visit = this.#visit;
		this.failed = this.loading = false;
		if (!missing.length) return;
		this.loading = true;
		try {
			const { readSections } = await inTime(import('#lib/account/firebase'));
			const records = await inTime(readSections(missing));
			if (visit !== this.#visit) return;
			const found = records.flatMap(({ id, data }) => toStudent(id, data) ?? []);
			const lists = missing.map((place): [string, Student[]] => [
				nameOf(place),
				found.filter((s) => nameOf(s) === nameOf(place))
			]);
			this.#sections = { ...this.#sections, ...Object.fromEntries(lists) };
		} catch {
			if (request === this.#request) this.failed = true;
		} finally {
			if (request === this.#request) this.loading = false;
		}
	}

	/** Corrects where a student belongs. Fails if it cannot be saved. */
	async move(student: Student, place: Place) {
		const { movePlace } = await inTime(import('#lib/account/firebase'));
		await inTime(movePlace(student.id, place));
		const sections = { ...this.#sections };
		for (const name of Object.keys(sections))
			sections[name] = sections[name].filter((s) => s.id !== student.id);
		const to = nameOf(place);
		if (sections[to]) sections[to] = [...sections[to], { ...student, ...place }];
		this.#sections = sections;
	}

	clear() {
		this.#request++;
		this.#visit++;
		this.#sections = {};
		this.loading = this.failed = false;
	}
}

export const roster = new Roster();
