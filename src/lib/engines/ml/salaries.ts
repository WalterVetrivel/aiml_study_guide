/** Years of experience and salary in lakh rupees, the worked example of the page */
export const salaries = [
	{ x: 1, y: 2 },
	{ x: 2, y: 4 },
	{ x: 3, y: 5 },
	{ x: 4, y: 4 },
	{ x: 5, y: 5 }
];

/** Sum of squared errors of the line y = w0 + w1 x */
export const sse = (w0: number, w1: number) =>
	salaries.reduce((s, p) => s + (p.y - w0 - w1 * p.x) ** 2, 0);
