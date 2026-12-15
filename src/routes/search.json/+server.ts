import { json } from '@sveltejs/kit';
import { buildIndex } from '#lib/search/build';

export const prerender = true;

const sources = import.meta.glob<string>('/src/routes/**/+page.svx', {
	query: '?raw',
	import: 'default',
	eager: true
});

export function GET() {
	return json(buildIndex(sources));
}
