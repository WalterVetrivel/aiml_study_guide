/**
 * The 3D land of Foggy Valley. The fog is a part of the colours: the ground takes the colour of
 * the fog where the hiker has not been. It draws only when something changes. Load this file with
 * import(), because Three.js is large.
 */
import {
	BoxGeometry,
	BufferAttribute,
	Color,
	ConeGeometry,
	CylinderGeometry,
	DirectionalLight,
	Group,
	HemisphereLight,
	IcosahedronGeometry,
	InstancedMesh,
	MathUtils,
	Mesh,
	MeshLambertMaterial,
	Object3D,
	PerspectiveCamera,
	PlaneGeometry,
	Scene,
	Vector3,
	WebGLRenderer,
	type BufferGeometry,
	type Material
} from 'three';
import { EDGE, type Spot, type Valley } from './rules';

/** Colours by token name, such as colour('--art-leaf') */
export type Palette = (token: string) => string;

interface Piece {
	at: [number, number, number];
	size: [number, number, number];
	token: string;
}

const CELLS = 56;
/** How high the highest corner of the land is in the picture */
const TOP = 6;
/** The land goes on a little after the edge of the map, into the fog */
const LAND = EDGE + 1.5;
const PRINTS = 40;

const holder = new Object3D();
/** The same "random" number each time, so that a valley always looks the same */
const noise = (a: number, b: number) => {
	const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return n - Math.floor(n);
};

export function makeScene(canvas: HTMLCanvasElement, valley: Valley, first: Palette) {
	const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	const scene = new Scene();
	const camera = new PerspectiveCamera(36, 1, 0.1, 100);
	const sun = new DirectionalLight(0xffffff, 2);
	sun.position.set(-10, 14, 5);
	const sky = new HemisphereLight(0xffffff, 0x889977, 1.6);
	scene.add(sun, sky);

	// High hills are drawn less high, so that the bottom of the valley keeps its shape
	const flat = (up: number) => Math.sqrt(1 + Math.max(0, up)) - 1;
	const most = Math.max(
		...[-EDGE, EDGE].flatMap((x) => [-EDGE, EDGE].map((y) => flat(valley.height({ x, y }))))
	);
	const ground = (x: number, y: number) => (flat(valley.height({ x, y })) / most) * TOP;
	const at = ({ x, y }: Spot) => new Vector3(x, ground(x, y), -y);

	/** What the shaders need: where the hiker is, how far they see, and the colour of the fog */
	const mist = {
		eye: { value: new Vector3() },
		sight: { value: 1.6 },
		mist: { value: new Color() }
	};

	/** Hides a material in the fog */
	function foggy<T extends Material>(material: T): T {
		material.onBeforeCompile = (shader) => {
			Object.assign(shader.uniforms, mist);
			shader.vertexShader = shader.vertexShader
				.replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
				.replace(
					'#include <begin_vertex>',
					`#include <begin_vertex>
					vec4 place = vec4(transformed, 1.0);
					#ifdef USE_INSTANCING
						place = instanceMatrix * place;
					#endif
					vPlace = (modelMatrix * place).xyz;`
				);
			shader.fragmentShader = shader.fragmentShader
				.replace(
					'#include <common>',
					'#include <common>\nvarying vec3 vPlace;\nuniform vec3 eye;\nuniform float sight;\nuniform vec3 mist;'
				)
				.replace(
					'#include <dithering_fragment>',
					`#include <dithering_fragment>
					float hidden = smoothstep(sight * 0.55, sight * 1.35, distance(vPlace.xz, eye.xz));
					// A tree in the fog must not hide the ground behind it
					if (hidden > 0.96) discard;
					gl_FragColor.rgb = mix(gl_FragColor.rgb, sRGBTransferOETF(vec4(mist, 1.0)).rgb, hidden);`
				);
		};
		return material;
	}

	const box = new BoxGeometry();
	const cone = new ConeGeometry(0.5, 1, 7);
	const tent = new ConeGeometry(0.71, 1, 4).rotateY(Math.PI / 4);
	const tube = new CylinderGeometry(0.5, 0.5, 1, 12);
	const ball = new IcosahedronGeometry(0.5, 1);
	const shapes = [box, cone, tent, tube, ball];

	const plane = new PlaneGeometry(2 * LAND, 2 * LAND, CELLS, CELLS).rotateX(-Math.PI / 2);
	const spots = plane.getAttribute('position');
	for (let i = 0; i < spots.count; i++) spots.setY(i, ground(spots.getX(i), -spots.getZ(i)));
	const land = plane.toNonIndexed();
	land.computeVertexNormals();
	land.setAttribute(
		'color',
		new BufferAttribute(new Float32Array(land.getAttribute('position').count * 3), 3)
	);
	plane.dispose();
	const hill = new Mesh(land, foggy(new MeshLambertMaterial({ vertexColors: true })));

	const things = new Group();
	const hiker = new Group();
	let prints: InstancedMesh | undefined;
	const steps: Spot[] = [];
	scene.add(hill, things, hiker);

	let colour = first;
	let frame = 0;
	const focus = new Vector3();
	/** 0 in the fog, and 1 when the whole valley is clear */
	let clear = 0;
	let wide = 1;

	function pieces(shape: BufferGeometry, list: Piece[], fog = true) {
		const material = new MeshLambertMaterial({ flatShading: true });
		const mesh = new InstancedMesh(shape, fog ? foggy(material) : material, list.length);
		list.forEach(({ at: place, size, token }, i) => {
			holder.position.set(...place);
			holder.rotation.set(0, 0, 0);
			holder.scale.set(...size);
			holder.updateMatrix();
			mesh.setMatrixAt(i, holder.matrix);
			mesh.setColorAt(i, new Color(colour(token)));
		});
		mesh.frustumCulled = false;
		return mesh;
	}

	/** Bands of colour by height, as on a map */
	function paint() {
		const place = land.getAttribute('position');
		const paints = land.getAttribute('color');
		const bands = [
			'--art-leaf',
			'--art-ground',
			'--art-dust-light',
			'--art-dust',
			'--art-white'
		].map((token) => new Color(colour(token)));
		for (let i = 0; i < place.count; i += 3) {
			const up = (place.getY(i) + place.getY(i + 1) + place.getY(i + 2)) / 3 / TOP;
			const shade = 0.93 + 0.14 * noise(place.getX(i), place.getZ(i + 1));
			const band = bands[Math.min(4, Math.floor(up * 5.4))];
			for (let k = i; k < i + 3; k++)
				paints.setXYZ(k, band.r * shade, band.g * shade, band.b * shade);
		}
		paints.needsUpdate = true;
	}

	function buildThings() {
		const boxes: Piece[] = [];
		const cones: Piece[] = [];
		const tents: Piece[] = [];
		const tubes: Piece[] = [];
		const balls: Piece[] = [];
		for (let i = 0; i < 90; i++) {
			const x = (noise(i, 1) * 2 - 1) * (LAND - 0.3);
			const y = (noise(i, 2) * 2 - 1) * (LAND - 0.3);
			if (Math.hypot(x - valley.camp.x, y - valley.camp.y) < 1.3) continue;
			const up = ground(x, y);
			if (noise(i, 3) > 0.72) {
				const s = 0.16 + noise(i, 4) * 0.2;
				balls.push({ at: [x, up + s * 0.2, -y], size: [s * 1.4, s, s], token: '--art-metal' });
				continue;
			}
			const h = 0.45 + noise(i, 4) * 0.35;
			tubes.push({
				at: [x, up + h * 0.15, -y],
				size: [0.07, h * 0.4, 0.07],
				token: '--art-wood-dark'
			});
			cones.push({
				at: [x, up + h * 0.6, -y],
				size: [h * 0.6, h * 0.8, h * 0.6],
				token: '--art-leaf-dark'
			});
			cones.push({
				at: [x, up + h * 0.95, -y],
				size: [h * 0.42, h * 0.6, h * 0.42],
				token: '--art-leaf'
			});
		}
		// The camp: two tents, a fire and a flag
		const { x, z } = at(valley.camp);
		tents.push({ at: [x + 0.45, 0.34, z - 0.35], size: [0.95, 0.7, 0.8], token: '--first-strong' });
		tents.push({
			at: [x - 0.5, 0.28, z - 0.3],
			size: [0.75, 0.55, 0.65],
			token: '--second-strong'
		});
		boxes.push({ at: [x + 0.45, 0.16, z + 0.02], size: [0.22, 0.32, 0.04], token: '--art-lamp' });
		tubes.push({
			at: [x - 0.05, 0.75, z - 0.55],
			size: [0.05, 1.5, 0.05],
			token: '--art-wood-dark'
		});
		boxes.push({ at: [x + 0.2, 1.32, z - 0.55], size: [0.46, 0.3, 0.03], token: '--art-alarm' });
		tubes.push({ at: [x, 0.05, z + 0.4], size: [0.36, 0.1, 0.36], token: '--art-wood-dark' });
		cones.push({ at: [x, 0.24, z + 0.4], size: [0.22, 0.34, 0.22], token: '--art-lamp' });
		empty(things);
		things.add(
			pieces(box, boxes),
			pieces(cone, cones),
			pieces(tent, tents),
			pieces(tube, tubes),
			pieces(ball, balls)
		);
	}

	function buildHiker() {
		empty(hiker);
		hiker.add(
			pieces(
				box,
				[
					{ at: [-0.07, 0.13, 0], size: [0.09, 0.26, 0.1], token: '--second-strong' },
					{ at: [0.07, 0.13, 0], size: [0.09, 0.26, 0.1], token: '--second-strong' },
					{ at: [0, 0.42, 0], size: [0.28, 0.34, 0.18], token: '--first-strong' },
					{ at: [0, 0.45, -0.16], size: [0.24, 0.32, 0.16], token: '--art-wood' },
					{ at: [0, 0.64, -0.16], size: [0.3, 0.09, 0.09], token: '--art-lamp' }
				],
				false
			),
			pieces(ball, [{ at: [0, 0.72, 0], size: [0.24, 0.26, 0.24], token: '--art-skin' }], false),
			pieces(
				tube,
				[
					{ at: [0, 0.8, 0], size: [0.38, 0.03, 0.38], token: '--art-wood-dark' },
					{ at: [0, 0.87, 0], size: [0.22, 0.13, 0.22], token: '--art-wood-dark' },
					{ at: [0.24, 0.36, 0.06], size: [0.035, 0.76, 0.035], token: '--art-wood-dark' }
				],
				false
			)
		);
		hiker.scale.setScalar(1.15);
	}

	/** A small flag stone at each place where the hiker stood */
	function buildPrints() {
		if (prints) {
			scene.remove(prints);
			(prints.material as Material).dispose();
			prints.dispose();
		}
		prints = pieces(
			tube,
			steps.slice(-PRINTS).map((spot) => {
				const { x, y, z } = at(spot);
				return { at: [x, y + 0.03, z], size: [0.24, 0.07, 0.24], token: '--first-strong' };
			}),
			false
		);
		scene.add(prints);
	}

	function empty(group: Group) {
		for (const child of group.children) {
			const mesh = child as InstancedMesh<BufferGeometry, Material>;
			mesh.material.dispose();
			mesh.dispose();
		}
		group.clear();
	}

	function draw() {
		mist.eye.value.copy(hiker.position);
		mist.sight.value = 1.7 + clear * 24;
		const { x, y, z } = focus;
		// Near the hiker in the fog, and far enough to see the whole valley when it is clear
		const far = MathUtils.lerp(1, 2.2 * wide, clear);
		const middle = 1 - clear;
		const look = new Vector3(x * middle, y * middle + 0.5 + clear * 1.3, z * middle);
		camera.position.set(look.x, look.y + 4.3 * far, look.z + 5.2 * far);
		camera.lookAt(look);
		renderer.render(scene, camera);
	}

	function repaint(next: Palette) {
		colour = next;
		const dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
		sun.intensity = dark ? 1.2 : 2;
		sky.intensity = dark ? 1 : 1.6;
		mist.mist.value.set(colour('--art-fog'));
		scene.background = new Color(colour('--art-fog'));
		paint();
		buildThings();
		buildHiker();
		buildPrints();
		draw();
	}

	repaint(first);

	return {
		repaint,
		resize(width: number, height: number) {
			if (!width || !height) return;
			renderer.setSize(width, height, false);
			camera.aspect = width / height;
			wide = Math.max(1, 1.5 / camera.aspect);
			camera.updateProjectionMatrix();
			draw();
		},
		/**
		 * Walks along these places to the last one, and opens the fog if `open` is true. With no
		 * time, everything is there at once.
		 */
		walk(path: Spot[], open: boolean, ms: number) {
			cancelAnimationFrame(frame);
			const last = path[path.length - 1];
			const moving = steps.length > 0 && path.length === steps.length + 1;
			const from = moving ? steps[steps.length - 1] : last;
			steps.splice(0, steps.length, ...path);
			buildPrints();
			const fogFrom = clear;
			const fogTo = open ? 1 : 0;
			const way = { x: last.x - from.x, y: last.y - from.y };
			const long = Math.hypot(way.x, way.y);
			if (long > 0.01) hiker.rotation.y = Math.atan2(way.x, -way.y);
			const time = ms * MathUtils.clamp(0.6 + long / 5, 0.6, 1.8);
			const started = performance.now();
			const step = (now: number) => {
				const t = ms ? Math.min(1, (now - started) / time) : 1;
				const share = MathUtils.smoothstep(t, 0, 1);
				hiker.position.copy(at({ x: from.x + way.x * share, y: from.y + way.y * share }));
				// A long step is a jump
				hiker.position.y += Math.sin(Math.PI * share) * Math.min(1.6, long * 0.22);
				focus.copy(hiker.position);
				clear = MathUtils.lerp(fogFrom, fogTo, share);
				draw();
				if (t < 1) frame = requestAnimationFrame(step);
			};
			step(started);
		},
		dispose() {
			cancelAnimationFrame(frame);
			empty(things);
			empty(hiker);
			(prints?.material as Material | undefined)?.dispose();
			prints?.dispose();
			hill.material.dispose();
			land.dispose();
			for (const shape of shapes) shape.dispose();
			renderer.dispose();
		}
	};
}
