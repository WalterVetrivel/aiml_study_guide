import { afterNavigate, goto } from '$app/navigation';
import { href } from '#lib/paths';

const pathnameOf = (url: string | null) => URL.parse(url ?? '')?.pathname ?? '';

/**
 * The page before this one in the history of the tab, for the Back button. Links
 * within a page add to the history too, so the button passes over them. Call it
 * while a component is being set up.
 */
export function previousPage() {
	const base = href('/').replace(/\/$/, '');
	let path = $state<string>();
	let key: string | undefined;

	const pathOf = (url: string | null) => {
		const at = pathnameOf(url);
		if (!at) return;
		return at === base || at.startsWith(`${base}/`) ? at.slice(base.length) || '/' : undefined;
	};

	afterNavigate((nav) => {
		const history = 'navigation' in window ? window.navigation : undefined;
		const here = location.pathname;
		if (history?.currentEntry) {
			const before = history
				.entries()
				.slice(0, history.currentEntry.index)
				.findLast((entry) => entry.url && pathnameOf(entry.url) !== here);
			key = before?.key;
			path = pathOf(before?.url ?? null);
		} else {
			// An older browser: only the page that the reader has just come from by a link
			path = nav.type === 'link' && nav.from ? pathOf(nav.from.url.href) : undefined;
		}
	});

	return {
		get path() {
			return path;
		},
		/** Goes back to where the reader was on that page, or opens `parent` without one */
		back(parent: string) {
			if (!path) void goto(parent);
			else if (key) window.navigation.traverseTo(key);
			else history.back();
		}
	};
}
