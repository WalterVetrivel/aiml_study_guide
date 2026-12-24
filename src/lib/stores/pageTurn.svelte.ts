import { afterNavigate, beforeNavigate, onNavigate } from '$app/navigation';
import { stopGlide } from '#lib/components/layout/glide';

/**
 * What the reader sees when a new page opens. The page takes its place at the top
 * at once, as a skeleton: the same boxes, with bars for the text (skeleton.css).
 * After a moment the content fades in. The first page shows straight away.
 * Call it while the layout is being set up.
 */
export function pageTurn() {
	let phase = $state<'still' | 'skeleton' | 'enter'>('still');
	let timer: ReturnType<typeof setTimeout> | undefined;

	/** The time from the design tokens, which is 0 when motion is reduced */
	const wait = () =>
		parseFloat(
			getComputedStyle(document.documentElement).getPropertyValue('--dur-skeleton') || '0'
		);

	beforeNavigate(stopGlide);

	onNavigate((nav) => {
		clearTimeout(timer);
		const samePage = nav.from?.url.pathname === nav.to?.url.pathname;
		phase = samePage || !wait() ? 'still' : 'skeleton';
	});

	afterNavigate(() => {
		if (phase !== 'skeleton') return;
		timer = setTimeout(() => {
			phase = 'enter';
			timer = setTimeout(() => (phase = 'still'), 900);
		}, wait());
	});

	return {
		get phase() {
			return phase;
		}
	};
}
