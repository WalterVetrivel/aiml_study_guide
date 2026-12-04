/**
 * Keeps a floating box inside the viewport by shifting it sideways.
 * Uses the CSSOM (style.setProperty), which a strict CSP allows.
 */
export function clampToViewport(box: HTMLElement, margin = 8) {
	box.style.setProperty('--shift', '0px');
	const rect = box.getBoundingClientRect();
	let shift = 0;
	if (rect.right > window.innerWidth - margin) shift = window.innerWidth - margin - rect.right;
	if (rect.left + shift < margin) shift = margin - rect.left;
	box.style.setProperty('--shift', `${Math.round(shift)}px`);
}
