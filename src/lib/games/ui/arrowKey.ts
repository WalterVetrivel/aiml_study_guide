import type { Direction } from '../types';

const ways: Record<string, Direction> = {
	ArrowUp: 'up',
	ArrowLeft: 'left',
	ArrowRight: 'right',
	ArrowDown: 'down'
};

/** The direction of an arrow key, unless the key belongs to a field or a menu */
export function arrowKey(event: KeyboardEvent): Direction | undefined {
	if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
	if (event.target instanceof Element && event.target.closest('input, select, textarea, dialog'))
		return;
	return ways[event.key];
}
