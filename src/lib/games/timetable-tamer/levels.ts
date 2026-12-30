/** The five levels of Timetable Tamer. levels.test.ts checks them with the CSP code of the topic pages. */
import type { Lesson, Puzzle } from '../types';
import type { Board, Timetable } from './rules';

export interface Level {
	brief: string;
	board: Board;
	/** Every try takes one move, also a try that breaks a rule. Taking a class back is free. */
	moves: number;
	/** The fewest moves that can win */
	fewest: number;
	/** The classes come in the order of the board. Without this, the student chooses. */
	inOrder?: boolean;
	/** Each class shows how many places it has left, and the places that do not fit are crossed out */
	counts?: boolean;
	/** A full timetable with clashes. The student repairs it. */
	start?: Timetable;
	why: string;
	/** Why the level was lost, and what to do */
	lost: string;
	lesson: Lesson;
	puzzles: [Puzzle, Puzzle];
}

const csp = '/unit-1/constraint-satisfaction';
const search = '/unit-1/backtracking-search';
const times = [9, 10, 11];

export const levels: Level[] = [
	{
		brief:
			'Give each class a time and a room. A teacher or a batch cannot be in two classes at the same time. Each try takes one move, even when it breaks a rule.',
		moves: 7,
		fewest: 5,
		board: {
			times,
			rooms: ['R1', 'R2'],
			classes: [
				{ id: 'AI', teacher: 'Arun', batch: 'B' },
				{ id: 'ML', teacher: 'Ravi', batch: 'A', notAt: 10 },
				{ id: 'DB', teacher: 'Ravi', batch: 'A' },
				{ id: 'OS', teacher: 'Arun', batch: 'B' },
				{ id: 'CN', teacher: 'Meena', batch: 'B' }
			]
		},
		why: 'Your timetable is complete, because every class has a place. It is also consistent, because no rule is broken. So it is a solution.',
		lost: 'Look at the teacher and the batch of a class before you place it. If one of them is already busy at that time, choose another time.',
		lesson: { path: `${csp}#properties-of-a-csp`, title: 'Properties of a CSP' },
		puzzles: [
			{
				question: 'This timetable is a CSP. What are its variables?',
				options: ['The classes', 'The times and rooms', 'The rules', 'The clashes'],
				answer: 0,
				why: 'A variable is a thing that needs a value. Each class needs a place, so the places are the domain.'
			},
			{
				question: 'Three classes have a place, and no rule is broken. What is this assignment?',
				options: [
					'Partial and consistent',
					'Complete and consistent',
					'Partial and not consistent',
					'A solution'
				],
				answer: 0,
				why: 'It breaks no rule, so it is consistent. Two classes still need a place, so it is only partial.'
			}
		]
	},
	{
		brief:
			'Now the classes come one at a time. Sometimes a class has no place that fits. Then take back the last class and put it in another place. Taking back is free, but the move is gone.',
		moves: 10,
		fewest: 6,
		inOrder: true,
		board: {
			times,
			rooms: ['R1', 'R2'],
			classes: [
				{ id: 'AI', teacher: 'Arun', batch: 'B' },
				{ id: 'ML', teacher: 'Ravi', batch: 'A', notAt: 9 },
				{ id: 'DB', teacher: 'Meena', batch: 'A' },
				{ id: 'OS', teacher: 'Meena', batch: 'B' },
				{ id: 'CN', teacher: 'Arun', batch: 'A' },
				{ id: 'Java', teacher: 'Meena', batch: 'B' }
			]
		},
		why: 'You gave a place to one class at a time, and you never kept a broken rule. When a class has no place, you go back to the class before it. This is backtracking search.',
		lost: 'When no place fits a class, more tries only use up your moves. Take back the last class and try its next place. If that does not help, go back one more.',
		lesson: { path: `${search}#the-backtracking-algorithm`, title: 'The backtracking algorithm' },
		puzzles: [
			{
				question: 'CN has no place that fits. What does plain backtracking do?',
				options: [
					'It changes the class placed just before CN',
					'It starts again with an empty timetable',
					'It puts CN in a place that breaks a rule',
					'It leaves CN out and goes on'
				],
				answer: 0,
				why: 'Plain backtracking goes back one step, to the most recent class, and tries its next place.'
			},
			{
				question: 'Which search is backtracking search like?',
				options: [
					'Depth-first search',
					'Breadth-first search',
					'Uniform-cost search',
					'Greedy best-first search'
				],
				answer: 0,
				why: 'It follows one line of choices as deep as it can, and goes back only when it is stuck.'
			}
		]
	},
	{
		brief:
			'Some classes need the lab. Each class shows how many places it has left. Think ahead before you place one.',
		moves: 9,
		fewest: 7,
		inOrder: true,
		counts: true,
		board: {
			times,
			rooms: ['R1', 'R2', 'Lab'],
			classes: [
				{ id: 'AI', teacher: 'Meena', batch: 'B', lab: true },
				{ id: 'ML', teacher: 'Ravi', batch: 'A' },
				{ id: 'DB', teacher: 'Ravi', batch: 'C', lab: true },
				{ id: 'OS', teacher: 'Meena', batch: 'B' },
				{ id: 'CN', teacher: 'Sara', batch: 'A' },
				{ id: 'Java', teacher: 'Sara', batch: 'A' },
				{ id: 'Maths', teacher: 'Meena', batch: 'B', notAt: 11 }
			]
		},
		why: 'After each class, the numbers showed the places left for the others. When a number falls to 0, you can go back at once. This is forward checking.',
		lost: 'Watch the numbers after each move. If a class has 0 places left, take back the last class at once. Do not wait until you reach that class.',
		lesson: { path: `${search}#forward-checking`, title: 'Forward checking' },
		puzzles: [
			{
				question: 'You place OS, and then Maths has 0 places left. What should you do?',
				options: [
					'Take OS back now',
					'Place the other classes first',
					'Place Maths in any empty place',
					'Take back the first class'
				],
				answer: 0,
				why: 'Maths can never get a place now. All work after this point is wasted, so go back at once.'
			},
			{
				question: 'What does forward checking do after a class gets a place?',
				options: [
					'It removes places that no longer fit from the other classes',
					'It moves the classes that were placed before',
					'It chooses the best teacher for the class',
					'It checks only the class that was just placed'
				],
				answer: 0,
				why: 'It looks ahead at the classes without a place, and removes each value that would now break a rule.'
			}
		]
	},
	{
		brief:
			'On this busy day, you choose which class to place next. Use the number of places left to find a good order.',
		moves: 10,
		fewest: 8,
		counts: true,
		board: {
			times,
			rooms: ['R1', 'R2', 'Lab'],
			classes: [
				{ id: 'AI', teacher: 'Ravi', batch: 'A' },
				{ id: 'ML', teacher: 'Sara', batch: 'A', lab: true, notAt: 9 },
				{ id: 'DB', teacher: 'Meena', batch: 'C' },
				{ id: 'OS', teacher: 'Ravi', batch: 'A' },
				{ id: 'CN', teacher: 'Arun', batch: 'C' },
				{ id: 'Java', teacher: 'Arun', batch: 'B' },
				{ id: 'Maths', teacher: 'Ravi', batch: 'B' },
				{ id: 'Stats', teacher: 'Arun', batch: 'B', lab: true }
			]
		},
		why: 'The classes with the fewest places are the hardest, so they should go first. The easy classes still fit later. This is the MRV heuristic.',
		lost: 'Place the class with the smallest number first. If you wait, the other classes take its last places. Look at the numbers again after every move.',
		lesson: {
			path: `${search}#minimum-remaining-values-heuristic`,
			title: 'Minimum remaining values'
		},
		puzzles: [
			{
				question: 'AI has 5 places left, ML has 2 and DB has 3. Which class does MRV choose?',
				options: ['ML', 'AI', 'DB', 'The first one in the list'],
				answer: 0,
				why: 'MRV means minimum remaining values. ML has the fewest places left, so it comes next.'
			},
			{
				question: 'Why does MRV help the search?',
				options: [
					'It finds failures early',
					'It changes the rules',
					'It finds a different, better solution',
					'It needs no backtracking for any problem'
				],
				answer: 0,
				why: 'The class with the fewest places is the most likely to fail. If it fails, we want to know early.'
			}
		]
	},
	{
		brief:
			'Someone made this timetable in a hurry, and it is full of clashes. Do not start again. Move one class at a time to an empty place until no rule is broken.',
		moves: 6,
		fewest: 3,
		board: {
			times,
			rooms: ['R1', 'R2', 'Lab'],
			classes: [
				{ id: 'AI', teacher: 'Arun', batch: 'B' },
				{ id: 'ML', teacher: 'Meena', batch: 'C', notAt: 10 },
				{ id: 'DB', teacher: 'Sara', batch: 'B', lab: true },
				{ id: 'OS', teacher: 'Meena', batch: 'A' },
				{ id: 'CN', teacher: 'Arun', batch: 'C' },
				{ id: 'Java', teacher: 'Arun', batch: 'C' },
				{ id: 'Maths', teacher: 'Sara', batch: 'A' }
			]
		},
		start: {
			AI: '11 R1',
			ML: '9 Lab',
			DB: '10 R2',
			OS: '10 R1',
			CN: '9 R1',
			Java: '9 R2',
			Maths: '11 R2'
		},
		why: 'You started with a full timetable and repaired it. Each time, you moved a class to a place with few clashes. This is local search with the min-conflicts heuristic.',
		lost: 'Move only a class that has a clash. Before you move it, check the teacher and the batch at the new time. Choose the empty place with the fewest clashes.',
		lesson: { path: `${search}#min-conflicts-heuristic`, title: 'Min-conflicts' },
		puzzles: [
			{
				question:
					'ML has a clash. It would have 2 clashes at 9, 1 clash at 10 and none at 11. Where does min-conflicts put it?',
				options: ['At 11', 'At 10', 'At 9', 'It takes ML out of the timetable'],
				answer: 0,
				why: 'Min-conflicts chooses the value with the fewest conflicts, and 0 is the fewest.'
			},
			{
				question: 'How is local search different from backtracking search?',
				options: [
					'It starts with a full assignment and repairs it',
					'It starts with an empty assignment',
					'It never breaks a rule on the way',
					'It always finds a solution if there is one'
				],
				answer: 0,
				why: 'Backtracking adds one value at a time. Local search changes a complete assignment, and it can get stuck.'
			}
		]
	}
];
