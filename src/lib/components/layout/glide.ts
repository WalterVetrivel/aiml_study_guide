/**
 * Scrolls smoothly for links within a page only. The whole site cannot have smooth
 * scrolling in its CSS, because then every new page scrolls to its top in view.
 */
let timer: ReturnType<typeof setTimeout> | undefined;

const stop = () => {
	clearTimeout(timer);
	delete document.documentElement.dataset.glide;
};

/** Makes the next scroll smooth. With reduced motion, scrolls stay instant. */
export function glide() {
	if (document.documentElement.dataset.motion === 'reduce') return;
	document.documentElement.dataset.glide = '';
	clearTimeout(timer);
	timer = setTimeout(stop, 1200);
	addEventListener('scrollend', stop, { once: true });
}

/** For the window: starts a glide when the reader clicks a link within the page */
export function glideOnClick(event: MouseEvent) {
	const link = event.target instanceof Element ? event.target.closest('a') : null;
	if (link?.hash && link.pathname === location.pathname && link.origin === location.origin) glide();
}

export { stop as stopGlide };
