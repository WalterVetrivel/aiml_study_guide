import type { ScaleLinear } from 'd3-scale';

/** What a chart passes to the marks drawn inside it */
export interface ChartContext {
	x: ScaleLinear<number, number>;
	y: ScaleLinear<number, number>;
	width: number;
	height: number;
}

export interface Point {
	x: number;
	y: number;
	/** Series or class index, which picks colour and shape */
	series?: number;
	selected?: boolean;
	label?: string;
}

export interface SeriesInfo {
	label: string;
	/** 'marker' for points, 'line' for lines */
	kind?: 'marker' | 'line';
}
