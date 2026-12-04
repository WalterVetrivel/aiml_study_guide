/**
 * Minimal path builder for d3-contour MultiPolygons in grid coordinates,
 * so we do not need the whole d3-geo package.
 */
import type { ContourMultiPolygon } from 'd3-contour';

export interface Projection {
	sx: number;
	sy: number;
}

export function geoIdentity() {
	return {
		scale(sx: number, sy: number): Projection {
			return { sx, sy };
		}
	};
}

export function geoPath(p: Projection) {
	return (mp: ContourMultiPolygon): string => {
		let d = '';
		for (const polygon of mp.coordinates) {
			for (const ring of polygon) {
				ring.forEach(([x, y], i) => {
					d += `${i === 0 ? 'M' : 'L'}${(x * p.sx).toFixed(1)},${(y * p.sy).toFixed(1)}`;
				});
				d += 'Z';
			}
		}
		return d;
	};
}
