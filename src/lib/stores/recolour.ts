import { tick } from 'svelte';
import { settings } from './settings.svelte';

/** The longest wait for the browser to start the movement, in milliseconds */
const LATEST = 1000;

/**
 * Changes the colours of the page. The new ones open out in a circle from the
 * control that was used. Without motion, or in a browser without view
 * transitions, they change at once. If the browser is slow to start the movement,
 * they change without it.
 */
export function recolour(change: () => void, from: Element) {
	if (settings.reduceMotion || !document.startViewTransition) return change();

	const root = document.documentElement;
	const box = from.getBoundingClientRect();
	const x = box.left + box.width / 2;
	const y = box.top + box.height / 2;
	const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

	let changed = false;
	const changeOnce = () => {
		clearTimeout(late);
		if (!changed) change();
		changed = true;
	};

	root.dataset.recolour = '';
	const transition = document.startViewTransition(async () => {
		changeOnce();
		await tick();
	});
	const late = setTimeout(() => {
		changeOnce();
		transition.skipTransition();
	}, LATEST);
	transition.ready
		.then(() =>
			root.animate(
				{ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
				{
					duration: 520,
					easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
					pseudoElement: '::view-transition-new(root)'
				}
			)
		)
		// The browser skips the movement when the tab is hidden, and the colours still change
		.catch(() => {});
	void transition.finished.finally(() => delete root.dataset.recolour);
}
