/** The four levels of Stick Detective. levels.test.ts checks every number with the Bayes' rule code of the topic page. */
import type { Clue, Lesson, Puzzle } from '../types';
import type { Case, Trial } from './rules';

export const clueText: Record<Clue, { has: string; not: string; look: string }> = {
	crumbs: { has: 'has crumbs', not: 'has no crumbs', look: 'Look for crumbs' },
	oil: { has: 'has oily fingers', not: 'has clean fingers', look: 'Look at the fingers' },
	fever: { has: 'tests positive', not: 'tests negative', look: 'Do the test' },
	samosa: { has: 'has a samosa', not: 'has no samosa', look: 'Look in the bag' }
};

export interface Question {
	/** Which case of the level, and how many of its clues are known */
	one: Case;
	clues: number;
	text: string;
	/** Said after a wrong guess */
	hint: string;
}

interface Common {
	/** What the marked students did: "guilty" or "ill" */
	word: string;
	why: string;
	lost: string;
	lesson: Lesson;
	puzzles: Puzzle[];
}
export type Level = Common & ({ questions: Question[] } | { trial: Trial; brief: string });

const topic = '/unit-2/probability-bayes-rule';

const crumbs: Case = {
	size: 100,
	guilty: 10,
	findings: [{ clue: 'crumbs', guilty: 9, others: 18, found: true }]
};
const hungry: Case = {
	size: 100,
	guilty: 40,
	findings: [{ clue: 'crumbs', guilty: 36, others: 12, found: true }]
};
const twoClues: Case = {
	size: 100,
	guilty: 20,
	findings: [
		{ clue: 'crumbs', guilty: 18, others: 12, found: true },
		{ clue: 'oil', guilty: 12, others: 4, found: true }
	]
};
const rare: Case = {
	size: 1000,
	guilty: 10,
	findings: [{ clue: 'fever', guilty: 9, others: 99, found: true }]
};
const ward: Case = {
	size: 1000,
	guilty: 500,
	findings: [{ clue: 'fever', guilty: 450, others: 50, found: true }]
};

export const levels: Level[] = [
	{
		word: 'guilty',
		questions: [
			{
				one: crumbs,
				clues: 1,
				text: 'Someone took the last samosa. 10 of 100 students are guilty. Crumbs are on 9 of these 10, and on 18 of the other 90. This student has crumbs. How likely is it that they are guilty?',
				hint: 'Only 9 guilty students and 18 others have crumbs.'
			},
			{
				one: hungry,
				clues: 1,
				text: 'The next day, 40 of 100 students are guilty. Crumbs are on 36 of these 40, and on 12 of the other 60. This student has crumbs. How likely is it that they are guilty?',
				hint: 'Only 36 guilty students and 12 others have crumbs.'
			}
		],
		why: 'You counted only the students who match the clue. Then you asked what part of them is guilty. This is Bayes’ rule.',
		lost: 'Most guilty students have crumbs, but many innocent ones have crumbs too. First count everyone with crumbs. Then find the part that is guilty.',
		lesson: { path: `${topic}#bayes-rule`, title: 'Bayes’ rule' },
		puzzles: [
			{
				question:
					'On the first day, P(guilty) = 0.1, P(crumbs | guilty) = 0.9 and P(crumbs) = 0.27. What is P(guilty | crumbs)?',
				options: ['0.9 × 0.1 ÷ 0.27', '0.9 × 0.27 ÷ 0.1', '0.1 × 0.27 ÷ 0.9', '0.9 ÷ 0.1'],
				answer: 0,
				why: 'Bayes’ rule is likelihood × prior ÷ evidence. 0.9 × 0.1 ÷ 0.27 = 0.33, the same as 9 ÷ 27.'
			},
			{
				question:
					'Crumbs were on 90% of the guilty students on both days. Why is the answer higher on the second day?',
				options: [
					'The prior is higher: more students were guilty',
					'The likelihood is higher',
					'More students were in the crowd',
					'The clue was more reliable for guilty students'
				],
				answer: 0,
				why: 'The prior rose from 10% to 40%. A higher prior gives a higher posterior.'
			}
		]
	},
	{
		word: 'guilty',
		questions: [
			{
				one: twoClues,
				clues: 1,
				text: '20 of 100 students are guilty. Crumbs are on 18 of these 20, and on 12 of the other 80. This student has crumbs. How likely is it that they are guilty?',
				hint: 'Only 18 guilty students and 12 others have crumbs.'
			},
			{
				one: twoClues,
				clues: 2,
				text: 'Now look at the 30 students with crumbs. Oily fingers are on 12 of the 18 guilty ones, and on 4 of the 12 others. This student has oily fingers too. How likely is it now?',
				hint: 'Only 12 guilty students and 4 others have both clues.'
			}
		],
		why: 'The first clue moved the probability from 20% to 60%. The second clue started from 60%, and moved it to 75%.',
		lost: 'Each clue makes the crowd smaller. Count only the students who match all the clues so far, and find the part that is guilty.',
		lesson: { path: `${topic}#key-terms`, title: 'Prior and posterior' },
		puzzles: [
			{
				question: 'The crumbs gave a posterior of 60%. What is the prior for the second clue?',
				options: ['60%', '20%', '75%', '50%'],
				answer: 0,
				why: 'When new evidence comes, the last posterior is the new prior.'
			},
			{
				question:
					'For the second clue, the prior is 0.6, P(oil | guilty) = 12 ÷ 18 and P(oil | innocent) = 4 ÷ 12. Which is P(oil)?',
				options: [
					'0.6 × 12 ÷ 18 + 0.4 × 4 ÷ 12',
					'0.6 × 12 ÷ 18',
					'12 ÷ 18 + 4 ÷ 12',
					'0.4 × 12 ÷ 18 + 0.6 × 4 ÷ 12'
				],
				answer: 0,
				why: 'The evidence adds both cases: guilty with oil, and innocent with oil. It is 0.4 + 0.13 = 0.53, which is 16 of 30.'
			}
		]
	},
	{
		word: 'ill',
		questions: [
			{
				one: rare,
				clues: 1,
				text: 'A rare fever: 10 of 1,000 students are ill. The test is positive for 9 of these 10, and for 99 of the 990 healthy ones. This student tests positive. How likely is it that they are ill?',
				hint: 'Only 9 ill students and 99 healthy ones test positive.'
			},
			{
				one: ward,
				clues: 1,
				text: 'The same test, in a hospital where 500 of 1,000 people are ill. It is positive for 450 of the ill people, and for 50 of the healthy ones. This person tests positive. How likely is it that they are ill?',
				hint: 'Only 450 ill people and 50 healthy ones test positive.'
			}
		],
		why: 'The test was the same, but the answer was 8.3% for a rare illness and 90% in the hospital. The prior makes the difference.',
		lost: 'When an illness is rare, most positive tests come from healthy people, because there are so many of them. Count all the positive tests first.',
		lesson: { path: `${topic}#cause-and-effect`, title: 'Cause and effect' },
		puzzles: [
			{
				question:
					'The test finds 90% of the ill students. Why is a positive test for the rare fever right only 8.3% of the time?',
				options: [
					'Healthy students are many, so they give most of the positive tests',
					'The test misses most ill students',
					'The crowd is too small',
					'The test is always wrong'
				],
				answer: 0,
				why: '10% of 990 healthy students is 99 positive tests. Only 9 positive tests come from ill students.'
			},
			{
				question: 'Which number says how often the test is positive when a person is ill?',
				options: ['P(positive | ill)', 'P(ill | positive)', 'P(ill)', 'P(positive)'],
				answer: 0,
				why: 'P(positive | ill) is the likelihood, 90%. P(ill | positive) is the posterior, which you had to find.'
			}
		]
	},
	{
		word: 'guilty',
		brief:
			'A right accusation gives 10 points and a wrong one costs 30, so accuse only from 75%. Score 20 points to win.',
		trial: {
			coins: 6,
			target: 20,
			suspects: [
				{ ...twoClues, name: 'Arun', took: true },
				{
					name: 'Meena',
					took: true,
					size: 100,
					guilty: 50,
					findings: [{ clue: 'crumbs', guilty: 45, others: 5, found: true }]
				},
				{
					name: 'Kabir',
					took: false,
					size: 100,
					guilty: 20,
					findings: [
						{ clue: 'crumbs', guilty: 18, others: 12, found: true },
						{ clue: 'oil', guilty: 12, others: 4, found: false }
					]
				},
				{
					name: 'Divya',
					took: false,
					size: 100,
					guilty: 10,
					findings: [
						{ clue: 'crumbs', guilty: 9, others: 18, found: true },
						{ clue: 'oil', guilty: 6, others: 6, found: true }
					]
				}
			]
		},
		why: 'You used the probability and the cost of a mistake together. You bought clues only where they could change your decision.',
		lost: 'You closed every case, but you did not score enough. Buy clues when the probability can still reach 75%, and then accuse.',
		lesson: {
			path: `${topic}#using-bayes-rule-to-make-decisions`,
			title: 'Using Bayes’ rule to make decisions'
		},
		puzzles: [
			{
				question:
					'You are 75% sure. What do you win on average if you accuse? A right accusation gives 10, and a wrong one costs 30.',
				options: ['0 points', '7.5 points', '10 points', '20 points'],
				answer: 0,
				why: '0.75 × 10 − 0.25 × 30 = 7.5 − 7.5 = 0. Above 75%, accusing wins points on average.'
			},
			{
				question: 'A wrong accusation now costs only 10 points. When should you accuse?',
				options: ['From 50%', 'From 75%', 'From 90%', 'Never'],
				answer: 0,
				why: 'At 50%, 0.5 × 10 − 0.5 × 10 = 0. When a mistake costs less, you can be less sure.'
			}
		]
	}
];
