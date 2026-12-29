/** The rules of Don't Get Fired: trust, money, and how a quarter ends. No drawing here. Money is in thousands of rupees. */

export const TRUST = 3;
/** The company starts a quarter with ₹3 lakh, wins it with ₹6 lakh, and the third star needs ₹8 lakh */
export const START = 300;
export const TARGET = 600;
export const SHARP = 800;
/** What a plan costs when it fails */
export const LOSS = 200;
/** What each right answer of a model earns. A good enough model earns less than the best one. */
export const EARNS = { best: 15, fair: 10 };

export type Fit = 'best' | 'fair' | 'trap';

export interface Quarter {
	trust: number;
	money: number;
	/** Tasks that are finished */
	done: number;
}

export const startQuarter = (): Quarter => ({ trust: TRUST, money: START, done: 0 });

/** A wrong type of problem or a wrong reason */
export const mistake = (now: Quarter): Quarter => ({ ...now, trust: now.trust - 1 });

export const earned = (fit: Fit, right: number) => (fit === 'trap' ? -LOSS : right * EARNS[fit]);

/** The model has worked on the new cases, and the task is over */
export const finish = (now: Quarter, fit: Fit, right: number): Quarter => ({
	trust: now.trust - Number(fit === 'trap'),
	money: Math.max(0, now.money + earned(fit, right)),
	done: now.done + 1
});

export type End = 'won' | 'trust' | 'money' | 'target';

export function quarterEnd(now: Quarter, tasks: number): End | undefined {
	if (now.trust <= 0) return 'trust';
	if (now.money <= 0) return 'money';
	if (now.done < tasks) return undefined;
	return now.money >= TARGET ? 'won' : 'target';
}

/** 285 is ₹2.85 lakh */
export const lakh = (thousands: number) => `₹${Number((thousands / 100).toFixed(2))} lakh`;
