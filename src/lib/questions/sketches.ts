import type {
	Point,
	SketchBox,
	SketchData,
	SketchLink,
	SketchMark
} from '#lib/components/questions/sketch';

/** The diagrams of the sample answers. Each one is small enough to copy by hand. */

const sample = (from: number, to: number, steps: number, f: (x: number) => Point): Point[] =>
	Array.from({ length: steps + 1 }, (_, i) => f(from + ((to - from) * i) / steps));

const marks = (kind: SketchMark['kind'], points: Point[], ring = false): SketchMark[] =>
	points.map(([x, y]) => ({ x, y, kind, ring }));

const node = (id: string, x: number, y: number, text = id, extra: Partial<SketchBox> = {}) => ({
	id,
	x,
	y,
	w: 34,
	h: 34,
	text,
	shape: 'oval' as const,
	...extra
});

/** The two axes of a plot, with the origin at the bottom left */
const axes = (left: number, top: number, right: number, bottom: number) => ({
	look: 'axis' as const,
	points: [
		[left, top],
		[left, bottom],
		[right, bottom]
	] as Point[]
});

// Unit I

export const agent: SketchData = {
	width: 330,
	height: 150,
	label:
		'The agent senses the environment through its sensors and acts on it through its actuators.',
	boxes: [
		{ id: 'agent', x: 60, y: 75, w: 100, h: 110, text: 'Agent' },
		{ id: 'env', x: 265, y: 75, w: 110, h: 110, text: 'Environment', look: 'second' }
	],
	links: [
		{ from: [210, 45], to: [111, 45] },
		{ from: [110, 110], to: [209, 110] }
	],
	texts: [
		{ x: 160, y: 36, text: 'Sensors' },
		{ x: 160, y: 130, text: 'Actuators' }
	]
};

export const strategies: SketchData = {
	width: 330,
	height: 150,
	label: 'Search strategies are of two types: uninformed search and informed search.',
	boxes: [
		{ id: 'all', x: 165, y: 22, w: 150, text: 'Search strategies', look: 'first' },
		{ id: 'blind', x: 82, y: 82, w: 140, text: 'Uninformed (blind)' },
		{ id: 'informed', x: 248, y: 82, w: 140, text: 'Informed (heuristic)' }
	],
	links: [
		{ from: 'all', to: 'blind' },
		{ from: 'all', to: 'informed' }
	],
	texts: [
		{ x: 82, y: 122, text: 'BFS, DFS,' },
		{ x: 82, y: 139, text: 'uniform-cost' },
		{ x: 248, y: 122, text: 'Greedy best-first,' },
		{ x: 248, y: 139, text: 'A* search' }
	]
};

export const searchOrder: SketchData = {
	width: 260,
	height: 200,
	label:
		'A tree with root A, children B and C, and leaves D, E, F and G. BFS visits A, B, C, D, E, F, G. DFS visits A, B, D, E, C, F, G.',
	boxes: [
		node('A', 130, 22),
		node('B', 70, 78),
		node('C', 190, 78),
		node('D', 40, 134),
		node('E', 100, 134),
		node('F', 160, 134),
		node('G', 220, 134)
	],
	links: (['AB', 'AC', 'BD', 'BE', 'CF', 'CG'] as const).map(([from, to]) => ({
		from,
		to,
		line: true
	})),
	texts: [
		{ x: 130, y: 172, text: 'BFS: A, B, C, D, E, F, G' },
		{ x: 130, y: 191, text: 'DFS: A, B, D, E, C, F, G' }
	]
};

export const heuristic: SketchData = {
	width: 330,
	height: 80,
	label:
		'g(n) is the known cost from the start S to node n. h(n) is the estimated cost from node n to the goal G.',
	boxes: [
		node('S', 24, 48),
		node('n', 165, 48, 'n', { look: 'first' }),
		node('G', 306, 48, 'G', { look: 'second' })
	],
	links: [
		{ from: 'S', to: 'n', text: 'g(n): known', shift: [0, -10] },
		{ from: 'n', to: 'G', text: 'h(n): estimate', shift: [0, -10], look: 'dashed' }
	]
};

const gameTree = (c: string, last: Partial<SketchBox>, root: string): SketchBox[] => [
	{ id: 'A', x: 165, y: 28, w: 56, h: 44, text: root, shape: 'up', look: 'first' },
	{ id: 'B', x: 90, y: 98, w: 56, h: 44, text: '3', shape: 'down', look: 'second' },
	{ id: 'C', x: 240, y: 98, w: 56, h: 44, text: c, shape: 'down', look: 'second' },
	{ id: 'd', x: 55, y: 165, w: 34, h: 28, text: '3' },
	{ id: 'e', x: 125, y: 165, w: 34, h: 28, text: '5' },
	{ id: 'f', x: 205, y: 165, w: 34, h: 28, text: '2' },
	{ id: 'g', x: 275, y: 165, w: 34, h: 28, text: '9', ...last }
];
const gameNames = [
	{ x: 200, y: 26, text: 'A (MAX)', anchor: 'start' as const },
	{ x: 54, y: 92, text: 'B (MIN)', anchor: 'end' as const },
	{ x: 276, y: 92, text: 'C (MIN)', anchor: 'start' as const }
];
const gameLinks: SketchLink[] = [
	{ from: 'A', to: 'B', look: 'strong', line: true },
	{ from: 'A', to: 'C', line: true },
	{ from: 'B', to: 'd', line: true },
	{ from: 'B', to: 'e', line: true },
	{ from: 'C', to: 'f', line: true }
];

export const minimax: SketchData = {
	width: 330,
	height: 185,
	label:
		'A game tree. MIN node B has the leaves 3 and 5, so B is 3. MIN node C has the leaves 2 and 9, so C is 2. MAX node A takes the larger value, 3.',
	boxes: gameTree('2', {}, '3'),
	links: [...gameLinks, { from: 'C', to: 'g', line: true }],
	texts: gameNames
};

export const alphaBeta: SketchData = {
	width: 330,
	height: 205,
	label:
		'The same game tree. After the leaf 2, node C is 2 or less, so its next leaf, 9, is pruned. A is 3.',
	boxes: gameTree('≤ 2', { look: 'removed' }, '3'),
	links: [...gameLinks, { from: 'C', to: 'g', line: true, look: 'removed' }],
	marks: [{ x: 259, y: 137, kind: 'cross' }],
	texts: [...gameNames, { x: 275, y: 198, text: 'Pruned' }]
};

export const australia: SketchData = {
	width: 330,
	height: 200,
	label:
		'A constraint graph for the map of Australia. Lines join regions that are neighbours: WA with NT and SA, NT with SA and Q, SA with Q, NSW and V, Q with NSW, and NSW with V. T has no neighbour. WA, Q and V are red, NT and NSW are green, SA is blue and T is red.',
	boxes: [
		node('WA', 45, 80, 'WA\nred', { w: 64, h: 44 }),
		node('NT', 135, 30, 'NT\ngreen', { w: 64, h: 44 }),
		node('SA', 145, 115, 'SA\nblue', { w: 64, h: 44 }),
		node('Q', 235, 45, 'Q\nred', { w: 64, h: 44 }),
		node('NSW', 270, 115, 'NSW\ngreen', { w: 70, h: 44 }),
		node('V', 205, 174, 'V\nred', { w: 64, h: 44 }),
		node('T', 292, 174, 'T\nred', { w: 60, h: 44 })
	],
	links: (
		[
			['WA', 'NT'],
			['WA', 'SA'],
			['NT', 'SA'],
			['NT', 'Q'],
			['SA', 'Q'],
			['SA', 'NSW'],
			['SA', 'V'],
			['Q', 'NSW'],
			['NSW', 'V']
		] as const
	).map(([from, to]) => ({ from, to, line: true }))
};

export const backtracking: SketchData = {
	width: 330,
	height: 160,
	label:
		'A search tree. WA is red. The branch NT = red fails, so the search goes back and tries NT = green. Then it tries SA = blue.',
	boxes: [
		{ id: 'wa', x: 165, y: 20, w: 100, h: 30, text: 'WA = red', look: 'first' },
		{ id: 'red', x: 85, y: 80, w: 100, h: 30, text: 'NT = red', look: 'removed' },
		{ id: 'green', x: 245, y: 80, w: 100, h: 30, text: 'NT = green' },
		{ id: 'sa', x: 245, y: 140, w: 100, h: 30, text: 'SA = blue' }
	],
	links: [
		{ from: 'wa', to: 'red', look: 'removed' },
		{ from: 'wa', to: 'green' },
		{ from: 'green', to: 'sa' }
	],
	texts: [{ x: 85, y: 114, text: 'Fails: go back' }]
};

// Unit II

export const knowledge: SketchData = {
	width: 330,
	height: 150,
	label:
		'The facts and rules in the knowledge base go to the inference engine, which gives an answer or an action.',
	boxes: [
		{
			id: 'kb',
			x: 60,
			y: 32,
			w: 110,
			h: 50,
			text: 'Knowledge base\n(facts, rules)',
			look: 'first'
		},
		{
			id: 'engine',
			x: 245,
			y: 32,
			w: 130,
			h: 50,
			text: 'Inference engine\n(reasoning)',
			look: 'second'
		},
		{ id: 'answer', x: 245, y: 122, w: 130, h: 34, text: 'Answer or action' }
	],
	links: [
		{ from: 'kb', to: 'engine' },
		{ from: 'engine', to: 'answer' }
	]
};

export const posterior: SketchData = {
	width: 330,
	height: 70,
	label: 'The prior of 0.2 and the evidence, the word "free", give the posterior of 0.75.',
	boxes: [
		{ id: 'prior', x: 45, y: 35, w: 80, h: 50, text: 'Prior\n0.2' },
		{ id: 'evidence', x: 165, y: 35, w: 90, h: 50, text: 'Evidence\n"free"', look: 'second' },
		{ id: 'posterior', x: 285, y: 35, w: 80, h: 50, text: 'Posterior\n0.75', look: 'first' }
	],
	links: [
		{ from: 'prior', to: 'evidence' },
		{ from: 'evidence', to: 'posterior' }
	]
};

export const alarm: SketchData = {
	width: 300,
	height: 170,
	label: 'Burglary and Earthquake point to Alarm. Alarm points to John calls and Mary calls.',
	boxes: [
		{ id: 'b', x: 70, y: 22, w: 104, h: 36, text: 'Burglary', shape: 'oval' },
		{ id: 'e', x: 230, y: 22, w: 104, h: 36, text: 'Earthquake', shape: 'oval' },
		{ id: 'a', x: 150, y: 85, w: 104, h: 36, text: 'Alarm', shape: 'oval', look: 'first' },
		{ id: 'j', x: 70, y: 148, w: 104, h: 36, text: 'John calls', shape: 'oval' },
		{ id: 'm', x: 230, y: 148, w: 104, h: 36, text: 'Mary calls', shape: 'oval' }
	],
	links: [
		{ from: 'b', to: 'a' },
		{ from: 'e', to: 'a' },
		{ from: 'a', to: 'j' },
		{ from: 'a', to: 'm' }
	]
};

// Unit III

const layers: Point[][] = [
	[60, 85, 110].map((y) => [45, y]),
	[45, 72, 99, 126].map((y) => [125, y]),
	[45, 72, 99, 126].map((y) => [205, y]),
	[[285, 85]]
];

export const neuralNetwork: SketchData = {
	width: 330,
	height: 165,
	label:
		'A neural network with an input layer, two hidden layers and an output layer. Each node is joined to every node of the next layer.',
	links: layers
		.slice(0, -1)
		.flatMap((layer, i) =>
			layer.flatMap((from) => layers[i + 1].map((to) => ({ from, to, line: true })))
		),
	boxes: layers.flatMap((layer, i) =>
		layer.map(([x, y], j) => ({
			id: `${i}-${j}`,
			x,
			y,
			w: 18,
			h: 18,
			text: '',
			shape: 'oval' as const,
			look: i === 0 ? ('plain' as const) : i === 3 ? ('second' as const) : ('first' as const)
		}))
	),
	texts: [
		{ x: 45, y: 158, text: 'Input' },
		{ x: 165, y: 158, text: 'Hidden layers' },
		{ x: 285, y: 158, text: 'Output' }
	]
};

export const nested: SketchData = {
	width: 330,
	height: 170,
	label:
		'Three ovals, one inside another. Deep learning is inside machine learning, and machine learning is inside artificial intelligence.',
	boxes: [
		{ id: 'ai', x: 165, y: 85, w: 320, h: 164, text: '', shape: 'oval' },
		{ id: 'ml', x: 165, y: 104, w: 220, h: 110, text: '', shape: 'oval', look: 'first' },
		{
			id: 'dl',
			x: 165,
			y: 122,
			w: 130,
			h: 50,
			text: 'Deep learning',
			shape: 'oval',
			look: 'second'
		}
	],
	texts: [
		{ x: 165, y: 32, text: 'Artificial intelligence' },
		{ x: 165, y: 78, text: 'Machine learning' }
	]
};

export const lifeCycle: SketchData = {
	width: 330,
	height: 140,
	label:
		'A cycle of six stages: define, collect, prepare, train, evaluate and tune, and deploy and monitor. An arrow goes from the last stage back to collecting data.',
	boxes: [
		{ id: '1', x: 50, y: 28, w: 88, h: 40, text: '1. Define' },
		{ id: '2', x: 165, y: 28, w: 88, h: 40, text: '2. Collect' },
		{ id: '3', x: 280, y: 28, w: 88, h: 40, text: '3. Prepare' },
		{ id: '4', x: 280, y: 112, w: 88, h: 40, text: '4. Train' },
		{ id: '5', x: 165, y: 112, w: 88, h: 40, text: '5. Evaluate' },
		{ id: '6', x: 50, y: 112, w: 88, h: 40, text: '6. Deploy' }
	],
	links: [
		...['12', '23', '34', '45', '56'].map(([from, to]) => ({ from, to })),
		{ from: '6', to: '2', look: 'dashed' }
	]
};

export const reinforcement: SketchData = {
	width: 330,
	height: 150,
	label:
		'The agent sends an action to the environment. The environment returns a new state and a reward to the agent.',
	boxes: [
		{ id: 'agent', x: 55, y: 75, w: 90, h: 110, text: 'Agent', look: 'first' },
		{ id: 'env', x: 270, y: 75, w: 110, h: 110, text: 'Environment', look: 'second' }
	],
	links: [
		{ from: [101, 45], to: [214, 45] },
		{ from: [214, 110], to: [101, 110] }
	],
	texts: [
		{ x: 158, y: 36, text: 'Action' },
		{ x: 158, y: 101, text: 'New state,' },
		{ x: 158, y: 130, text: 'reward' }
	]
};

export const twoTasks: SketchData = {
	width: 330,
	height: 150,
	label:
		'On the left, a line separates circles from squares: classification. On the right, a line passes close to the points: regression.',
	curves: [
		axes(10, 10, 150, 120),
		axes(180, 10, 320, 120),
		{
			points: [
				[35, 18],
				[128, 112]
			],
			look: 'dashed'
		},
		{
			points: [
				[190, 108],
				[312, 24]
			],
			look: 'first'
		}
	],
	marks: [
		...marks('circle', [
			[28, 62],
			[42, 88],
			[58, 104],
			[30, 104],
			[62, 78]
		]),
		...marks('square', [
			[92, 28],
			[118, 40],
			[136, 66],
			[100, 56],
			[128, 90]
		]),
		...marks('circle', [
			[200, 92],
			[218, 98],
			[236, 70],
			[256, 72],
			[274, 42],
			[298, 42]
		])
	],
	texts: [
		{ x: 80, y: 142, text: 'Classification' },
		{ x: 250, y: 142, text: 'Regression' }
	]
};

const bowl = (x: number): Point => [x, 135 - 0.0072 * (x - 175) ** 2 - 12];
export const descent: SketchData = {
	width: 330,
	height: 165,
	label:
		'A cost curve in the shape of a bowl. Small steps go down the curve from the start to the minimum.',
	curves: [axes(30, 8, 320, 140), { points: sample(62, 298, 40, bowl) }],
	links: [
		{ from: bowl(62), to: bowl(95), look: 'strong' },
		{ from: bowl(95), to: bowl(123), look: 'strong' },
		{ from: bowl(123), to: bowl(146), look: 'strong' }
	],
	marks: marks('circle', [bowl(62), bowl(175)]),
	texts: [
		{ x: 84, y: 32, text: 'Start', anchor: 'start' },
		{ x: 175, y: 106, text: 'Minimum' },
		{ x: 175, y: 159, text: 'Weight w' },
		{ x: 36, y: 14, text: 'J(w)', anchor: 'start' }
	]
};

// Unit IV

export const lineFit: SketchData = {
	width: 280,
	height: 165,
	label: 'Points of salary against years of experience, with the best-fit line through them.',
	curves: [
		axes(30, 8, 270, 140),
		{
			points: [
				[38, 122],
				[262, 26]
			]
		}
	],
	marks: marks('circle', [
		[55, 104],
		[85, 112],
		[112, 80],
		[142, 88],
		[172, 54],
		[202, 62],
		[235, 28]
	]),
	texts: [
		{ x: 150, y: 159, text: 'Experience (x)' },
		{ x: 36, y: 14, text: 'Salary (y)', anchor: 'start' },
		{ x: 262, y: 96, text: 'ŷ = w₀ + w₁x', anchor: 'end' }
	]
};

const oval = (cx: number, cy: number, rx: number, ry: number): SketchData['curves'] => [
	{
		points: sample(0, 2 * Math.PI, 36, (t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]),
		look: 'second'
	}
];

export const scaling: SketchData = {
	width: 330,
	height: 160,
	label:
		'Without scaling, the cost has long, thin contours and the steps move from side to side. With scaling, the contours are round and the steps go directly to the minimum.',
	curves: [
		...[1, 0.62, 0.28].flatMap((k) => [
			...oval(80, 70, 74 * k, 26 * k)!,
			...oval(255, 70, 58 * k, 58 * k)!
		])
	],
	links: [
		...(
			[
				[14, 80],
				[26, 52],
				[38, 86],
				[50, 57],
				[62, 80],
				[76, 70]
			] as Point[]
		).flatMap((from, i, all) =>
			all[i + 1] ? [{ from, to: all[i + 1], look: 'strong' as const }] : []
		),
		{ from: [210, 34], to: [228, 48], look: 'strong' },
		{ from: [228, 48], to: [250, 66], look: 'strong' }
	],
	texts: [
		{ x: 80, y: 152, text: 'Without scaling' },
		{ x: 255, y: 152, text: 'With scaling' }
	]
};

export const classifier: SketchData = {
	width: 300,
	height: 165,
	label:
		'A straight line, w transpose x plus b equals 0, separates the squares of class +1 from the circles of class −1.',
	curves: [
		axes(30, 8, 290, 140),
		{
			points: [
				[70, 14],
				[196, 105]
			],
			look: 'first'
		}
	],
	marks: [
		...marks('square', [
			[140, 28],
			[178, 38],
			[214, 60],
			[178, 66],
			[240, 92]
		]),
		...marks('circle', [
			[52, 62],
			[74, 92],
			[110, 112],
			[54, 118],
			[94, 74]
		])
	],
	texts: [
		{ x: 246, y: 32, text: 'Class +1' },
		{ x: 146, y: 130, text: 'Class −1' },
		{ x: 290, y: 130, text: 'wᵀx + b = 0', anchor: 'end' },
		{ x: 160, y: 159, text: 'x₁' },
		{ x: 16, y: 74, text: 'x₂' }
	]
};

export const sigmoid: SketchData = {
	width: 300,
	height: 165,
	label:
		'The sigmoid curve is close to 0 for small z, is 0.5 at z = 0 and is close to 1 for large z.',
	curves: [
		axes(35, 8, 290, 135),
		{
			points: [
				[35, 20],
				[290, 20]
			],
			look: 'dashed'
		},
		{
			points: [
				[35, 77],
				[162, 77],
				[162, 135]
			],
			look: 'dashed'
		},
		{ points: sample(-6, 6, 48, (z) => [162 + z * 20.5, 134 - 114 / (1 + Math.exp(-z))]) }
	],
	texts: [
		{ x: 28, y: 25, text: '1', anchor: 'end' },
		{ x: 30, y: 82, text: '0.5', anchor: 'end' },
		{ x: 28, y: 139, text: '0', anchor: 'end' },
		{ x: 162, y: 154, text: 'z = 0' },
		{ x: 200, y: 70, text: 'σ(z)', anchor: 'start' }
	]
};

/** The hyperplane rises from the left. Its margin lines are 34 units away from it. */
const along = (offset: number): Point[] => [
	[70 + offset, 146],
	[190 + offset, 10]
];
const marginLines = [
	axes(16, 6, 324, 152),
	{ points: along(40) },
	{ points: along(-5), look: 'dashed' as const },
	{ points: along(85), look: 'dashed' as const }
];
const onLeft = (y: number): Point => [65 + ((146 - y) * 120) / 136, y];
const onRight = (y: number): Point => [155 + ((146 - y) * 120) / 136, y];

export const svm: SketchData = {
	width: 330,
	height: 202,
	label:
		'A hyperplane lies between circles and squares. Two dashed margin lines pass through the closest points of each class. These closest points are the support vectors and have rings.',
	curves: marginLines,
	marks: [
		...marks('circle', [onLeft(112), onLeft(52)], true),
		...marks('circle', [
			[38, 60],
			[70, 40],
			[46, 104],
			[100, 24]
		]),
		...marks('square', [onRight(96)], true),
		...marks('square', [
			[262, 76],
			[292, 50],
			[250, 118],
			[294, 104]
		])
	],
	texts: [
		{ x: 165, y: 175, text: 'Solid line: hyperplane. Dashed lines: margin.' },
		{ x: 165, y: 194, text: 'Points with a ring: support vectors.' }
	]
};

export const softMargin: SketchData = {
	width: 330,
	height: 185,
	label:
		'A hyperplane with a margin. One circle is inside the margin and one square is on the wrong side of the hyperplane. Both are allowed.',
	curves: marginLines,
	marks: [
		...marks('circle', [onLeft(30), [38, 60], [70, 40], [46, 104], [100, 24]]),
		...marks('circle', [[150, 72]], true),
		...marks('square', [onRight(96), [262, 76], [292, 50], [250, 118], [294, 104]]),
		...marks('square', [[104, 118]], true)
	],
	texts: [{ x: 165, y: 175, text: 'Points with a ring are errors (ξ > 0)' }]
};

export const ring: SketchData = {
	width: 330,
	height: 165,
	label:
		'On the left, squares make a ring around the circles, so no line can separate them. After the kernel trick, the circles are low, the squares are high, and a line separates them.',
	curves: [
		{
			points: [
				[196, 82],
				[324, 82]
			],
			look: 'first'
		},
		axes(196, 12, 324, 138)
	],
	marks: [
		...marks('circle', [
			[62, 70],
			[78, 62],
			[84, 80],
			[68, 86]
		]),
		...marks(
			'square',
			sample(0, 2 * Math.PI * (9 / 10), 9, (t) => [73 + 54 * Math.cos(t), 74 + 54 * Math.sin(t)])
		),
		...marks('circle', [
			[232, 112],
			[252, 120],
			[270, 110],
			[288, 118]
		]),
		...marks('square', [
			[212, 34],
			[230, 52],
			[250, 30],
			[270, 48],
			[290, 32],
			[308, 54]
		])
	],
	links: [{ from: [142, 74], to: [186, 74], look: 'strong' }],
	texts: [
		{ x: 73, y: 159, text: 'Original data' },
		{ x: 164, y: 62, text: 'Kernel' },
		{ x: 260, y: 159, text: 'Higher dimension' }
	]
};

export const tennis: SketchData = {
	width: 330,
	height: 200,
	label:
		'A decision tree. The root asks for the outlook. Overcast gives Yes. Sunny asks for the humidity: high gives No and normal gives Yes. Rain asks for the wind: strong gives No and weak gives Yes.',
	boxes: [
		{ id: 'outlook', x: 165, y: 20, w: 90, h: 32, text: 'Outlook?', look: 'first' },
		{ id: 'humidity', x: 72, y: 98, w: 90, h: 32, text: 'Humidity?', look: 'first' },
		{ id: 'yes', x: 165, y: 98, w: 44, h: 32, text: 'Yes', shape: 'oval' },
		{ id: 'wind', x: 258, y: 98, w: 90, h: 32, text: 'Wind?', look: 'first' },
		{ id: 'h1', x: 34, y: 180, w: 44, h: 32, text: 'No', shape: 'oval' },
		{ id: 'h2', x: 110, y: 180, w: 44, h: 32, text: 'Yes', shape: 'oval' },
		{ id: 'w1', x: 220, y: 180, w: 44, h: 32, text: 'No', shape: 'oval' },
		{ id: 'w2', x: 296, y: 180, w: 44, h: 32, text: 'Yes', shape: 'oval' }
	],
	links: [
		{ from: 'outlook', to: 'humidity', text: 'Sunny', shift: [-30, 0] },
		{ from: 'outlook', to: 'yes', text: 'Overcast', shift: [0, 6] },
		{ from: 'outlook', to: 'wind', text: 'Rain', shift: [28, 0] },
		{ from: 'humidity', to: 'h1', text: 'High', shift: [-22, 4] },
		{ from: 'humidity', to: 'h2', text: 'Normal', shift: [30, 4] },
		{ from: 'wind', to: 'w1', text: 'Strong', shift: [-28, 4] },
		{ from: 'wind', to: 'w2', text: 'Weak', shift: [24, 4] }
	]
};

export const pruning: SketchData = {
	width: 340,
	height: 185,
	label:
		'Before pruning, the tree has the questions Outlook and Wind. After pruning, the branch Wind is replaced by the leaf Yes.',
	boxes: [
		{ id: 'a', x: 80, y: 20, w: 80, h: 30, text: 'Outlook?', look: 'first' },
		{ id: 'b', x: 36, y: 80, w: 44, h: 30, text: 'No', shape: 'oval' },
		{ id: 'c', x: 116, y: 80, w: 64, h: 30, text: 'Wind?', look: 'removed' },
		{ id: 'd', x: 86, y: 138, w: 44, h: 30, text: 'No', shape: 'oval', look: 'removed' },
		{ id: 'e', x: 146, y: 138, w: 44, h: 30, text: 'Yes', shape: 'oval', look: 'removed' },
		{ id: 'f', x: 274, y: 20, w: 80, h: 30, text: 'Outlook?', look: 'first' },
		{ id: 'g', x: 236, y: 80, w: 44, h: 30, text: 'No', shape: 'oval' },
		{ id: 'h', x: 312, y: 80, w: 44, h: 30, text: 'Yes', shape: 'oval', look: 'second' }
	],
	links: [
		{ from: 'a', to: 'b' },
		{ from: 'a', to: 'c' },
		{ from: 'c', to: 'd', look: 'removed' },
		{ from: 'c', to: 'e', look: 'removed' },
		{ from: 'f', to: 'g' },
		{ from: 'f', to: 'h' },
		{ from: [170, 80], to: [204, 80], look: 'strong' }
	],
	texts: [
		{ x: 90, y: 176, text: 'Before pruning' },
		{ x: 274, y: 176, text: 'After pruning' }
	]
};

/** Data at the top, three learners in the middle, and how they are combined */
const parallel = (
	top: string,
	samples: string[] | undefined,
	learners: string[],
	combine: string,
	answer: string
): Pick<SketchData, 'boxes' | 'links'> => {
	const xs = [56, 165, 274];
	const learnersAt = samples ? 144 : 84;
	const end = learnersAt + 62;
	return {
		boxes: [
			{ id: 'top', x: 165, y: 20, w: 130, h: 30, text: top },
			...(samples ?? []).map((text, i) => ({ id: `s${i}`, x: xs[i], y: 82, w: 96, h: 30, text })),
			...learners.map((text, i) => ({
				id: `l${i}`,
				x: xs[i],
				y: learnersAt,
				w: 100,
				h: 30,
				text,
				look: 'first' as const
			})),
			{ id: 'combine', x: 165, y: end, w: 170, h: 30, text: combine, look: 'second' },
			{ id: 'answer', x: 165, y: end + 54, w: 130, h: 30, text: answer }
		],
		links: [
			...xs.flatMap((_, i) => [
				{ from: 'top', to: samples ? `s${i}` : `l${i}` },
				...(samples ? [{ from: `s${i}`, to: `l${i}` }] : []),
				{ from: `l${i}`, to: 'combine' }
			]),
			{ from: 'combine', to: 'answer' }
		]
	};
};

export const forest: SketchData = {
	width: 330,
	height: 276,
	label:
		'The training data gives three bootstrap samples. Each sample trains one tree. The trees vote or are averaged to give the final answer.',
	...parallel(
		'Training data',
		['Sample 1', 'Sample 2', 'Sample 3'],
		['Tree 1', 'Tree 2', 'Tree 3'],
		'Vote or average',
		'Final answer'
	)
};

const noisy: Point[] = [
	[42, 100],
	[66, 70],
	[92, 86],
	[118, 44],
	[144, 62],
	[170, 24]
];

export const overfit: SketchData = {
	width: 330,
	height: 150,
	label:
		'On the left, a zigzag line passes through every point: overfitting. On the right, a smooth line follows the general pattern: a good fit.',
	curves: [
		axes(10, 8, 155, 120),
		axes(180, 8, 325, 120),
		{ points: noisy.map(([x, y]) => [x - 20, y]), look: 'second' },
		{
			points: [
				[190, 104],
				[318, 26]
			]
		}
	],
	marks: [
		...marks(
			'circle',
			noisy.map(([x, y]) => [x - 20, y])
		),
		...marks(
			'circle',
			noisy.map(([x, y]) => [x + 150, y])
		)
	],
	texts: [
		{ x: 82, y: 142, text: 'Overfitting' },
		{ x: 252, y: 142, text: 'Good fit' }
	]
};

export const errors: SketchData = {
	width: 330,
	height: 180,
	label:
		'As the model becomes more complex, the training error keeps falling. The testing error falls and then rises. The gap between them is overfitting.',
	curves: [
		axes(30, 8, 320, 150),
		{ points: sample(0, 1, 30, (t) => [42 + 262 * t, 138 - 112 * Math.exp(-3.2 * t)]) },
		{
			points: sample(0, 1, 30, (t) => [42 + 262 * t, 132 - 112 * Math.exp(-3.2 * t) - 90 * t ** 2]),
			look: 'second'
		},
		{
			points: [
				[160, 16],
				[160, 150]
			],
			look: 'dashed'
		}
	],
	texts: [
		{ x: 268, y: 36, text: 'Testing error', anchor: 'end' },
		{ x: 306, y: 122, text: 'Training error', anchor: 'end' },
		{ x: 95, y: 146, text: 'Underfitting' },
		{ x: 240, y: 146, text: 'Overfitting' },
		{ x: 36, y: 14, text: 'Error', anchor: 'start' },
		{ x: 175, y: 172, text: 'Model complexity' }
	]
};

const arch: Point[] = [
	[14, 96],
	[32, 60],
	[50, 48],
	[68, 38],
	[84, 66],
	[98, 90]
];
const shifted = (dx: number) => arch.map(([x, y]): Point => [x + dx, y]);

export const fits: SketchData = {
	width: 336,
	height: 140,
	label:
		'The same curved data three times. A straight line is underfitting, a smooth curve is a good fit, and a line through every point is overfitting.',
	curves: [
		...[4, 116, 228].map((x) => axes(x, 8, x + 104, 112)),
		{
			points: [
				[12, 74],
				[102, 66]
			],
			look: 'second'
		},
		{ points: sample(12, 100, 24, (x) => [x + 112, 42 + ((x - 57) / 43) ** 2 * 50]) },
		{ points: shifted(224), look: 'second' }
	],
	marks: [0, 112, 224].flatMap((dx) => marks('circle', shifted(dx))),
	texts: [
		{ x: 56, y: 132, text: 'Underfitting' },
		{ x: 168, y: 132, text: 'Good fit' },
		{ x: 280, y: 132, text: 'Overfitting' }
	]
};

export const kFold: SketchData = {
	width: 336,
	height: 190,
	label:
		'Five rounds of 5-fold cross-validation. In round 1 the first fold is the test fold, in round 2 the second fold, and so on. The other folds are for training.',
	boxes: [1, 2, 3, 4, 5].flatMap((round) =>
		[1, 2, 3, 4, 5].map((fold) => ({
			id: `${round}-${fold}`,
			x: 60 + fold * 50,
			y: round * 32 - 12,
			w: 46,
			h: 26,
			text: round === fold ? 'Test' : 'Train',
			look: round === fold ? ('second' as const) : ('plain' as const)
		}))
	),
	texts: [
		...[1, 2, 3, 4, 5].map((round) => ({
			x: 4,
			y: round * 32 - 7,
			text: `Round ${round}`,
			anchor: 'start' as const
		})),
		{ x: 210, y: 182, text: 'Five folds of the data' }
	]
};

// Unit V

export const ensemble: SketchData = {
	width: 330,
	height: 216,
	label:
		'The data goes to three different base learners. Their predictions are combined to give the final answer.',
	...parallel(
		'Data',
		undefined,
		['Decision tree', 'SVM', 'KNN'],
		'Combine the results',
		'Final answer'
	)
};

export const voting: SketchData = {
	width: 330,
	height: 216,
	label:
		'Three learners predict spam, spam and normal. The vote is two to one, so the answer is spam.',
	...parallel(
		'New email',
		undefined,
		['1: Spam', '2: Spam', '3: Normal'],
		'Vote: 2 spam, 1 normal',
		'Spam'
	)
};

export const bagging: SketchData = {
	width: 330,
	height: 276,
	label:
		'The training data gives three bootstrap samples. Each sample trains one learner, in parallel. The learners vote or are averaged to give the final answer.',
	...parallel(
		'Training data',
		['Sample 1', 'Sample 2', 'Sample 3'],
		['Learner 1', 'Learner 2', 'Learner 3'],
		'Vote or average',
		'Final answer'
	)
};

export const boosting: SketchData = {
	width: 330,
	height: 150,
	label:
		'Learner 1 passes its mistakes to learner 2, and learner 2 passes its mistakes to learner 3. All three join in a weighted vote.',
	boxes: [
		{ id: '1', x: 45, y: 40, w: 80, h: 34, text: 'Learner 1', look: 'first' },
		{ id: '2', x: 165, y: 40, w: 80, h: 34, text: 'Learner 2', look: 'first' },
		{ id: '3', x: 285, y: 40, w: 80, h: 34, text: 'Learner 3', look: 'first' },
		{ id: 'vote', x: 165, y: 122, w: 150, h: 34, text: 'Weighted vote', look: 'second' }
	],
	links: [
		{ from: '1', to: '2', look: 'strong' },
		{ from: '2', to: '3', look: 'strong' },
		{ from: '1', to: 'vote' },
		{ from: '2', to: 'vote' },
		{ from: '3', to: 'vote' }
	],
	texts: [
		{ x: 105, y: 14, text: 'Mistakes' },
		{ x: 225, y: 14, text: 'Mistakes' }
	]
};

export const stacking: SketchData = {
	width: 330,
	height: 216,
	label:
		'The training data goes to a decision tree, an SVM and KNN. Their predictions go to a meta-model, which gives the final answer.',
	...parallel(
		'Training data',
		undefined,
		['Decision tree', 'SVM', 'KNN'],
		'Meta-model',
		'Final answer'
	)
};

const groupOne: Point[] = [
	[52, 102],
	[72, 88],
	[84, 112],
	[62, 120],
	[96, 96]
];
const groupTwo: Point[] = [
	[200, 34],
	[222, 50],
	[238, 30],
	[212, 62],
	[246, 54]
];

export const clusters: SketchData = {
	width: 290,
	height: 165,
	label:
		'Customers plotted by visits and spending. They make two groups: few visits with low spending, and many visits with high spending.',
	curves: [
		axes(30, 8, 280, 140),
		{ points: oval(74, 104, 38, 30)![0].points, look: 'dashed' },
		{ points: oval(224, 46, 40, 32)![0].points, look: 'dashed' }
	],
	marks: [...marks('circle', groupOne), ...marks('circle', groupTwo)],
	texts: [
		{ x: 155, y: 159, text: 'Visits' },
		{ x: 36, y: 14, text: 'Spending', anchor: 'start' },
		{ x: 118, y: 124, text: 'Cluster 1', anchor: 'start' },
		{ x: 224, y: 98, text: 'Cluster 2' }
	]
};

const line = (value: number) => 24 + value * 28;

export const kMeans: SketchData = {
	width: 330,
	height: 90,
	label:
		'A number line with the points 1, 2, 9 and 10. The centroid 1.5 is between 1 and 2. The centroid 9.5 is between 9 and 10.',
	curves: [
		{
			points: [
				[20, 48],
				[320, 48]
			],
			look: 'axis'
		}
	],
	marks: [
		...marks('circle', [
			[line(1), 48],
			[line(2), 48]
		]),
		...marks('square', [
			[line(9), 48],
			[line(10), 48]
		]),
		...marks('cross', [
			[line(1.5), 48],
			[line(9.5), 48]
		])
	],
	texts: [
		...[1, 2, 9, 10].map((value) => ({ x: line(value), y: 74, text: String(value) })),
		{ x: line(1.5) + 6, y: 28, text: 'Centroid 1.5' },
		{ x: line(9.5) - 6, y: 28, text: 'Centroid 9.5' }
	]
};

export const neighbours: SketchData = {
	width: 280,
	height: 170,
	label:
		'A new point has a circle drawn around its three nearest neighbours: two circles and one square.',
	curves: [{ points: oval(140, 78, 50, 50)![0].points, look: 'dashed' }],
	marks: [
		{ x: 140, y: 78, kind: 'new' },
		...marks('circle', [
			[116, 62],
			[122, 104],
			[52, 50],
			[70, 100],
			[44, 128]
		]),
		...marks('square', [
			[168, 92],
			[222, 40],
			[240, 84],
			[214, 126]
		])
	],
	texts: [{ x: 140, y: 160, text: 'K = 3: two circles, one square' }]
};

const hill = (x: number, mean: number, width: number, height: number) =>
	height * Math.exp(-((x - mean) ** 2) / (2 * width ** 2));

export const mixture: SketchData = {
	width: 310,
	height: 165,
	label:
		'Two Gaussian curves, one for lemons and one for apples, overlap a little. Their sum is the mixture.',
	curves: [
		axes(20, 8, 300, 138),
		{ points: sample(24, 296, 60, (x) => [x, 137 - hill(x, 105, 26, 92)]) },
		{ points: sample(24, 296, 60, (x) => [x, 137 - hill(x, 205, 32, 72)]), look: 'second' },
		{
			points: sample(24, 296, 60, (x) => [x, 133 - hill(x, 105, 26, 92) - hill(x, 205, 32, 72)]),
			look: 'dashed'
		}
	],
	texts: [
		{ x: 105, y: 30, text: 'Lemons (π₁)' },
		{ x: 218, y: 50, text: 'Apples (π₂)' },
		{ x: 160, y: 158, text: 'Weight of the fruit' }
	]
};

export const em: SketchData = {
	width: 330,
	height: 150,
	label:
		'The start gives the first parameters to the E-step. The E-step gives probabilities to the M-step. The M-step gives new parameters to the E-step, and the loop repeats.',
	boxes: [
		{ id: 'start', x: 34, y: 80, w: 60, h: 34, text: 'Start' },
		{ id: 'e', x: 135, y: 80, w: 76, h: 44, text: 'E-step', look: 'first' },
		{ id: 'm', x: 286, y: 80, w: 76, h: 44, text: 'M-step', look: 'second' }
	],
	links: [
		{ from: 'start', to: 'e' },
		{ from: [174, 70], to: [247, 70] },
		{ from: [247, 92], to: [174, 92] }
	],
	texts: [
		{ x: 210, y: 44, text: 'Probabilities' },
		{ x: 210, y: 122, text: 'New parameters' }
	]
};
