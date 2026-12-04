import {
	symbol,
	symbolCircle,
	symbolSquare,
	symbolTriangle,
	symbolDiamond,
	symbolCross
} from 'd3-shape';

/** Marker shapes in series order, so every series differs by shape as well as colour */
export const SHAPES = [symbolCircle, symbolSquare, symbolTriangle, symbolDiamond, symbolCross];
export const SHAPE_NAMES = ['circle', 'square', 'triangle', 'diamond', 'cross'];

export function markerPath(seriesIndex: number, size = 80): string {
	return symbol(SHAPES[seriesIndex % SHAPES.length], size)() ?? '';
}

export function seriesClass(seriesIndex: number): string {
	return `series-${(seriesIndex % 5) + 1}`;
}

/** Nice evenly spaced ticks */
export function ticks(scale: { ticks: (n: number) => number[] }, count = 5): number[] {
	return scale.ticks(count);
}
