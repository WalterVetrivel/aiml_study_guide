import { tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';

/**
 * A block that slides to the chosen item in a list. Attach it to the box around
 * the items: `selector` finds the chosen one, and `follow` reads the state that
 * changes it. The box gets data-marker, so its CSS can drop the background that
 * the chosen item has before the page hydrates. `folds` finds the parts of the
 * list that can close: the block shows only when the chosen item is in full view.
 */
export function marker(
	selector: string,
	follow: () => unknown,
	folds?: string
): Attachment<HTMLElement> {
	return (box) => {
		const block = document.createElement('span');
		block.className = 'marker';
		block.setAttribute('aria-hidden', 'true');
		box.prepend(block);
		box.dataset.marker = '';
		let shown = false;

		const place = () => {
			const chosen = box.querySelector<HTMLElement>(selector);
			const to = chosen?.getBoundingClientRect();
			const fold = folds && chosen?.closest(folds)?.getBoundingClientRect();
			if (!to?.height || (fold && to.bottom > fold.bottom + 1)) {
				block.style.opacity = '0';
				shown = false;
				return;
			}
			const from = box.getBoundingClientRect();
			const x = to.left - from.left - box.clientLeft + box.scrollLeft;
			const y = to.top - from.top - box.clientTop + box.scrollTop;
			// It appears in place the first time, and slides after that
			if (!shown) block.style.transition = 'none';
			block.style.opacity = '1';
			block.style.width = `${to.width}px`;
			block.style.height = `${to.height}px`;
			block.style.transform = `translate(${x}px, ${y}px)`;
			if (!shown) {
				void block.offsetWidth;
				block.style.transition = '';
				shown = true;
			}
		};

		$effect(() => {
			follow();
			void tick().then(place);
		});
		const resized = new ResizeObserver(place);
		resized.observe(box);
		// One part can open while another closes, and then the box keeps its height
		if (folds) for (const fold of box.querySelectorAll(folds)) resized.observe(fold);

		return () => {
			resized.disconnect();
			block.remove();
			delete box.dataset.marker;
		};
	};
}
