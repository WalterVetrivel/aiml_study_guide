import { settings } from '#lib/stores/settings.svelte';

/**
 * Slides from one question of a quiz to the next. A copy of the old question
 * leaves on one side while the new one comes in from the other, and the card
 * changes height with them. Nothing moves when motion is reduced.
 */
export function slidePanes(stage: () => HTMLElement | undefined) {
	const timing = { duration: 380, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' };
	const height = () => stage()?.offsetHeight ?? 0;

	function resize(before: number) {
		const box = stage();
		if (!box || settings.reduceMotion || box.offsetHeight === before) return;
		box.animate({ height: [`${before}px`, `${box.offsetHeight}px`] }, timing);
	}

	return {
		height,
		resize,

		/** Call before the question changes. Keeps a picture of it, which nobody can use. */
		leave() {
			const box = stage();
			const pane = box?.querySelector<HTMLElement>(':scope > :not(.leaving)');
			if (!box || !pane || settings.reduceMotion) return;
			const copy = pane.cloneNode(true) as HTMLElement;
			// The real question keeps its names, or the browser would clear its answer
			for (const el of copy.querySelectorAll('[name], [id], [tabindex]')) {
				el.removeAttribute('name');
				el.removeAttribute('id');
				el.removeAttribute('tabindex');
			}
			copy.classList.add('leaving');
			copy.inert = true;
			copy.setAttribute('aria-hidden', 'true');
			copy.querySelector('[role=status]')?.removeAttribute('role');
			return { copy, before: box.offsetHeight };
		},

		/** Call when the new question is on the page. `direction` is 1 to go on, and -1 to go back. */
		enter(leaving: { copy: HTMLElement; before: number } | undefined, direction: number) {
			const box = stage();
			const pane = box?.querySelector<HTMLElement>(':scope > :not(.leaving)');
			if (!box || !pane || !leaving) return;
			const { copy, before } = leaving;
			for (const old of box.querySelectorAll('.leaving')) old.remove();
			box.append(copy);
			const out = copy.animate(
				{ opacity: [1, 0], transform: ['none', `translateX(${-60 * direction}px) scale(0.98)`] },
				{ ...timing, fill: 'forwards' }
			);
			out.finished.then(
				() => copy.remove(),
				() => copy.remove()
			);
			pane.animate(
				{ opacity: [0, 1], transform: [`translateX(${90 * direction}px)`, 'none'] },
				timing
			);
			resize(before);
		}
	};
}
