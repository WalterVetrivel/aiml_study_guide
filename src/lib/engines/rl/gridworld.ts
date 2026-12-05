/**
 * The 4 × 3 gridworld MDP from Russell and Norvig (chapter 17 in the 4th
 * edition), with value iteration, policy iteration, Q-learning and SARSA.
 * Squares are named by (column, row) with (1, 1) at the bottom left.
 */
import type { Step } from '#lib/viz/core/stepper.svelte';

export type Action = 'Up' | 'Down' | 'Left' | 'Right';
export const ACTIONS: Action[] = ['Up', 'Right', 'Down', 'Left'];

export interface Gridworld {
	cols: number;
	rows: number;
	walls: string[];
	/** Terminal squares and their rewards */
	terminals: Record<string, number>;
	/** Reward for every non-terminal square (the living reward) */
	livingReward: number;
	/** Probability the intended move happens; the rest splits between the two right-angle moves */
	intended: number;
	gamma: number;
	start: string;
}

export const key = (c: number, r: number) => `${c},${r}`;

export function standardGrid(over: Partial<Gridworld> = {}): Gridworld {
	return {
		cols: 4,
		rows: 3,
		walls: ['2,2'],
		terminals: { '4,3': 1, '4,2': -1 },
		livingReward: -0.04,
		intended: 0.8,
		gamma: 1,
		start: '1,1',
		...over
	};
}

export function states(g: Gridworld): string[] {
	const out: string[] = [];
	for (let r = 1; r <= g.rows; r++)
		for (let c = 1; c <= g.cols; c++) if (!g.walls.includes(key(c, r))) out.push(key(c, r));
	return out;
}

const delta: Record<Action, [number, number]> = {
	Up: [0, 1],
	Down: [0, -1],
	Left: [-1, 0],
	Right: [1, 0]
};
const sideways: Record<Action, [Action, Action]> = {
	Up: ['Left', 'Right'],
	Down: ['Left', 'Right'],
	Left: ['Up', 'Down'],
	Right: ['Up', 'Down']
};

function move(g: Gridworld, s: string, a: Action): string {
	const [c, r] = s.split(',').map(Number);
	const [dc, dr] = delta[a];
	const n = key(c + dc, r + dr);
	if (c + dc < 1 || c + dc > g.cols || r + dr < 1 || r + dr > g.rows || g.walls.includes(n))
		return s;
	return n;
}

/** P(s' | s, a) as a list of outcomes */
export function transitions(g: Gridworld, s: string, a: Action): { next: string; p: number }[] {
	const side = (1 - g.intended) / 2;
	const out = new Map<string, number>();
	const add = (n: string, p: number) => out.set(n, (out.get(n) ?? 0) + p);
	add(move(g, s, a), g.intended);
	add(move(g, s, sideways[a][0]), side);
	add(move(g, s, sideways[a][1]), side);
	return [...out].map(([next, p]) => ({ next, p })).filter((o) => o.p > 0);
}

export const reward = (g: Gridworld, s: string) => g.terminals[s] ?? g.livingReward;
export const isTerminal = (g: Gridworld, s: string) => s in g.terminals;

export type Utilities = Record<string, number>;
export type Policy = Record<string, Action | null>;

function expected(g: Gridworld, U: Utilities, s: string, a: Action) {
	return transitions(g, s, a).reduce((sum, o) => sum + o.p * U[o.next], 0);
}

export function greedyPolicy(g: Gridworld, U: Utilities): Policy {
	const pi: Policy = {};
	for (const s of states(g)) {
		if (isTerminal(g, s)) {
			pi[s] = null;
			continue;
		}
		let best: Action = 'Up';
		let bv = -Infinity;
		for (const a of ACTIONS) {
			const v = expected(g, U, s, a);
			if (v > bv + 1e-12) {
				bv = v;
				best = a;
			}
		}
		pi[s] = best;
	}
	return pi;
}

export interface MdpStep extends Step {
	U: Utilities;
	policy: Policy;
	/** Largest change in any utility during this iteration */
	delta?: number;
}

/**
 * Value iteration: apply the Bellman update
 * U(s) ← R(s) + γ max_a Σ P(s' | s, a) U(s') to every state until the changes are small.
 */
export function valueIteration(
	g: Gridworld,
	epsilon = 1e-4,
	maxIter = 200
): { U: Utilities; policy: Policy; steps: MdpStep[]; iterations: number } {
	let U: Utilities = Object.fromEntries(states(g).map((s) => [s, 0]));
	const steps: MdpStep[] = [
		{ caption: 'Start with every utility at 0.', U: { ...U }, policy: greedyPolicy(g, U) }
	];
	let i = 0;
	for (; i < maxIter; i++) {
		const next: Utilities = {};
		let d = 0;
		for (const s of states(g)) {
			next[s] = isTerminal(g, s)
				? reward(g, s)
				: reward(g, s) + g.gamma * Math.max(...ACTIONS.map((a) => expected(g, U, s, a)));
			d = Math.max(d, Math.abs(next[s] - U[s]));
		}
		U = next;
		steps.push({
			caption: `Iteration ${i + 1}: update every square with the Bellman equation. The largest change is ${d.toFixed(4)}.`,
			U: { ...U },
			policy: greedyPolicy(g, U),
			delta: d
		});
		const threshold = g.gamma < 1 ? (epsilon * (1 - g.gamma)) / g.gamma : epsilon;
		if (d < threshold) break;
	}
	return { U, policy: greedyPolicy(g, U), steps, iterations: i + 1 };
}

/** Policy iteration: evaluate the current policy, then improve it greedily, until it stops changing */
export function policyIteration(
	g: Gridworld,
	evalSweeps = 50
): { U: Utilities; policy: Policy; steps: MdpStep[] } {
	let pi: Policy = Object.fromEntries(states(g).map((s) => [s, isTerminal(g, s) ? null : 'Up']));
	let U: Utilities = Object.fromEntries(states(g).map((s) => [s, 0]));
	const steps: MdpStep[] = [
		{ caption: 'Start with the policy "always go Up".', U: { ...U }, policy: { ...pi } }
	];
	for (let round = 1; round <= 50; round++) {
		for (let k = 0; k < evalSweeps; k++) {
			const next: Utilities = {};
			for (const s of states(g))
				next[s] = isTerminal(g, s)
					? reward(g, s)
					: reward(g, s) + g.gamma * expected(g, U, s, pi[s]!);
			U = next;
		}
		steps.push({
			caption: `Round ${round}: policy evaluation gives the utilities of the current policy.`,
			U: { ...U },
			policy: { ...pi }
		});
		const improved = greedyPolicy(g, U);
		const changed = states(g).filter((s) => improved[s] !== pi[s]);
		pi = improved;
		steps.push({
			caption: changed.length
				? `Policy improvement changes the action in ${changed.length} square${changed.length > 1 ? 's' : ''}.`
				: 'Policy improvement changes nothing, so the policy is optimal.',
			U: { ...U },
			policy: { ...pi }
		});
		if (!changed.length) break;
	}
	return { U, policy: pi, steps };
}

export type QTable = Record<string, Record<Action, number>>;

export interface RlOptions {
	episodes: number;
	alpha: number;
	epsilon: number;
	rand: () => number;
	/** Record a snapshot every this many episodes */
	every?: number;
}

export interface RlStep extends Step {
	Q: QTable;
	U: Utilities;
	policy: Policy;
	episode: number;
	/** Total reward in the most recent episode */
	returnValue: number;
}

function sampleNext(g: Gridworld, s: string, a: Action, rand: () => number) {
	let x = rand();
	for (const o of transitions(g, s, a)) {
		if (x < o.p) return o.next;
		x -= o.p;
	}
	return s;
}

function chooseAction(Q: QTable, s: string, eps: number, rand: () => number): Action {
	if (rand() < eps) return ACTIONS[Math.floor(rand() * 4)];
	return ACTIONS.reduce((b, a) => (Q[s][a] > Q[s][b] ? a : b), ACTIONS[0]);
}

function summarise(g: Gridworld, Q: QTable): { U: Utilities; policy: Policy } {
	const U: Utilities = {};
	const policy: Policy = {};
	for (const s of states(g)) {
		if (isTerminal(g, s)) {
			U[s] = reward(g, s);
			policy[s] = null;
		} else {
			const best = ACTIONS.reduce((b, a) => (Q[s][a] > Q[s][b] ? a : b), ACTIONS[0]);
			U[s] = Q[s][best];
			policy[s] = best;
		}
	}
	return { U, policy };
}

/**
 * Temporal-difference control. Q-learning (off-policy) updates towards
 * r + γ max_a' Q(s', a'); SARSA (on-policy) updates towards r + γ Q(s', a'),
 * using the action a' it will actually take.
 */
export function tdControl(
	g: Gridworld,
	method: 'q-learning' | 'sarsa',
	o: RlOptions
): { Q: QTable; steps: RlStep[] } {
	const Q: QTable = Object.fromEntries(
		states(g).map((s) => [s, { Up: 0, Down: 0, Left: 0, Right: 0 }])
	);
	for (const [t, r] of Object.entries(g.terminals)) for (const a of ACTIONS) Q[t][a] = r;
	const every = o.every ?? Math.max(1, Math.floor(o.episodes / 50));
	const steps: RlStep[] = [];
	const snap = (episode: number, ret: number) => {
		const { U, policy } = summarise(g, Q);
		steps.push({
			caption: `After ${episode} episode${episode === 1 ? '' : 's'}, the greedy policy from the learned Q-values is shown. Last return: ${ret.toFixed(2)}.`,
			Q: JSON.parse(JSON.stringify(Q)) as QTable,
			U,
			policy,
			episode,
			returnValue: ret
		});
	};
	snap(0, 0);
	for (let ep = 1; ep <= o.episodes; ep++) {
		let s = g.start;
		let a = chooseAction(Q, s, o.epsilon, o.rand);
		let ret = 0;
		for (let t = 0; t < 200 && !isTerminal(g, s); t++) {
			const r = reward(g, s);
			ret += r;
			const s2 = sampleNext(g, s, a, o.rand);
			const a2 = chooseAction(Q, s2, o.epsilon, o.rand);
			const target = isTerminal(g, s2)
				? r + g.gamma * reward(g, s2)
				: r +
					g.gamma *
						(method === 'q-learning' ? Math.max(...ACTIONS.map((x) => Q[s2][x])) : Q[s2][a2]);
			Q[s][a] += o.alpha * (target - Q[s][a]);
			s = s2;
			a = a2;
		}
		if (isTerminal(g, s)) ret += reward(g, s);
		if (ep % every === 0 || ep === o.episodes) snap(ep, ret);
	}
	return { Q, steps };
}
