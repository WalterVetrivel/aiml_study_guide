import { redirect } from '@sveltejs/kit';
import { href } from '#lib/paths';

/** The syllabus map is now the revision sheets. Saved links to the old page still work. */
export const load = () => redirect(308, href('/revision'));
