/** The batches, departments and sections that a student chooses from */
export const DOMAIN = '@kiot.ac.in';

export type Dept = 'CSE' | 'IT' | 'CSBS';
export const sectionsOf: Record<Dept, string[]> = {
	CSE: ['A', 'B', 'C', 'D'],
	IT: ['A', 'B'],
	CSBS: ['A', 'B']
};
export const depts = Object.keys(sectionsOf) as Dept[];

/** Where a student belongs. The batch is the year of joining, so it never goes out of date. */
export interface Place {
	batch: number;
	dept: Dept;
	section: string;
}

/** The four batches at the college on a day, newest first. A new one starts in July. */
export function batchesOn(day: Date): number[] {
	const newest = day.getFullYear() - (day.getMonth() < 6 ? 1 : 0);
	return [0, 1, 2, 3].map((n) => newest - n);
}

/** For example "2025-29" */
export const batchName = (batch: number) => `${batch}-${String(batch + 4).slice(2)}`;

/** Checks what was saved. The rules of the database are stricter about the section. */
export function toPlace(x: unknown): Place | undefined {
	const { batch, dept, section } = (x ?? {}) as { [K in keyof Place]?: unknown };
	if (!Number.isInteger(batch) || !depts.includes(dept as Dept)) return;
	if (typeof section !== 'string' || !/^[A-Z]$/.test(section)) return;
	return { batch: batch as number, dept: dept as Dept, section };
}

/** What a teacher teaches, as it is in the list of teachers. Values that do not fit are left out. */
export function toTeaches(x: unknown): { dept: Dept; sections: string[] } | undefined {
	const { dept, sections } = (x ?? {}) as { dept?: unknown; sections?: unknown };
	if (!depts.includes(dept as Dept) || !Array.isArray(sections)) return;
	const known = sectionsOf[dept as Dept].filter((s) => sections.includes(s));
	return known.length ? { dept: dept as Dept, sections: known } : undefined;
}
