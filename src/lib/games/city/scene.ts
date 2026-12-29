/**
 * The 3D town of City Courier. Everything is made of plain blocks, cones and
 * discs, drawn in a few calls so that a phone can keep up. It draws only when
 * something changes. Load this file with import(), because Three.js is large.
 */
import {
	BoxGeometry,
	Color,
	ConeGeometry,
	CylinderGeometry,
	DirectionalLight,
	Group,
	HemisphereLight,
	InstancedMesh,
	MathUtils,
	MeshLambertMaterial,
	Object3D,
	PerspectiveCamera,
	Scene,
	Vector3,
	WebGLRenderer,
	type BufferGeometry
} from 'three';
import { place, type Block, type Road, type Town } from './town';

/** Colours by token name, such as colour('--art-road') */
export type Palette = (token: string) => string;
export type Mark = 'waiting' | 'searched' | 'route' | 'goal';

const GAP = 7;
const ROAD = 2;
const HALF = (GAP - ROAD) / 2;

interface Piece {
	at: [number, number, number];
	size: [number, number, number];
	token: string;
}

const holder = new Object3D();

/** Many pieces of one shape in one draw call */
function pieces(shape: BufferGeometry, list: Piece[], colour: Palette) {
	const mesh = new InstancedMesh(shape, new MeshLambertMaterial(), list.length);
	list.forEach(({ at, size, token }, i) => {
		holder.position.set(...at);
		holder.scale.set(...size);
		holder.updateMatrix();
		mesh.setMatrixAt(i, holder.matrix);
		mesh.setColorAt(i, new Color(colour(token)));
	});
	return mesh;
}

/** The same "random" number each time, so that a town always looks the same */
const noise = (a: number, b: number) => {
	const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return n - Math.floor(n);
};

const walls: Record<'homes' | 'offices' | 'shops', string[]> = {
	homes: ['--art-white', '--hill-1', '--first-tint', '--art-samosa'],
	offices: ['--hill-2', '--folder-second-front', '--hill-1', '--art-metal'],
	shops: ['--art-lamp', '--folder-first-front', '--second-tint', '--art-white']
};

export function makeScene(canvas: HTMLCanvasElement, town: Town, first: Palette) {
	const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	const scene = new Scene();
	const camera = new PerspectiveCamera(32, 1, 1, 200);
	const sun = new DirectionalLight(0xffffff, 1.9);
	sun.position.set(-14, 26, 16);
	const sky = new HemisphereLight(0xffffff, 0x8899aa, 1.7);
	scene.add(sun, sky);

	const at = (name: string) => {
		const [c, r] = place(town, name);
		return new Vector3((c - (town.cols - 1) / 2) * GAP, 0, (r - (town.rows - 1) / 2) * GAP);
	};

	const box = new BoxGeometry();
	const cone = new ConeGeometry(0.5, 1, 7);
	const roof = new ConeGeometry(0.71, 1, 4).rotateY(Math.PI / 4);
	const tube = new CylinderGeometry(0.5, 0.5, 1, 18);
	const wheel = new CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2);

	let colour = first;
	const still = new Group();
	const marks = new Group();
	const van = new Group();
	let marked: Partial<Record<string, Mark>> = {};
	let here = town.start;
	let target = town.goal;
	let frame = 0;
	const focus = at(here);

	function build() {
		const boxes: Piece[] = [];
		const cones: Piece[] = [];
		const roofs: Piece[] = [];
		const tubes: Piece[] = [];
		const width = town.cols * GAP;
		const depth = town.rows * GAP;
		const lit = getComputedStyle(document.documentElement).colorScheme === 'dark';
		boxes.push({ at: [0, -0.3, 0], size: [width + 60, 0.5, depth + 60], token: '--art-ground' });

		const tree = (x: number, z: number, h = 1.5) => {
			tubes.push({ at: [x, h * 0.2, z], size: [0.22, h * 0.45, 0.22], token: '--art-wood-dark' });
			cones.push({ at: [x, h * 0.75, z], size: [h * 0.75, h, h * 0.75], token: '--art-leaf-dark' });
			cones.push({ at: [x, h * 1.1, z], size: [h * 0.55, h * 0.8, h * 0.55], token: '--art-leaf' });
		};

		const building = (
			x: number,
			z: number,
			w: number,
			h: number,
			kind: keyof typeof walls,
			n: number
		) => {
			const token = walls[kind][Math.floor(n * 4)];
			boxes.push({ at: [x, h / 2, z], size: [w, h, w], token });
			if (kind === 'homes')
				roofs.push({
					at: [x, h + 0.45, z],
					size: [w * 1.12, 0.9, w * 1.12],
					token: '--folder-first-back'
				});
			else
				boxes.push({
					at: [x, h + 0.06, z],
					size: [w * 0.86, 0.12, w * 0.86],
					token: '--art-metal-dark'
				});
			const pane = (up: number, across: number, k: number) => {
				const on = lit && noise(x + k, z + up) > 0.35;
				const glass = on ? '--art-lamp' : lit ? '--art-visor' : '--art-water';
				boxes.push({ at: [x + across, up, z + w / 2], size: [w * 0.2, 0.42, 0.06], token: glass });
				boxes.push({ at: [x - w / 2, up, z + across], size: [0.06, 0.42, w * 0.2], token: glass });
			};
			for (let up = 0.85; up < h - 0.25; up += 0.85)
				[-0.27, 0.27].forEach((s, k) => pane(up, s * w, k));
			if (kind === 'shops')
				boxes.push({
					at: [x, 0.95, z + w / 2 + 0.22],
					size: [w, 0.1, 0.5],
					token: '--first-strong'
				});
		};

		const block = (kind: Block, x: number, z: number) => {
			const base = kind === 'park' ? '--art-leaf' : kind === 'lake' ? '--art-water' : '--art-metal';
			boxes.push({
				at: [x, 0.02, z],
				size: [HALF * 2, kind === 'lake' ? 0.06 : 0.18, HALF * 2],
				token: base
			});
			if (kind === 'lake') {
				boxes.push({ at: [x - 0.6, 0.06, z - 0.5], size: [1.6, 0.02, 0.1], token: '--art-white' });
				boxes.push({ at: [x + 0.8, 0.06, z + 0.8], size: [1.1, 0.02, 0.1], token: '--art-white' });
				return;
			}
			if (kind === 'park') {
				for (const [dx, dz] of [
					[-1.6, -1.4],
					[1.5, -1.6],
					[-1.3, 1.4],
					[1.7, 0.9],
					[0, -0.2]
				])
					tree(x + dx, z + dz, 1.3 + noise(x + dx, z + dz));
				return;
			}
			for (const [dx, dz] of [
				[-1.2, -1.2],
				[1.2, -1.2],
				[-1.2, 1.2],
				[1.2, 1.2]
			]) {
				const n = noise(x + dx, z + dz);
				// Low in front, so that the roads behind stay in view
				const tall = kind === 'offices' && dz < 0 ? 2.6 + n * 1.8 : 1.2 + n * 0.8;
				if (n > 0.86) tree(x + dx, z + dz);
				else building(x + dx, z + dz, 1.9, tall, kind, noise(z + dz, x + dx));
			}
		};

		town.blocks.forEach((row, r) =>
			row.forEach((kind, c) =>
				block(kind, (c + 0.5 - (town.cols - 1) / 2) * GAP, (r + 0.5 - (town.rows - 1) / 2) * GAP)
			)
		);
		// Around the town: buildings behind, trees at the sides and in front
		const edgeX = ((town.cols - 1) / 2) * GAP + 4;
		const edgeZ = ((town.rows - 1) / 2) * GAP + 4;
		for (let x = -edgeX; x <= edgeX; x += 2.6)
			building(x, -edgeZ, 2.1, 1.8 + noise(x, 1) * 3, 'offices', noise(x, 2));
		for (let z = -edgeZ + 3; z <= edgeZ; z += 2.7)
			[-1, 1].forEach((s) => tree(s * edgeX, z, 1.4 + noise(z, s)));
		for (let x = -edgeX + 1; x <= edgeX; x += 3.1) tree(x, edgeZ - 0.5, 1 + noise(x, 5) * 0.5);

		for (const name of town.junctions) {
			const p = at(name);
			boxes.push({ at: [p.x, 0, p.z], size: [ROAD, 0.1, ROAD], token: '--art-road' });
		}
		for (const road of town.roads) street(road, boxes);

		still.clear();
		still.add(
			pieces(box, boxes, colour),
			pieces(cone, cones, colour),
			pieces(roof, roofs, colour),
			pieces(tube, tubes, colour)
		);
		scene.background = new Color(colour('--sky'));
		sun.intensity = lit ? 1.1 : 1.9;
		sky.intensity = lit ? 1.5 : 1.7;
	}

	function street({ from, to, cost }: Road, boxes: Piece[]) {
		const a = at(from);
		const b = at(to);
		const flat = a.z === b.z;
		const [x, z] = [(a.x + b.x) / 2, (a.z + b.z) / 2];
		const long = GAP - ROAD;
		boxes.push({
			at: [x, 0, z],
			size: flat ? [long, 0.1, ROAD] : [ROAD, 0.1, long],
			token: '--art-road'
		});
		for (const s of [-1.7, 0, 1.7])
			boxes.push({
				at: flat ? [x + s, 0.06, z] : [x, 0.06, z + s],
				size: flat ? [0.8, 0.02, 0.09] : [0.09, 0.02, 0.8],
				token: '--art-road-line'
			});
		if (cost === 1) return;
		// A jam: more cars for a slower road
		const cars = ['--art-alarm', '--art-lamp', '--art-white', '--art-water'];
		for (let i = 0; i < Math.min(cost - 1, 6); i++) {
			const along = -1.8 + Math.floor(i / 2) * 1.8;
			const side = i % 2 ? 0.5 : -0.5;
			const [cx, cz] = flat ? [x + along, z + side] : [x + side, z + along];
			const size = (l: number, h: number, w: number): [number, number, number] =>
				flat ? [l, h, w] : [w, h, l];
			boxes.push({ at: [cx, 0.3, cz], size: size(1.2, 0.34, 0.62), token: cars[i % 4] });
			boxes.push({ at: [cx, 0.56, cz], size: size(0.62, 0.26, 0.54), token: '--art-visor' });
		}
	}

	function buildVan() {
		const body: Piece[] = [
			{ at: [-0.3, 0.72, 0], size: [1.3, 0.95, 0.9], token: '--art-white' },
			{ at: [-0.3, 0.42, 0], size: [1.32, 0.2, 0.92], token: '--first-strong' },
			{ at: [0.62, 0.5, 0], size: [0.6, 0.5, 0.88], token: '--first-strong' },
			{ at: [0.52, 0.86, 0], size: [0.4, 0.3, 0.8], token: '--art-water' },
			{ at: [0.93, 0.42, 0.28], size: [0.05, 0.14, 0.16], token: '--art-lamp' },
			{ at: [0.93, 0.42, -0.28], size: [0.05, 0.14, 0.16], token: '--art-lamp' },
			{ at: [-0.3, 1.36, 0], size: [0.5, 0.36, 0.5], token: '--art-wood' },
			{ at: [-0.3, 1.37, 0], size: [0.12, 0.38, 0.52], token: '--art-lamp' }
		];
		const wheels: Piece[] = [-0.62, 0.52].flatMap((x) =>
			[-0.42, 0.42].map((z): Piece => ({
				at: [x, 0.24, z],
				size: [0.42, 0.42, 0.16],
				token: '--art-visor'
			}))
		);
		van.clear();
		van.add(pieces(box, body, colour), pieces(wheel, wheels, colour));
	}

	function buildMarks() {
		const discs: Piece[] = [];
		const pins: Piece[] = [];
		const tokens: Record<Mark, string> = {
			waiting: '--second-tint',
			searched: '--first-tint',
			route: '--first-strong',
			goal: '--first-strong'
		};
		for (const [name, mark] of Object.entries(marked) as [string, Mark][]) {
			const { x, z } = at(name);
			discs.push({ at: [x, 0.09, z], size: [1.7, 0.05, 1.7], token: tokens[mark] });
			// A ring for a searched junction, so that colour is not the only sign
			if (mark !== 'waiting')
				discs.push({
					at: [x, 0.12, z],
					size: [1.1, 0.04, 1.1],
					token: mark === 'searched' ? '--art-road' : '--art-lamp'
				});
		}
		const goal = at(target);
		pins.push({ at: [goal.x, 1.5, goal.z], size: [1.3, -1.5, 1.3], token: '--art-alarm' });
		discs.push({ at: [goal.x, 2.35, goal.z], size: [1.3, 0.35, 1.3], token: '--art-alarm' });
		discs.push({ at: [goal.x, 2.56, goal.z], size: [0.6, 0.1, 0.6], token: '--art-white' });
		marks.clear();
		marks.add(pieces(tube, discs, colour), pieces(cone, pins, colour));
	}

	function draw() {
		// A little to the middle of the town, so that the view does not fill with grass at the edges
		const x = focus.x * 0.8;
		const z = focus.z * 0.85;
		camera.position.set(x - 3, 20, z + 18);
		camera.lookAt(x, 0, z - 0.5);
		renderer.render(scene, camera);
	}

	function repaint(next: Palette) {
		colour = next;
		for (const group of [still, marks, van])
			for (const child of group.children) (child as InstancedMesh).dispose();
		build();
		buildVan();
		buildMarks();
		draw();
	}

	scene.add(still, marks, van);
	van.position.copy(focus);
	repaint(first);

	return {
		repaint,
		resize(width: number, height: number) {
			if (!width || !height) return;
			renderer.setSize(width, height, false);
			camera.aspect = width / height;
			// A tall phone screen still shows the next junctions at both sides
			camera.fov = width < height ? 40 : 32;
			camera.updateProjectionMatrix();
			draw();
		},
		mark(next: Partial<Record<string, Mark>>, goal = town.goal) {
			marked = next;
			target = goal;
			for (const child of marks.children) (child as InstancedMesh).dispose();
			buildMarks();
			draw();
		},
		/** Drives to a junction. With no time, the van is there at once. */
		drive(to: string, ms: number) {
			cancelAnimationFrame(frame);
			const from = van.position.clone();
			const end = at(to);
			const way = end.clone().sub(from);
			here = to;
			if (way.lengthSq() > 0.01) {
				const turn = Math.atan2(-way.z, way.x);
				van.rotation.y = turn;
			}
			const started = performance.now();
			const step = (now: number) => {
				const t = ms ? Math.min(1, (now - started) / ms) : 1;
				van.position.lerpVectors(from, end, MathUtils.smoothstep(t, 0, 1));
				focus.copy(van.position);
				draw();
				if (t < 1) frame = requestAnimationFrame(step);
			};
			step(started);
		},
		/** Draw calls and triangles of the last picture */
		info: () => ({
			calls: renderer.info.render.calls,
			triangles: renderer.info.render.triangles,
			here
		}),
		dispose() {
			cancelAnimationFrame(frame);
			for (const group of [still, marks, van])
				for (const child of group.children) {
					const mesh = child as InstancedMesh<BufferGeometry, MeshLambertMaterial>;
					mesh.material.dispose();
					mesh.dispose();
				}
			for (const shape of [box, cone, roof, tube, wheel]) shape.dispose();
			renderer.dispose();
		}
	};
}
