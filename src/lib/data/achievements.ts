/**
 * The achievements, in the order of the progress page. Each one says how far the
 * reader is, from what this browser has saved. stores/study.svelte.ts gives them out.
 */
import type { Component } from 'svelte';
import {
	Award,
	Bot,
	Boxes,
	CheckCheck,
	Compass,
	Dices,
	FlaskConical,
	Footprints,
	Gamepad2,
	GraduationCap,
	Heart,
	HeartHandshake,
	Lightbulb,
	Mountain,
	RefreshCw,
	ScrollText,
	Shuffle,
	Star,
	Target,
	Trees,
	Zap
} from '@lucide/svelte';
import { labPath, labs } from './labs';
import { topics, topicsForUnit, units } from './nav';
import { sitePages } from './sitePages';

/** The share of right answers that clears a quiz: 4 out of 5 */
export const toClear = (questions: number) => Math.ceil((questions * 4) / 5);
export const isClear = (score: number, total: number) => score >= toClear(total);

/** What the achievements look at */
export interface Facts {
	/** Ids of the topics whose quiz is cleared */
	cleared: ReadonlySet<string>;
	/** Ids of the topics with every answer right in one attempt */
	perfect: ReadonlySet<string>;
	/** Ids of the topics cleared after a lower score */
	improved: ReadonlySet<string>;
	/** Slugs of the units whose unit quiz is cleared */
	unitQuizzes: ReadonlySet<string>;
	/** A custom quiz with questions from every unit is cleared */
	mixed: boolean;
	visited: ReadonlySet<string>;
	/** Game badges won, and how many there are */
	badges: number;
	allBadges: number;
	/** Taps on the mascot */
	pats: number;
}

export type AchievementGroup = 'Topics' | 'Quizzes' | 'Exploring' | 'Hidden';

export interface Achievement {
	id: string;
	title: string;
	/** How to get it */
	how: string;
	group: AchievementGroup;
	icon: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
	/** How many are done, and how many are needed */
	count: (facts: Facts) => [done: number, needed: number];
}

const countIn = (list: string[], done: ReadonlySet<string>): [number, number] => [
	list.filter((item) => done.has(item)).length,
	list.length
];
const upTo = (done: number, needed: number): [number, number] => [Math.min(done, needed), needed];

const unitAwards: [title: string, icon: Achievement['icon']][] = [
	['Search party', Compass],
	['Sound reasoning', Lightbulb],
	['Fast learner', Zap],
	['Well supervised', Target],
	['Strong ensemble', Trees]
];

const HALF = topics.length / 2;

export const achievements: Achievement[] = [
	{
		id: 'first-topic',
		title: 'First steps',
		how: 'Clear the quiz of one topic.',
		group: 'Topics',
		icon: Footprints,
		count: (f) => upTo(f.cleared.size, 1)
	},
	...units.map(({ id, number }, i): Achievement => {
		const ids = topicsForUnit(number).map((topic) => topic.id);
		return {
			id,
			title: unitAwards[i][0],
			how: `Clear every topic in Unit ${number}.`,
			group: 'Topics',
			icon: unitAwards[i][1],
			count: (f) => countIn(ids, f.cleared)
		};
	}),
	{
		id: 'half',
		title: 'Local maximum',
		how: `Clear ${HALF} topics from any units.`,
		group: 'Topics',
		icon: Mountain,
		count: (f) => upTo(f.cleared.size, HALF)
	},
	{
		id: 'all-topics',
		title: 'Global maximum',
		how: `Clear all ${topics.length} topics.`,
		group: 'Topics',
		icon: GraduationCap,
		count: (f) => upTo(f.cleared.size, topics.length)
	},
	{
		id: 'perfect',
		title: 'Zero loss',
		how: 'Get every answer right in a topic quiz.',
		group: 'Quizzes',
		icon: Star,
		count: (f) => upTo(f.perfect.size, 1)
	},
	{
		id: 'perfect-10',
		title: 'Perfect fit',
		how: 'Get every answer right in 10 different topic quizzes.',
		group: 'Quizzes',
		icon: Award,
		count: (f) => upTo(f.perfect.size, 10)
	},
	{
		id: 'improved',
		title: 'Learning rate',
		how: 'Clear a topic that you did not clear the first time.',
		group: 'Quizzes',
		icon: RefreshCw,
		count: (f) => upTo(f.improved.size, 1)
	},
	{
		id: 'unit-quiz',
		title: 'Held-out test',
		how: 'Clear the quiz of a whole unit.',
		group: 'Quizzes',
		icon: CheckCheck,
		count: (f) => upTo(f.unitQuizzes.size, 1)
	},
	{
		id: 'unit-quizzes',
		title: 'Five-fold validation',
		how: 'Clear the unit quizzes of all five units.',
		group: 'Quizzes',
		icon: Boxes,
		count: (f) => upTo(f.unitQuizzes.size, units.length)
	},
	{
		id: 'mixed',
		title: 'Shuffled data',
		how: 'Clear a custom quiz with questions from every unit.',
		group: 'Quizzes',
		icon: Shuffle,
		count: (f) => upTo(Number(f.mixed), 1)
	},
	{
		id: 'labs',
		title: 'Lab partner',
		how: 'Open every lab exercise.',
		group: 'Exploring',
		icon: FlaskConical,
		count: (f) => countIn(labs.map(labPath), f.visited)
	},
	{
		id: 'revision',
		title: 'Well revised',
		how: 'Open the revision sheet of every unit.',
		group: 'Exploring',
		icon: ScrollText,
		count: (f) =>
			countIn(
				units.map((unit) => `/revision/${unit.slug}`),
				f.visited
			)
	},
	{
		id: 'badge',
		title: 'Player one',
		how: 'Win the badge of a game.',
		group: 'Exploring',
		icon: Gamepad2,
		count: (f) => upTo(f.badges, 1)
	},
	{
		id: 'badges',
		title: 'Game theory',
		how: 'Win the badge of every game.',
		group: 'Exploring',
		icon: Dices,
		count: (f) => upTo(f.badges, f.allBadges)
	},
	{
		id: 'spotless',
		title: 'Spotless',
		how: 'You visited every page in this guide.',
		group: 'Hidden',
		icon: Bot,
		count: (f) =>
			countIn(
				sitePages.map(({ path }) => path),
				f.visited
			)
	},
	{
		id: 'pats',
		title: 'Good robot',
		how: 'You tapped Rob the Robot Vacuum 10 times.',
		group: 'Hidden',
		icon: Heart,
		count: (f) => upTo(f.pats, 10)
	},
	{
		id: 'pats-100',
		title: 'Positive reinforcement',
		how: 'You tapped Rob the Robot Vacuum 100 times.',
		group: 'Hidden',
		icon: HeartHandshake,
		count: (f) => upTo(f.pats, 100)
	}
];

export const achievementById = (id: string) => achievements.find((a) => a.id === id);
