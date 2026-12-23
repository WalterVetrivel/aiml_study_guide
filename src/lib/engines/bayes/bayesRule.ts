/** Bayes' rule for a cause that is true or false, with P(effect) found from the two cases */
export function bayesRule(
	prior: number,
	likelihood: number,
	falseRate: number
): { evidence: number; posterior: number } {
	const joint = likelihood * prior;
	const evidence = joint + falseRate * (1 - prior);
	return { evidence, posterior: joint / evidence };
}
