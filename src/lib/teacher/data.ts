/** PROTOTYPE ONLY. Made-up students, with progress in the same shape that the site saves. */
import { achievements, isClear } from '#lib/data/achievements';
import { topicPath, topics, topicsForUnit, units } from '#lib/data/nav';
import { labPath, labs } from '#lib/data/labs';
import { sitePages } from '#lib/data/sitePages';
import { games, type GameId } from '#lib/games/games';
import type { Attempt } from '#lib/stores/attempts.svelte';
import { toStudy, withAttempts, type Saved } from '#lib/stores/study.svelte';
import { COURSE_BATCH, type Batch } from '#lib/stores/session.svelte';
import { fold, type Progress } from './merge';

export const DAY = 864e5;
export const WEEKS = 12;
export const now = Date.now();

export interface Student {
	id: string; name: string; email: string; dept: string; section: string; batch: Batch;
	attempts: Attempt[]; study: Saved; stars: Partial<Record<GameId, number[]>>;
	/** The games that the student has played. How often is not counted. */
	plays: Partial<Record<GameId, true>>;
}

export const strengths: Record<string, number> = { 'CSE A': 62, 'CSE B': 60, 'CSE C': 58, 'IT A': 61, 'IT B': 57, 'CSBS A': 44 };
/** The section of the teacher who is signed in */
export const teacherSection = { dept: 'CSE', section: 'A' };

function random(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const first = 'Aarthi Abinaya Ajay Akash Akshaya Anand Arun Ashwin Bala Bharath Deepa Deepak Dhanush Divya Durga Gokul Gowri Hari Harini Indhu Jeeva Kabilan Kaviya Keerthana Kiran Lavanya Logesh Madhan Mahesh Manoj Meena Mohan Monisha Mukesh Naveen Nisha Nithya Pavithra Pooja Prakash Praveen Preethi Ragul Ramya Ravi Rithika Sandhya Sanjay Sneha Sowmya Sridhar Subash Suresh Swathi Tamil Varun Vidhya Vignesh Vishnu Yamuna'.split(' ');
const last = 'ABDGJKMNPRSTV';

/** How hard each topic is, so that the quiz results have a pattern */
const hard: Record<string, number> = {};
{
	const r = random(11);
	for (const t of topics) hard[t.id] = r() * 0.28;
	for (const id of ['t13', 't14', 't23', 't29']) if (id in hard) hard[id] = 0.42;
}
const gamePull = [9, 7, 5, 6, 4, 3, 3, 2, 6, 5];
const pull = gamePull.reduce((a, b) => a + b, 0);

function award(study: Saved, stars: Student['stars'], at: number) {
	const recs = Object.entries(study.topics);
	const facts = {
		cleared: new Set(recs.filter(([, r]) => r.cleared).map(([id]) => id)),
		perfect: new Set(recs.filter(([, r]) => r.score === r.total).map(([id]) => id)),
		improved: new Set(recs.filter(([, r]) => r.improved).map(([id]) => id)),
		unitQuizzes: new Set(study.quizzes.filter((q) => q !== 'custom')),
		mixed: study.quizzes.includes('custom'),
		visited: new Set(study.visited),
		badges: games.filter((g) => stars[g.id]?.at(-1)).length,
		allBadges: games.length,
		pats: study.pats
	};
	for (const a of achievements) {
		if (study.earned[a.id]) continue;
		const [done, needed] = a.count(facts);
		if (done >= needed) study.earned[a.id] = at;
	}
}

export function simulate(seed: number, keen: number, able: number, quits = 0): Omit<Student, 'id' | 'name' | 'email' | 'dept' | 'section' | 'batch'> {
	const r = random(seed);
	let study = toStudy(null);
	const visited = new Set<string>(['/']);
	const attempts: Attempt[] = [], stars: Student['stars'] = {}, plays: Student['plays'] = {};
	const tries: Record<string, number> = {};
	let place = 0;
	const begin = WEEKS * 7 - 1 - Math.floor(r() * 21);
	for (let ago = begin; ago >= quits; ago--) {
		const day = new Date(now - ago * DAY).getDay();
		const busy = ago < 8 || (ago > 38 && ago < 46) ? 1.5 : 1; // before the internal tests
		if (r() > keen * (day === 0 ? 0.25 : 0.42) * busy) continue;
		const at = now - ago * DAY - Math.floor(r() * 5 * 36e5) - 6e5;
		const taught = Math.ceil(((WEEKS * 7 - ago) / (WEEKS * 7)) * topics.length * 0.95);
		for (let k = 0; k < 1 + r() * 2.5; k++) {
			if (place < taught && r() < 0.75) {
				const t = topics[place++];
				visited.add(`/unit-${t.unit}`); visited.add(topicPath(t));
			} else if (r() < 0.5) visited.add(sitePages[Math.floor(r() ** 1.6 * sitePages.length)].path);
			else if (r() < 0.5) {
				// A lab comes after its topics, and some are more popular
				const open = labs.filter((l) => l.topics.every((id) => topics.findIndex((t) => t.id === id) < place));
				if (open.length) visited.add(labPath(open[Math.floor(r() ** 1.7 * open.length)]));
			} else visited.add(['/quiz', '/revision', '/games', '/labs', '/progress', '/questions'][Math.floor(r() * 6)]);
		}
		for (let k = 0; k < 2; k++) {
			const open = topics.slice(0, place).filter((t) => !study.topics[t.id]?.cleared);
			if (!open.length || r() > 0.35 + keen * 0.4) continue;
			const t = open[Math.floor(r() * open.length)];
			const total = 6, n = (tries[t.id] = (tries[t.id] ?? 0) + 1);
			const p = Math.min(0.97, able - hard[t.id] + (n - 1) * 0.1);
			const score = Array.from({ length: total }, () => r() < p).filter(Boolean).length;
			attempts.unshift({ quiz: t.id, score, total, at: at + k * 9e5 });
		}
		for (const u of units) {
			const ids = topicsForUnit(u.number).map((t) => t.id);
			if (ids.filter((id) => study.topics[id]?.cleared).length < ids.length * 0.6 || study.quizzes.includes(u.slug) || r() > 0.2) continue;
			const score = Array.from({ length: 15 }, () => r() < able - 0.06).filter(Boolean).length;
			visited.add(`/quiz/${u.slug}`);
			attempts.unshift({ quiz: u.slug, score, total: 15, at: at + 2e6 });
		}
		if (r() < 0.24) {
			let x = r() * pull, i = 0;
			while ((x -= gamePull[i]) > 0) i++;
			const g = games[i], list = (stars[g.id] ??= g.levels!.map(() => 0));
			plays[g.id] = true;
			visited.add('/games'); visited.add(`/games/${g.id}`);
			for (let l = list.findIndex((s) => !s); l >= 0 && l < list.length && r() < able; l++) list[l] = 1 + Math.floor(r() * 3);
		}
		if (r() < 0.05) study.pats += 3 + Math.floor(r() * 12);
		study = withAttempts({ ...study, visited: [...visited] }, attempts.filter((a) => a.at >= at));
		award(study, stars, at + 3e6);
	}
	return { study, attempts, stars, plays };
}

let made: Student[] | undefined;
export function madeUp(): Student[] {
	if (made) return made;
	const r = random(2027);
	made = [];
	const names = new Set(['Karthik S', 'Anitha R']);
	const share: Record<string, number> = { 'CSE A': 0.9, 'CSE B': 0.78, 'CSE C': 0.66, 'IT A': 0.74, 'IT B': 0.58, 'CSBS A': 0.82 };
	for (const [group, strength] of Object.entries(strengths)) {
		const [dept, section] = group.split(' ');
		for (let i = 0; i < Math.round(strength * share[group]); i++) {
			let name;
			do name = `${first[Math.floor(r() * first.length)]} ${last[Math.floor(r() * last.length)]}`; while (names.has(name));
			names.add(name);
			const quits = r() < 0.17 ? 15 + Math.floor(r() * 45) : 0;
			const seed = Math.floor(r() * 1e9);
			made.push({
				id: name, name, email: `${name.toLowerCase().replace(' ', '.')}@kiot.ac.in`, dept, section, batch: COURSE_BATCH,
				...simulate(seed, 0.2 + r() * 0.8, 0.66 + r() * 0.32, quits)
			});
		}
	}
	// A few seniors, who try the site first
	for (const [batch, dept, section, n] of [[2024, 'CSE', 'A', 7], [2024, 'CSE', 'B', 4], [2024, 'IT', 'A', 3], [2023, 'CSE', 'A', 5], [2023, 'CSBS', 'A', 2]] as const)
		for (let i = 0; i < n; i++) {
			let name;
			do name = `${first[Math.floor(r() * first.length)]} ${last[Math.floor(r() * last.length)]}`; while (names.has(name));
			names.add(name);
			made.push({ id: name, name, email: `${name.toLowerCase().replace(' ', '.')}@kiot.ac.in`, dept, section, batch, ...simulate(Math.floor(r() * 1e9), 0.3 + r() * 0.6, 0.72 + r() * 0.26) });
		}
	return made;
}

/** The progress of the sample student who has signed in before */
export const sampleProgress = (): Progress => {
	const s = simulate(77, 0.75, 0.86);
	return fold({ study: s.study, attempts: s.attempts, games: { stars: s.stars } });
};

/** A student who signed in in this prototype */
export const fromProgress = (u: { name: string; email: string; dept?: string; section?: string; batch?: Batch }, p: Progress): Student => ({
	id: u.name, name: u.name, email: u.email, dept: u.dept!, section: u.section!, batch: u.batch ?? COURSE_BATCH,
	attempts: p.attempts, study: p.study, stars: p.games.stars,
	plays: Object.fromEntries(Object.entries(p.games.stars).filter(([, l]) => l!.some(Boolean)).map(([id]) => [id, true]))
});

// ---- What the dashboard works out ----
export const groupOf = (s: Student) => `${s.dept} ${s.section}`;
/** Days since the last quiz. Visits are not tracked. The attempts are newest first. */
export const lastQuiz = (s: Student) => (s.attempts.length ? Math.max(0, Math.floor((now - s.attempts[0].at) / DAY)) : 999);
export const isQuiet = (s: Student) => lastQuiz(s) >= 14;
export const clearedCount = (s: Student) => Object.values(s.study.topics).filter((t) => t.cleared).length;
export const earnedCount = (s: Student) => Object.keys(s.study.earned).length;
export const mean = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
/** The average of the best score in each topic quiz, from 0 to 1 */
export const averageBest = (s: Student) => {
	const t = Object.values(s.study.topics);
	return t.length ? mean(t.map((x) => x.score / x.total)) : undefined;
};
export { ENOUGH_TOPICS, topicStrength } from '#lib/data/strength';

/** The share of right answers in every topic quiz, from 0 to 1 */
export const averageAll = (s: Student) => {
	const tries = s.attempts.filter((a) => s.study.topics[a.quiz]);
	return tries.length ? tries.reduce((n, a) => n + a.score, 0) / tries.reduce((n, a) => n + a.total, 0) : 0;
};
/** Topics that two or more attempts have not cleared */
export const stuckOn = (s: Student) =>
	topics.filter((t) => s.study.topics[t.id] && !s.study.topics[t.id].cleared && s.attempts.filter((a) => a.quiz === t.id).length > 1);
/** Took a few quizzes, and about half of the answers are wrong, or three topics do not clear */
export const isStruggling = (s: Student) => Object.keys(s.study.topics).length >= 3 && (averageAll(s) < 0.55 || stuckOn(s).length >= 3);
/** An average best score of 85% or more, on more topics than most of the group */
export const isTop = (s: Student, usual: number) => clearedCount(s) >= Math.max(3, usual) && (averageBest(s) ?? 0) >= 0.85;
export const ago = (days: number) => (days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : days > 900 ? 'No quiz yet' : `${days} days ago`);
export const pct = (x: number | undefined) => (x === undefined ? '–' : `${Math.round(x * 100)}%`);
export { isClear };

