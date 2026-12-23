/** The made-up diabetes risk model of the page */
import { sigmoid } from '#lib/engines/ml';

export const BIAS = -8;
export const features = [
	{ key: 'glucose', label: 'Glucose', weight: 0.04, average: 120 },
	{ key: 'bmi', label: 'BMI', weight: 0.05, average: 30 },
	{ key: 'age', label: 'Age', weight: 0.02, average: 40 }
] as const;

export type Patient = Record<(typeof features)[number]['key'], number>;

export const averageScore = BIAS + features.reduce((s, f) => s + f.weight * f.average, 0);

/** For a linear model with independent features, the SHAP value is weight × (value − average) */
export function explain(patient: Patient) {
	const parts = features.map((f) => ({
		label: f.label,
		value: f.weight * (patient[f.key] - f.average)
	}));
	const score = averageScore + parts.reduce((s, p) => s + p.value, 0);
	return { parts, score, probability: sigmoid(score) };
}
