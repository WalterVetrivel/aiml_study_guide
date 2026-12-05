/**
 * Generates the small, seeded demo datasets used by figures and labs.
 * Run with: npm run datasets. Output is committed, so every visitor sees the same data.
 * The random generator matches src/lib/viz/core/random.ts.
 */
import { writeFileSync, mkdirSync } from 'node:fs';

const out = new URL('../src/lib/data/datasets/', import.meta.url);
mkdirSync(out, { recursive: true });

/** @param {number} seed */
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
/** @param {() => number} rand */
const normal = (rand) => () =>
	Math.sqrt(-2 * Math.log(Math.max(rand(), 1e-12))) * Math.cos(2 * Math.PI * rand());
/** @param {number} x */
const r2 = (x) => Math.round(x * 100) / 100;

/**
 * @param {string} name
 * @param {string} description
 * @param {object} data
 */
function write(name, description, data) {
	writeFileSync(
		new URL(`${name}.json`, out),
		JSON.stringify({ name, description, ...data }, null, '\t') + '\n'
	);
}

/* House size and price: one feature, linear trend with noise. */
{
	const rand = mulberry32(11);
	const g = normal(rand);
	const x = Array.from({ length: 30 }, () => r2(50 + rand() * 150));
	const y = x.map((v) => r2(40 + 1.8 * v + g() * 25));
	write(
		'house-prices',
		'Floor area (square metres) and price (thousands). For linear regression.',
		{ columns: ['area', 'price'], x, y }
	);
}

/* Curve for polynomial fitting and overfitting. */
{
	const rand = mulberry32(12);
	const g = normal(rand);
	const x = Array.from({ length: 20 }, (_, i) => r2(i / 19));
	const y = x.map((v) => r2(Math.sin(2 * Math.PI * v) + g() * 0.2));
	write(
		'sine-curve',
		'Noisy samples of sin(2πx) on [0, 1]. For polynomial regression, overfitting and regularisation.',
		{ columns: ['x', 't'], x, y }
	);
}

/* Two classes, roughly linearly separable. */
{
	const rand = mulberry32(13);
	const g = normal(rand);
	const points = [];
	for (let i = 0; i < 40; i++) {
		const label = i < 20 ? 0 : 1;
		const [cx, cy] = label ? [6, 6] : [3, 3];
		points.push({ x1: r2(cx + g() * 1.1), x2: r2(cy + g() * 1.1), label });
	}
	write(
		'exam-pass',
		'Hours studied (x1) and hours slept (x2) for 40 students, with pass (1) or fail (0). For logistic regression, naive Bayes, kNN and SVM.',
		{ columns: ['x1', 'x2', 'label'], points }
	);
}

/* Ring inside a ring: not linearly separable. */
{
	const rand = mulberry32(14);
	const g = normal(rand);
	const points = [];
	for (let i = 0; i < 60; i++) {
		const label = i < 30 ? 1 : 0;
		const radius = (label ? 1 : 3) + g() * 0.3;
		const a = rand() * 2 * Math.PI;
		points.push({ x1: r2(radius * Math.cos(a)), x2: r2(radius * Math.sin(a)), label });
	}
	write(
		'rings',
		'One class inside a ring of the other. A linear boundary fails; an RBF kernel works.',
		{ columns: ['x1', 'x2', 'label'], points }
	);
}

/* Three blobs for clustering. */
{
	const rand = mulberry32(15);
	const g = normal(rand);
	const centres = [
		[2, 2],
		[7, 3],
		[4.5, 7.5]
	];
	const points = centres.flatMap(([cx, cy], c) =>
		Array.from({ length: 20 }, () => ({ x1: r2(cx + g() * 0.9), x2: r2(cy + g() * 0.9), group: c }))
	);
	write(
		'customer-groups',
		'Annual spend (x1) and visits (x2) for 60 customers in three groups. For k-means, GMM and hierarchical clustering.',
		{ columns: ['x1', 'x2', 'group'], points }
	);
}

/* Classifier scores for ROC curves. */
{
	const rand = mulberry32(16);
	const g = normal(rand);
	const items = Array.from({ length: 40 }, (_, i) => {
		const actual = i % 2;
		const score = Math.min(0.99, Math.max(0.01, 0.5 + (actual ? 0.18 : -0.18) + g() * 0.18));
		return { actual, score: r2(score) };
	});
	write(
		'spam-scores',
		'Spam filter scores for 40 emails with the true label (1 = spam). For confusion matrices, precision, recall and ROC.',
		{ columns: ['actual', 'score'], items }
	);
}

console.log('Datasets written to src/lib/data/datasets/');
