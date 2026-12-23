import { adaBoost, stumpPredict } from '#lib/engines/ml';

/** Ten examples on a line that no single split can separate */
export const labels = [1, 1, 1, -1, -1, -1, 1, 1, 1, -1];
export const xs = labels.map((_, i) => i);

const model = adaBoost(
	xs.map((x) => [x]),
	labels,
	3
);

export const rounds = model.rounds.map((r) => ({
	threshold: r.stump.threshold,
	/** True if the stump predicts + on the left of the threshold */
	plusLeft: r.stump.polarity === -1,
	weights: r.weights,
	predictions: xs.map((x) => stumpPredict(r.stump, [x])),
	error: r.error,
	beta: r.error / (1 - r.error),
	/** log(1/beta), which is twice the alpha of the engine */
	vote: 2 * r.alpha
}));

export const totals = xs.map((x) => 2 * model.score([x]));
