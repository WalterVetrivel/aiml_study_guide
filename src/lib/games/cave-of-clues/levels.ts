/** The five caves of Cave of Clues. The level tests prove that logic alone is enough to finish each one. */
import type { Lesson, Puzzle } from '../types';
import type { Cave } from './rules';

export interface Level {
	brief: string;
	cave: Cave;
	/** Lamp light, in minutes. A step costs 1. */
	light: number;
	/** The student also puts a warning board at every pit */
	boards?: boolean;
	/** The student sees every cave that fits the clues */
	caves?: boolean;
	why: string;
	lost: string;
	lesson: Lesson;
	puzzles: Puzzle[];
}

const topic = '/unit-2/propositional-logic';

export const levels: Level[] = [
	{
		brief:
			'Walk to the gem. Some dark rooms have a pit, and you feel a breeze in every room next to a pit. P6 means "room 6 has a pit".',
		cave: { cols: 4, rows: 3, start: 9, gem: 4, pits: [7, 12] },
		light: 11,
		why: 'A pit always makes a breeze in the rooms next to it. No breeze means no pit there, so you walked past the quiet rooms. This is modus tollens.',
		lost: 'Look for the rooms with no breeze. Every room next to them is safe. If you feel a breeze, go back and try another side.',
		lesson: { path: `${topic}#inference-rules`, title: 'Inference rules' },
		puzzles: [
			{
				question: 'If room 6 has a pit, room 5 has a breeze. Room 5 has no breeze. What follows?',
				options: [
					'Room 6 has no pit',
					'Room 6 has a pit',
					'Room 5 has a pit',
					'Nothing follows from this'
				],
				answer: 0,
				why: 'From P → Q and ¬Q, we conclude ¬P. This rule is modus tollens.'
			}
		]
	},
	{
		brief:
			'This cave has 3 pits. Find the gem, and put a warning board at every pit. Tap a dark room to say what it has.',
		cave: { cols: 4, rows: 3, start: 9, gem: 4, pits: [7, 8, 11], counted: true },
		light: 16,
		boards: true,
		why: 'A breeze gave you a list, such as P2 ∨ P7. When you knew that every other room on the list was safe, only one room was left.',
		lost: 'A breeze means that at least one dark room next to it has a pit. Visit the safe ones first. When only one room is left, the pit is there.',
		lesson: { path: `${topic}#logical-connectives`, title: 'Logical connectives' },
		puzzles: [
			{
				question: 'You know P2 ∨ P7, and you know ¬P2. What follows?',
				options: ['P7', '¬P7', 'P2 ∧ P7', 'Nothing follows from this'],
				answer: 0,
				why: 'P2 ∨ P7 says that at least one of them is true. P2 is false, so P7 must be true.'
			},
			{
				question: 'You know only P2 ∨ P7. Which one of these is possible?',
				options: [
					'Both rooms have a pit',
					'No room has a pit',
					'Room 2 is certainly safe',
					'Room 7 is certainly safe'
				],
				answer: 0,
				why: '∨ is true when one side is true, and also when both sides are true.'
			}
		]
	},
	{
		brief:
			'An old explorer wrote notes on the walls, and every note is true. The breezes alone are not enough here, so use the notes too.',
		cave: {
			cols: 4,
			rows: 3,
			start: 9,
			gem: 4,
			pits: [2, 8, 11, 12],
			notes: { 7: 'P3 → ¬P2', 10: 'P2 → ¬P7' }
		},
		light: 14,
		why: 'You proved P2 first. Then P2 → ¬P7 gave you room 7 by modus ponens, and P3 → ¬P2 gave you room 3 by modus tollens.',
		lost: 'A note with an arrow needs one more fact. Find out which room has a pit, and then read the notes again.',
		lesson: { path: `${topic}#inference-rules`, title: 'Inference rules' },
		puzzles: [
			{
				question: 'The note says P2 → ¬P7, and you know P2. Which rule gives you ¬P7?',
				options: ['Modus ponens', 'Modus tollens', 'Double negation', "De Morgan's law"],
				answer: 0,
				why: 'Modus ponens: from P → Q and P, we conclude Q.'
			},
			{
				question: 'The note says P5 → P8, and you know P8. What can you say about room 5?',
				options: [
					'Nothing, because P5 can be true or false',
					'Room 5 has a pit',
					'Room 5 is safe',
					'The note is false'
				],
				answer: 0,
				why: 'P5 → P8 does not tell us what happens when P8 is true. Room 8 can have a pit for another reason.'
			}
		]
	},
	{
		brief:
			'A hungry monster sleeps in one room. The rooms next to it smell. You have one samosa: throw it into the right room, and the monster lets you pass.',
		cave: { cols: 4, rows: 3, start: 9, gem: 4, pits: [7, 12], monster: 1 },
		light: 13,
		why: 'Room 5 smelled, so M1 ∨ M6 was true. Room 10 had no smell, so M6 was false. Only room 1 was left for the monster.',
		lost: 'Smell two different rooms before you throw. No smell in a room means that the monster is not next to it. A breeze works the same way for pits.',
		lesson: { path: `${topic}#properties-of-operators`, title: "De Morgan's laws" },
		puzzles: [
			{
				question: 'Room 10 has no smell: ¬(M6 ∨ M11). What is this the same as?',
				options: ['¬M6 ∧ ¬M11', '¬M6 ∨ ¬M11', 'M6 ∧ M11', 'M6 → M11'],
				answer: 0,
				why: "This is De Morgan's law. When we move ¬ inside the brackets, ∨ becomes ∧."
			},
			{
				question: 'Room 5 smells and has no breeze. Which rooms next to it can have a pit?',
				options: ['None of them', 'All of them', 'Only the room of the monster', 'We cannot know'],
				answer: 0,
				why: 'A smell is about the monster, and a breeze is about pits. No breeze means no pit next to room 5.'
			}
		]
	},
	{
		brief:
			'This cave has exactly 3 pits. When only a few caves fit your clues, you see all of them. A room is safe if it is safe in every one.',
		cave: { cols: 5, rows: 3, start: 11, gem: 10, pits: [1, 2, 9], counted: true },
		light: 16,
		caves: true,
		why: 'You looked at every cave that fits the clues. A room that is safe in all of them is safe for certain. We write this as KB ⊨ ¬P15, and it is called entailment.',
		lost: 'Look at the small maps. If a room has a pit in even one of them, you cannot be sure about it. Walk to more safe rooms, and fewer maps stay.',
		lesson: {
			path: `${topic}#checking-an-inference-with-a-truth-table`,
			title: 'Checking an inference with a truth table'
		},
		puzzles: [
			{
				question: 'Three caves fit the clues. Room 8 has a pit in one of them. What do you know?',
				options: [
					'Room 8 may have a pit, so you cannot be sure',
					'Room 8 is safe, because 2 of 3 caves say so',
					'Room 8 has a pit',
					'The clues are wrong'
				],
				answer: 0,
				why: 'Entailment needs every case. One cave with a pit in room 8 is enough to stop the proof.'
			},
			{
				question: 'When does the knowledge base entail ¬P15?',
				options: [
					'When ¬P15 is true in every row where the knowledge base is true',
					'When ¬P15 is true in most rows',
					'When ¬P15 is true in at least one row',
					'When the truth table has 15 rows'
				],
				answer: 0,
				why: 'KB ⊨ α means that α is true in every row where the knowledge base is true.'
			}
		]
	}
];
