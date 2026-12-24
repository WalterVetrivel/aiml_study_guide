/** Tells `show` how much of the page is read, from 0 to 1, now and on every scroll */
export function onRead(show: (read: number) => void): () => void {
	const update = () => {
		const end = document.documentElement.scrollHeight - innerHeight;
		show(end > 0 ? Math.min(1, Math.max(0, scrollY / end)) : 0);
	};
	update();
	addEventListener('scroll', update, { passive: true });
	addEventListener('resize', update, { passive: true });
	return () => {
		removeEventListener('scroll', update);
		removeEventListener('resize', update);
	};
}
