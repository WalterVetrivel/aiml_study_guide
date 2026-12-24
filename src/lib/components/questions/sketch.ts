/** The parts of a Sketch */

export type Point = [x: number, y: number];

export interface SketchBox {
	id: string;
	/** The centre of the box */
	x: number;
	y: number;
	w?: number;
	h?: number;
	/** Text inside. A line break starts a new line. */
	text: string;
	/** up and down are the triangles of MAX and MIN nodes. none has no outline. */
	shape?: 'box' | 'oval' | 'up' | 'down' | 'none';
	look?: 'plain' | 'first' | 'second' | 'removed';
}

export interface SketchLink {
	/** The id of a box, or a point */
	from: string | Point;
	to: string | Point;
	text?: string;
	/** Where the text goes, from the middle of the link */
	shift?: Point;
	/** A line has no arrow head */
	line?: boolean;
	look?: 'plain' | 'dashed' | 'strong' | 'removed';
}

export interface SketchCurve {
	points: Point[];
	look?: 'first' | 'second' | 'dashed' | 'axis';
}

export interface SketchMark {
	x: number;
	y: number;
	/** Each class has its own shape, so that colour is not needed */
	kind: 'circle' | 'square' | 'new' | 'cross';
	/** Draws a ring around the mark */
	ring?: boolean;
}

export interface SketchText {
	x: number;
	y: number;
	text: string;
	anchor?: 'start' | 'middle' | 'end';
	bold?: boolean;
}

export interface SketchData {
	width: number;
	height: number;
	/** What the diagram shows, for a reader who cannot see it */
	label: string;
	boxes?: SketchBox[];
	links?: SketchLink[];
	curves?: SketchCurve[];
	marks?: SketchMark[];
	texts?: SketchText[];
}
