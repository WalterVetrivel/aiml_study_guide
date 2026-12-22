/** Space between the word and the tooltip, for the pointer */
const GAP = 10;
/** Smallest space between the tooltip and the edge of the screen */
const MARGIN = 8;

/**
 * Places a fixed box above an inline element, or below it when there is no room
 * above. The box stays inside the screen, and its pointer stays on the element.
 * Uses the CSSOM (style.setProperty), which a strict CSP allows.
 *
 * @param top How much of the top of the screen is covered, for example by a sticky bar
 * @returns the side of the element that the box is on
 */
export function placeNear(target: HTMLElement, box: HTMLElement, top = 0): 'above' | 'below' {
	// A term can wrap over two lines. Use its first line from above, its last from below.
	const lines = target.getClientRects();
	if (!lines.length) return 'above';
	const { width, height } = box.getBoundingClientRect();
	const side = lines[0].top - top - GAP - MARGIN >= height ? 'above' : 'below';
	const line = side === 'above' ? lines[0] : lines[lines.length - 1];

	const middle = line.left + line.width / 2;
	const screen = document.documentElement.clientWidth;
	const x = Math.max(MARGIN, Math.min(middle - width / 2, screen - MARGIN - width));
	const y = side === 'above' ? line.top - GAP - height : line.bottom + GAP;
	const pointer = Math.max(12, Math.min(middle - x, width - 12));

	box.style.setProperty('--x', `${Math.round(x)}px`);
	box.style.setProperty('--y', `${Math.round(y)}px`);
	box.style.setProperty('--pointer', `${Math.round(pointer)}px`);
	return side;
}
