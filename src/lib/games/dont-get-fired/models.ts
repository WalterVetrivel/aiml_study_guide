/**
 * The eight tasks of Don't Get Fired, as data and models. Each function makes example data
 * from a seed, trains the site's own model on it, and tries it on 20 new cases.
 */
import { categoricalNaiveBayes, logisticRegression } from '#lib/engines/ml/classification';
import { bagging } from '#lib/engines/ml/ensembles';
import { euclidean, mean } from '#lib/engines/ml/linalg';
import { kFold } from '#lib/engines/ml/metrics';
import {
	lasso,
	leastSquares,
	polyFeatures,
	predictLinear,
	ridge
} from '#lib/engines/ml/regression';
import { buildTree, classify, type Row } from '#lib/engines/ml/trees';
import { apriori, associationRules, kMeans } from '#lib/engines/ml/unsupervised';
import { mulberry32, normal } from '#lib/viz/core/random';

/** New cases that a model is tried on */
export const CASES = 20;

export interface Run {
	/** Was the model right, for each new case */
	hits: boolean[];
	/** A number for the boss's comment, such as the groups found */
	extra?: number;
}

/** Nothing could be trained, so nothing is right */
const none = (): Run => ({ hits: Array<boolean>(CASES).fill(false) });

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const near = (guess: number, truth: number, share: number) =>
	Math.abs(guess - truth) <= share * Math.abs(truth);

/* 1. Sales from the money spent on advertisements */

export function sales(seed: number, model: 'line' | 'curve' | 'logistic'): Run {
	const rand = mulberry32(seed);
	const noise = normal(rand);
	const month = () => {
		const ads = 1 + rand() * 9;
		return { ads, sold: 12 + 6 * ads + noise() * 2.2 };
	};
	const old = range(12).map(month);
	const fresh = range(CASES).map(month);
	const y = old.map(({ sold }) => sold);
	const scaled = (list: { ads: number }[]) => list.map(({ ads }) => (ads - 5.5) / 4.5);
	let guesses: number[];
	if (model === 'logistic') {
		// It can only say "a high month" or "a low month", so each gets the average of its months
		const middle = mean(y);
		const high = y.map((sold) => Number(sold > middle));
		const fitted = logisticRegression(
			scaled(old).map((x) => [x]),
			high,
			0.5
		);
		const typical = [0, 1].map((side) => mean(y.filter((_, i) => high[i] === side)));
		guesses = scaled(fresh).map((x) => typical[Number(fitted.predictProba([x]) > 0.5)]);
	} else {
		const degree = model === 'line' ? 1 : 6;
		const w = leastSquares(polyFeatures(scaled(old), degree), y);
		guesses = predictLinear(w, polyFeatures(scaled(fresh), degree));
	}
	return { hits: fresh.map(({ sold }, i) => near(guesses[i], sold, 0.12)) };
}

/* 2. Spam in the support inbox */

const spamWords = ['prize', 'free', 'click', 'offer', 'winner', 'urgent'];
const workWords = ['invoice', 'order', 'refund', 'delivery', 'thanks', 'account'];
/** Words of two languages. They say nothing about spam, but they are easy to group. */
const languages = [
	['vanakkam', 'nandri', 'enna', 'illai', 'romba', 'inge', 'neenga', 'sari'],
	['hello', 'please', 'today', 'phone', 'team', 'monday', 'regards', 'dear']
];
const words = [...spamWords, ...workWords, ...languages.flat()];

export function spam(seed: number, model: 'bayes' | 'tree' | 'clusters'): Run {
	const rand = mulberry32(seed);
	const email = (_: unknown, i: number): Row => {
		const isSpam = i % 2 === 0;
		const language = languages[Math.floor(rand() * 2)];
		const has = (word: string) => {
			if (languages.flat().includes(word)) return language.includes(word) ? 0.7 : 0.02;
			return spamWords.includes(word) === isSpam ? 0.5 : 0.08;
		};
		return {
			...Object.fromEntries(words.map((word) => [word, rand() < has(word) ? 'yes' : 'no'])),
			kind: isSpam ? 'spam' : 'work'
		};
	};
	const old = range(80).map(email);
	const fresh = range(CASES).map(email);
	if (model === 'clusters') {
		const numbers = (row: Row) => words.map((word) => Number(row[word] === 'yes'));
		const { centroids } = kMeans(old.map(numbers), 2, rand);
		// The groups have no names, so the first one is only a guess for "spam"
		return {
			hits: fresh.map((row) => {
				const [a, b] = centroids.map((c) => euclidean(c, numbers(row)));
				return (a < b ? 'spam' : 'work') === row.kind;
			})
		};
	}
	if (model === 'tree') {
		const tree = buildTree(old, words, 'kind', { criterion: 'id3', maxDepth: 4 });
		return { hits: fresh.map((row) => classify(tree, row) === row.kind) };
	}
	const bayes = categoricalNaiveBayes(old, 'kind', 1);
	return {
		hits: fresh.map(({ kind, ...email }) => bayes.predict(email) === kind)
	};
}

/* 3. Groups of customers, from visits and money spent. Nobody has named the groups. */

export function groups(seed: number, model: 'three' | 'ten' | 'classifier'): Run {
	if (model === 'classifier') return none();
	const rand = mulberry32(seed);
	const noise = normal(rand);
	const centres = [
		[2, 2],
		[8, 3],
		[5, 8]
	];
	const customer = (_: unknown, i: number) => ({
		group: i % 3,
		at: centres[i % 3].map((c) => c + noise() * 0.8)
	});
	const old = range(60).map(customer);
	const fresh = range(CASES).map(customer);
	const X = old.map(({ at }) => at);
	// Several starts, and the one with the smallest total distance wins
	const best = range(10)
		.map(() => kMeans(X, model === 'three' ? 3 : 10, rand))
		.sort((a, b) => a.steps.at(-1)!.sse - b.steps.at(-1)!.sse)[0];
	// The main cluster of each real group. A customer outside it gets the wrong poster.
	const main = range(3).map((group) => {
		const count = new Map<number, number>();
		old.forEach((one, i) => {
			const cluster = best.assignments[i];
			if (one.group === group) count.set(cluster, (count.get(cluster) ?? 0) + 1);
		});
		return [...count].sort((a, b) => b[1] - a[1])[0][0];
	});
	const nearest = (at: number[]) => {
		const away = best.centroids.map((c) => euclidean(c, at));
		return away.indexOf(Math.min(...away));
	};
	return { hits: fresh.map(({ group, at }) => nearest(at) === main[group]) };
}

/* 4. Products that sell together. The new cases are customers who take tea. */

export function baskets(seed: number, model: 'rules' | 'popular' | 'regression'): Run {
	if (model === 'regression') return none();
	const rand = mulberry32(seed);
	const basket = (tea: boolean) =>
		[
			tea && 'tea',
			rand() < (tea ? 0.93 : 0.1) && 'biscuits',
			rand() < 0.62 && 'milk',
			rand() < 0.4 && 'soap',
			rand() < 0.35 && 'rice'
		].filter((item) => typeof item === 'string');
	const old = range(100).map(() => basket(rand() < 0.35));
	const fresh = range(CASES).map(() => basket(true));
	const { frequent } = apriori(old, 0.1);
	const partner =
		model === 'rules'
			? associationRules(frequent, 0.1)
					.filter(({ antecedent, consequent }) => antecedent.join() === 'tea' && !consequent[1])
					.sort((a, b) => b.lift - a.lift)[0].consequent[0]
			: [...frequent].filter(([key]) => !key.includes('|')).sort((a, b) => b[1] - a[1])[0][0];
	return { hits: fresh.map((items) => items.includes(partner)) };
}

/* 5. Customers who may leave. One in ten leaves, and the new cases are 20 who did. */

export function leavers(seed: number, model: 'recall' | 'tree' | 'accuracy'): Run {
	const rand = mulberry32(seed);
	const noise = normal(rand);
	const customer = (leaves: boolean) => ({
		leaves,
		// Complaints and days since the last visit, on the same scale
		x: [noise() + (leaves ? 1.4 : 0), noise() + (leaves ? 1.4 : 0)]
	});
	const old = range(200).map((i) => customer(i % 10 === 0));
	const fresh = range(CASES).map(() => customer(true));
	const stay = range(180).map(() => customer(false));
	let warns: (x: number[]) => boolean;
	if (model === 'tree') {
		const level = (v: number) => (v < 0 ? 'low' : v < 1 ? 'middle' : v < 2 ? 'high' : 'top');
		const row = ({ x, leaves }: { x: number[]; leaves: boolean }): Row => ({
			complaints: level(x[0]),
			away: level(x[1]),
			leaves: leaves ? 'yes' : 'no'
		});
		const left = old.filter(({ leaves }) => leaves);
		// The leavers are copied, so that the tree sees as many of them as of the others
		const rows = [...old, ...range(8).flatMap(() => left)].map(row);
		const tree = buildTree(rows, ['complaints', 'away'], 'leaves', { criterion: 'id3' });
		warns = (x) => classify(tree, row({ x, leaves: false })) === 'yes';
	} else {
		const fitted = logisticRegression(
			old.map(({ x }) => x),
			old.map(({ leaves }) => Number(leaves)),
			0.5,
			400
		);
		const limit = model === 'recall' ? 0.05 : 0.5;
		warns = (x) => fitted.predictProba(x) >= limit;
	}
	const hits = fresh.map(({ x }) => warns(x));
	const right = hits.filter(Boolean).length + stay.filter(({ x }) => !warns(x)).length;
	return { hits, extra: Math.round((right / 200) * 100) };
}

/* 6. Loans, where each customer must hear the reason */

export function loans(seed: number, model: 'tree' | 'logistic' | 'forest'): Run {
	const rand = mulberry32(seed);
	const pick = (...list: string[]) => list[Math.floor(rand() * list.length)];
	const customer = (): Row => {
		const row = {
			income: pick('low', 'middle', 'high'),
			paid: pick('always', 'late', 'always'),
			job: pick('yes', 'yes', 'no'),
			city: pick('Chennai', 'Madurai', 'Salem')
		};
		const good =
			row.income === 'high' ||
			(row.paid === 'always' && row.income === 'middle' && row.job === 'yes');
		return { ...row, repays: good !== rand() < 0.04 ? 'yes' : 'no' };
	};
	const old = range(150).map(customer);
	const fresh = range(CASES).map(customer);
	const columns = ['income', 'paid', 'job', 'city'];
	if (model === 'logistic') {
		const numbers = (row: Row) => [
			['low', 'middle', 'high'].indexOf(row.income) - 1,
			Number(row.paid === 'always'),
			Number(row.job === 'yes')
		];
		const fitted = logisticRegression(
			old.map(numbers),
			old.map(({ repays }) => Number(repays === 'yes')),
			0.5
		);
		return {
			hits: fresh.map((row) => fitted.predictProba(numbers(row)) > 0.5 === (row.repays === 'yes'))
		};
	}
	const options = { criterion: 'cart', maxDepth: 4 } as const;
	const tree = buildTree(old, columns, 'repays', options);
	const forest = bagging(old, columns, 'repays', 25, rand, options, 3);
	const answer = (row: Row) => (model === 'tree' ? classify(tree, row) : forest.predict(row));
	return { hits: fresh.map((row) => answer(row) === row.repays), extra: forest.trees.length };
}

/* 7. House prices from 20 columns, where only three matter */

export function houses(seed: number, model: 'lasso' | 'ridge' | 'plain'): Run {
	const rand = mulberry32(seed);
	const noise = normal(rand);
	const house = () => {
		const x = range(20).map(noise);
		return { x, price: 60 + 10 * x[0] + 8 * x[1] + 6 * x[2] + noise() * 1.8 };
	};
	const old = range(23).map(house);
	const fresh = range(CASES).map(house);
	const X = old.map(({ x }) => x);
	const y = old.map(({ price }) => price);
	const w =
		model === 'lasso'
			? lasso(X, y, 1, 200)
			: model === 'ridge'
				? ridge(X, y, 4)
				: leastSquares(X, y);
	const guesses = predictLinear(
		w,
		fresh.map(({ x }) => x)
	);
	return {
		hits: fresh.map(({ price }, i) => Math.abs(guesses[i] - price) <= 6),
		extra: w.slice(1).filter((v) => Math.abs(v) > 1e-9).length
	};
}

/* 8. A tree that is perfect on old data and bad on new data. It says which machines will stop. */

export function machines(seed: number, model: 'forest' | 'pruned' | 'deeper'): Run {
	const rand = mulberry32(seed);
	const columns = [
		'heat',
		'noise',
		'oil',
		'age',
		'load',
		...range(8).map((i) => `sensor ${i + 1}`)
	];
	const machine = (clean: boolean): Row => {
		const row: Row = Object.fromEntries(
			columns.map((column) => [column, rand() < 0.5 ? 'high' : 'low'])
		);
		const bad = ['heat', 'noise', 'oil'].filter((column) => row[column] === 'high').length >= 2;
		return { ...row, stops: bad !== (!clean && rand() < 0.2) ? 'yes' : 'no' };
	};
	const old = range(200).map(() => machine(false));
	const fresh = range(CASES).map(() => machine(true));
	const id3 = { criterion: 'id3' } as const;
	let answer: (row: Row) => string;
	if (model === 'forest') {
		const plant = (rows: Row[], count: number, trees: number) =>
			bagging(rows, columns, 'stops', trees, mulberry32(seed + count), id3, count);
		// Cross-validation chooses how many columns each tree may use
		const score = (count: number) =>
			mean(
				kFold(old.length, 5).map(({ train, test }) => {
					const { predict } = plant(
						train.map((i) => old[i]),
						count,
						15
					);
					return mean(test.map((i) => Number(predict(old[i]) === old[i].stops)));
				})
			);
		const count = [4, 7, 10].map((n) => ({ n, s: score(n) })).sort((a, b) => b.s - a.s)[0].n;
		answer = plant(old, count, 45).predict;
	} else {
		const tree = buildTree(old, columns, 'stops', {
			...id3,
			maxDepth: model === 'pruned' ? 2 : undefined
		});
		answer = (row) => classify(tree, row);
	}
	return { hits: fresh.map((row) => answer(row) === row.stops) };
}
