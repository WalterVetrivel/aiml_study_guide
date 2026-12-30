/**
 * The rules of Foggy Valley. The place of the hiker is the pair of weights (x, y), and the height
 * is the cost J. Each step is one update of gradient descent: w ← w − α × gradient.
 */
export interface Spot {
	x: number;
	y: number;
}

export interface Valley {
	height: (spot: Spot) => number;
	gradient: (spot: Spot) => Spot;
	/** The camp, at the lowest point of the whole valley */
	camp: Spot;
}

/** What a guide adds to the true gradient. The errors of all the guides add up to 0. */
export type Errors = Spot[];

/** The map ends this far from its middle, on every side */
export const EDGE = 6;
/** The hiker sees the camp from this far away */
export const NEAR = 0.7;

export const length = ({ x, y }: Spot) => Math.hypot(x, y);
export const between = (a: Spot, b: Spot) => length({ x: a.x - b.x, y: a.y - b.y });
export const outside = ({ x, y }: Spot) => Math.abs(x) > EDGE || Math.abs(y) > EDGE;
export const atCamp = (valley: Valley, spot: Spot) => between(spot, valley.camp) <= NEAR;

/** The mean gradient that these guides report */
export function ask(valley: Valley, spot: Spot, errors: Errors, guides: number[]): Spot {
	const { x, y } = valley.gradient(spot);
	const mean = (of: (error: Spot) => number) =>
		guides.length ? guides.reduce((sum, i) => sum + of(errors[i]), 0) / guides.length : 0;
	return { x: x + mean((error) => error.x), y: y + mean((error) => error.y) };
}

/** One update: against the gradient, times the learning rate */
export const step = (spot: Spot, gradient: Spot, rate: number): Spot => ({
	x: spot.x - rate * gradient.x,
	y: spot.y - rate * gradient.y
});

/**
 * The guides for the next step. They take turns in a shuffled order, so that everyone has been
 * asked once after an epoch.
 */
export const turn = (order: number[], asked: number, count: number) =>
	Array.from({ length: count }, (_, i) => order[(asked + i) % order.length]);

/** A bowl with its lowest point at (cx, cy). `a` and `b` say how steep it is in each direction. */
export function bowl(a: number, b: number, cx = 0, cy = 0): Valley {
	return {
		height: ({ x, y }) => a * (x - cx) ** 2 + b * (y - cy) ** 2,
		gradient: ({ x, y }) => ({ x: 2 * a * (x - cx), y: 2 * b * (y - cy) }),
		camp: { x: cx, y: cy }
	};
}

const SIZE = 0.1;
const HALF = 3;
const TILT = 0.7;
const SIDE = 0.8;
/** Two valleys with a ridge between them. The one on the right is deeper. */
export function twoValleys(): Valley {
	const along = (x: number) => SIZE * (x * x - HALF * HALF) ** 2 - TILT * x;
	const slope = (x: number) => 4 * SIZE * x * (x * x - HALF * HALF) - TILT;
	let low = HALF;
	for (let i = 0; i < 60; i++) low -= 0.05 * slope(low);
	return {
		height: ({ x, y }) => along(x) - along(low) + SIDE * y * y,
		gradient: ({ x, y }) => ({ x: slope(x), y: 2 * SIDE * y }),
		camp: { x: low, y: 0 }
	};
}

type Line = [Spot, Spot];

/**
 * The contour lines of the valley: the short lines that cross each small square of the map at
 * one height. Together they make a ring, as on a real map.
 */
export function contour({ height }: Valley, level: number, cells = 48): Line[] {
	const size = (2 * EDGE) / cells;
	const lines: Line[] = [];
	for (let row = 0; row < cells; row++)
		for (let col = 0; col < cells; col++) {
			const x = -EDGE + col * size;
			const y = -EDGE + row * size;
			const corners = [
				{ x, y },
				{ x: x + size, y },
				{ x: x + size, y: y + size },
				{ x, y: y + size }
			].map((spot) => ({ ...spot, up: height(spot) - level }));
			const cuts = corners.flatMap((a, i) => {
				const b = corners[(i + 1) % 4];
				if (a.up > 0 === b.up > 0) return [];
				const t = a.up / (a.up - b.up);
				return [{ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }];
			});
			for (let i = 0; i + 1 < cuts.length; i += 2) lines.push([cuts[i], cuts[i + 1]]);
		}
	return lines;
}
