import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { breadcrumbs, topicById } from './nav';
import { labPath, labs, prevNextLab } from './labs';

describe('labs', () => {
	it('gives every lab a page that names it', () => {
		for (const lab of labs) {
			const file = `src/routes${labPath(lab)}/+page.svx`;
			expect(existsSync(file), file).toBe(true);
			expect(readFileSync(file, 'utf8')).toContain(`lab: ${lab.slug}\n`);
		}
	});

	it('links only to topics that exist', () => {
		for (const id of labs.flatMap((l) => l.topics)) expect(topicById(id), id).toBeDefined();
	});

	it('goes from one lab to the next in order', () => {
		expect(prevNextLab(labs[0].slug).prev).toBeUndefined();
		expect(prevNextLab(labs[0].slug).next?.path).toBe(labPath(labs[1]));
		expect(prevNextLab(labs[labs.length - 1].slug).next).toBeUndefined();
	});

	it('has breadcrumbs through the Labs page', () => {
		expect(breadcrumbs('/labs/dbscan').map((c) => c.href)).toEqual(['/', '/labs', '/labs/dbscan']);
	});
});
