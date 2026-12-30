/** The five levels of Orchard Duel. levels.test.ts checks them with the minimax and alpha-beta code of the topic page. */
import type { GameNode } from '#lib/engines/games/gameTree';
import type { Lesson, Puzzle } from '../types';
import { grow } from './rules';

interface Common {
	brief: string;
	trees: GameNode[];
	why: string;
	/** Why the level was lost, and what to do */
	lost: string;
	lesson: Lesson;
	puzzles: [Puzzle, Puzzle];
}

/** The student climbs against the robot */
export interface Climb extends Common {
	kind: 'climb';
}

/** The student searches the trees, and cuts what cannot matter */
export interface Saw extends Common {
	kind: 'saw';
	minutes: number;
	/** Alpha and beta are on the screen */
	bounds?: boolean;
	/** A quick estimate of each big branch. The student uses it to choose their order. */
	guesses?: Record<string, number>[];
}

export type Level = Climb | Saw;

const topic = '/unit-1/adversarial-search';

export const levels: Level[] = [
	{
		kind: 'climb',
		brief:
			'Each branch end has 10 mangoes. The number is how many you get, and the robot gets the rest. You choose a branch, and then the robot chooses its end. Get more mangoes than the robot.',
		trees: [
			grow([
				[3, 9],
				[6, 7],
				[2, 10]
			]),
			grow([
				[5, 8, 9],
				[1, 10, 7],
				[4, 6, 10]
			]),
			grow([
				[2, 9, 10],
				[6, 8, 7],
				[5, 9, 8]
			])
		],
		why: 'You looked at the smallest number on each branch, because the robot will choose it. Then you took the branch with the largest of these. This is minimax.',
		lost: 'A branch with a 10 looks good, but the robot will never give you the 10. Find the smallest number on each branch. Then choose the branch where this number is largest.',
		lesson: { path: `${topic}#optimal-decisions-the-minimax-algorithm`, title: 'Minimax' },
		puzzles: [
			{
				question:
					'The ends of a branch are 4, 9 and 7, and the robot chooses. What is it worth to you?',
				options: ['4', '9', '7', '20'],
				answer: 0,
				why: 'The robot is MIN. It takes the end with the smallest number for you, which is 4.'
			},
			{
				question: 'Who is MAX in this game, and what does MAX want?',
				options: [
					'You are MAX, and you want the largest number',
					'The robot is MAX, and it wants the largest number',
					'You are MAX, and you want the smallest number',
					'Both are MAX, because both want mangoes'
				],
				answer: 0,
				why: 'The numbers are your mangoes. You want them to be large, and the robot (MIN) wants them to be small.'
			}
		]
	},
	{
		kind: 'climb',
		brief:
			'These trees are taller. You choose, then the robot chooses, and then you choose the end. Start at the top and work down to the trunk.',
		trees: [
			grow([
				[
					[7, 3],
					[6, 9]
				],
				[
					[2, 10],
					[4, 5]
				]
			]),
			grow([
				[
					[1, 4],
					[10, 9]
				],
				[
					[6, 3],
					[5, 8]
				]
			]),
			grow([
				[
					[9, 5],
					[2, 3]
				],
				[
					[5, 1],
					[4, 6]
				]
			])
		],
		why: 'You started at the branch ends and passed the values down: the largest where you choose, and the smallest where the robot chooses. At the trunk, you knew the best move.',
		lost: 'Work from the ends down to the trunk. Where you choose, write the largest number. Where the robot chooses, write the smallest. Then compare the two big branches.',
		lesson: { path: `${topic}#algorithm`, title: 'The minimax algorithm' },
		puzzles: [
			{
				question:
					'You choose last. The robot can send you to a branch with 2 and 8, or to a branch with 5 and 6. Which will it choose?',
				options: [
					'The branch with 5 and 6',
					'The branch with 2 and 8',
					'Any of them, because both have the same sum',
					'The branch with the smallest number, 2'
				],
				answer: 0,
				why: 'You would take 8 from the first branch and 6 from the second. The robot wants the smaller of these, which is 6.'
			},
			{
				question: 'What does minimax expect the robot to do?',
				options: [
					'Play in the best way',
					'Make mistakes',
					'Choose at random',
					'Copy your last move'
				],
				answer: 0,
				why: 'Minimax plans for the best opponent. If the robot plays badly, you get the same number or more.'
			}
		]
	},
	{
		kind: 'saw',
		brief:
			'The ends are hidden now. It takes 1 minute to check an end, and there is no time to check them all. Cut the branches that cannot change the answer. A wrong cut costs 2 minutes.',
		bounds: true,
		minutes: 16,
		trees: [
			grow([
				[3, 10, 8],
				[2, 4, 6],
				[9, 5, 2]
			]),
			grow([
				[6, 8, 7],
				[9, 4, 10],
				[3, 10, 9]
			])
		],
		why: 'You kept α, the best number that you already have. When the robot could hold a branch to that number or less, you cut the rest of it. This is alpha-beta pruning.',
		lost: 'Compare α and β before each check. When α is equal to β or larger, the rest of the branch cannot help you, so cut it. When α is smaller, you must go on.',
		lesson: { path: `${topic}#alpha-beta-pruning`, title: 'Alpha-beta pruning' },
		puzzles: [
			{
				question:
					'Branch A is worth 6 to you. The first end of branch B is 4, and the robot chooses there. Why can you cut the rest of B?',
				options: [
					'B is worth 4 or less, and you already have 6',
					'B is worth 4 or more',
					'The other ends of B are smaller than 4',
					'The robot does not want B'
				],
				answer: 0,
				why: 'The robot can always take the 4. So B can never beat the 6 of A, and the other ends do not matter.'
			},
			{
				question: 'How does alpha-beta pruning change the answer of minimax?',
				options: [
					'It gives the same answer in less time',
					'It gives a better answer',
					'It gives a close answer in less time',
					'It gives a worse answer when it cuts many branches'
				],
				answer: 0,
				why: 'It cuts only the branches that cannot change the decision. So the answer is always the same.'
			}
		]
	},
	{
		kind: 'saw',
		brief:
			'Now you choose at the trunk and again near the ends, so both players can cause a cut. Each triangle shows its best number so far. Work out α and β from them.',
		minutes: 15,
		trees: [
			grow([
				[
					[2, 3],
					[5, 9]
				],
				[
					[0, 1],
					[7, 5]
				]
			]),
			grow([
				[
					[5, 8],
					[3, 4]
				],
				[
					[9, 6],
					[7, 10]
				]
			])
		],
		why: 'You used both numbers. α is the best that you already have, and β is the best that the robot already has. When they meet, the branch is finished.',
		lost: 'α is the best number at your triangles on the way to the trunk. β is the best at the robot’s triangles. Cut only when α is equal to β or larger.',
		lesson: { path: `${topic}#alpha-and-beta`, title: 'Alpha and beta' },
		puzzles: [
			{
				question:
					'The robot already has a branch worth 3 to you. In its next branch you choose, and the first end is 5. What now?',
				options: [
					'Cut: the robot will not go where you get 5 or more',
					'Check on: the next end can be 9',
					'Check on: 5 is better than 3',
					'Cut the branch that is worth 3'
				],
				answer: 0,
				why: 'Here α = 5 and β = 3. You would take 5 or more, so the robot stays with the branch that is worth 3.'
			},
			{
				question: 'Where do α and β start, before anything is checked?',
				options: ['α = −∞ and β = +∞', 'α = +∞ and β = −∞', 'α = 0 and β = 0', 'α = 0 and β = 10'],
				answer: 0,
				why: 'At first, you have nothing, and the robot has nothing. So each one starts at the worst possible number.'
			}
		]
	},
	{
		kind: 'saw',
		brief:
			'You have little time, but you can choose which big branch to search first. You can also see a quick guess of what each one is worth. Choose an order that lets you cut the most.',
		minutes: 12,
		trees: [
			grow([
				[2, 9, 8],
				[4, 6, 10],
				[7, 8, 9]
			]),
			grow([
				[3, 10, 9],
				[6, 7, 8],
				[5, 9, 7]
			])
		],
		guesses: [
			{ A: 3, B: 5, C: 8 },
			{ A: 4, B: 7, C: 6 }
		],
		why: 'You searched the best branch first, so α was high from the start. Then one check was enough to cut each of the other branches.',
		lost: 'Search the branch with the highest guess first. It gives you a high α early, and then the weaker branches are cut after one check.',
		lesson: { path: `${topic}#move-ordering`, title: 'Move ordering' },
		puzzles: [
			{
				question: 'Which order lets alpha-beta cut the most branches?',
				options: [
					'The best moves first',
					'The worst moves first',
					'The moves from left to right',
					'The order never matters'
				],
				answer: 0,
				why: 'A good first move gives a high α. Then the weaker moves are cut early.'
			},
			{
				question:
					'With the best order, the time falls from O(bᵐ) to O(bᵐᐟ²). What can the computer do with the same time?',
				options: [
					'Search twice as deep',
					'Search half as deep',
					'Search two more levels',
					'Find a better answer at the same depth'
				],
				answer: 0,
				why: 'Half of the exponent means that twice the depth takes the same time.'
			}
		]
	}
];
