/** The five levels of Twenty Questions. The level tests prove that the best questions are needed. */
import type { AnimalName, Lesson, Puzzle } from '../types';
import type { Question, Target } from './rules';

export interface Level {
	brief: string;
	animals: AnimalName[];
	target: Target;
	questions: Question[];
	/** How many questions the student has */
	budget: number;
	/** The second star needs no more than this */
	goal: number;
	/** The student sorts all the animals, and not only finds one */
	tree?: boolean;
	/** The mystery animal is new, so its tag is not on the cards */
	fresh?: boolean;
	why: string;
	lost: string;
	lesson: Lesson;
	puzzles: Puzzle[];
}

const topic = '/unit-4/decision-trees';

export const levels: Level[] = [
	{
		brief:
			'I am thinking of one of these 8 animals. Tap a question to see every answer, and then ask it.',
		animals: ['cow', 'lion', 'rabbit', 'cat', 'eagle', 'parrot', 'penguin', 'frog'],
		target: 'name',
		questions: ['lion', 'fur', 'flies', 'horns', 'four', 'heavy', 'meat', 'water'],
		budget: 4,
		goal: 3,
		why: 'Each question that cut the group in half gave you 1 bit. 8 animals are 3 bits, so 3 good questions are enough.',
		lost: 'A question about one animal removes only one when the answer is no. Look for a question with as many yes as no.',
		lesson: { path: `${topic}#entropy`, title: 'Entropy' },
		puzzles: [
			{
				question: 'You have 16 animals. How many perfect yes or no questions do you need?',
				options: ['4', '8', '15', '16'],
				answer: 0,
				why: 'Each question cuts the group in half: 16, 8, 4, 2, 1. The entropy at the start is log₂ 16 = 4 bits.'
			},
			{
				question: 'What is the entropy of a group in which all the animals are lions?',
				options: ['0', '1', '0.5', 'It depends on the size of the group'],
				answer: 0,
				why: 'The group is pure, so there is nothing left to find out.'
			}
		]
	},
	{
		brief: 'Now there are 12 animals. One question here has three answers, not two.',
		animals: [
			'cow',
			'goat',
			'lion',
			'rabbit',
			'bat',
			'parrot',
			'eagle',
			'penguin',
			'fish',
			'snake',
			'crocodile',
			'frog'
		],
		target: 'name',
		questions: ['fur', 'flies', 'water', 'heavy', 'legs', 'meat'],
		budget: 4,
		goal: 4,
		why: 'The number of legs cut the group into three parts, so it was worth more than 1 bit. Then you asked the best question for the animals that were left.',
		lost: 'Tap each question, and look at the largest group of equal answers. The best question makes the largest group small.',
		lesson: { path: `${topic}#information-gain`, title: 'Information gain' },
		puzzles: [
			{
				question:
					'The entropy was 1 before the split, and the average after it is 0.4. What is the information gain?',
				options: ['0.6', '1.4', '0.4', '2.5'],
				answer: 0,
				why: 'Gain = entropy before − average entropy after = 1 − 0.4 = 0.6.'
			},
			{
				question: 'Which question becomes the root of a decision tree?',
				options: [
					'The one with the highest information gain',
					'The one with the lowest information gain',
					'The first one in the table',
					'The one with the most answers'
				],
				answer: 0,
				why: 'The tree makes the best split first, and repeats this for each branch.'
			}
		]
	},
	{
		brief:
			'It is time for lunch. Does the mystery animal eat plants or meat? You do not need its name.',
		animals: ['goat', 'bat', 'parrot', 'lion', 'cat', 'penguin', 'crocodile', 'snake'],
		target: 'food',
		questions: ['fur', 'legs', 'water', 'flies', 'horns', 'heavy'],
		budget: 3,
		goal: 2,
		why: 'Fur cut the group almost in half, but both halves still ate plants and meat. A good question makes the groups pure, not equal in size.',
		lost: 'Look at the food on the cards, not at the number of cards. After a good question, a group has almost only one kind of food.',
		lesson: { path: `${topic}#splitting-criteria`, title: 'Splitting criteria' },
		puzzles: [
			{
				question:
					'A question cuts 8 animals into two groups of 4. In each group, 2 eat plants and 2 eat meat. What is the gain?',
				options: ['0', '1', '0.5', '2'],
				answer: 0,
				why: 'The entropy is 1 before the split, and still 1 in both groups after it.'
			},
			{
				question: 'What is a pure group?',
				options: [
					'All of its examples have the same class',
					'It has the same number of examples in each class',
					'It has only two examples',
					'It has no missing values'
				],
				answer: 0,
				why: 'A pure group has entropy 0, and it becomes a leaf of the tree.'
			}
		]
	},
	{
		brief: 'A new animal came to the zoo. It is not on the cards, but you must find its food.',
		animals: ['cow', 'goat', 'parrot', 'lion', 'cat', 'penguin', 'frog', 'snake'],
		target: 'food',
		questions: ['tag', 'fur', 'legs', 'flies', 'water', 'horns'],
		budget: 3,
		goal: 2,
		fresh: true,
		why: 'The tag has the highest information gain, because every card has its own tag. But it says nothing about a new animal. The gain ratio is low for questions like this.',
		lost: 'Every animal has a different tag, so the tag splits the cards perfectly. But a new animal has a new tag. Ask about something that animals share.',
		lesson: { path: `${topic}#gain-ratio`, title: 'Gain ratio' },
		puzzles: [
			{
				question: 'Which column would information gain wrongly prefer in a table of students?',
				options: ['The roll number', 'The department', 'Hosteller, yes or no', 'Passed, yes or no'],
				answer: 0,
				why: 'Each student has a different roll number, so every group is pure but has only one student.'
			},
			{
				question: 'Which algorithm uses the gain ratio?',
				options: ['C4.5', 'ID3', 'CART', 'K-means'],
				answer: 0,
				why: 'ID3 uses information gain, C4.5 uses the gain ratio, and CART uses the Gini index.'
			}
		]
	},
	{
		brief:
			'Build the whole tree. Sort all 8 animals into mammals, birds, reptiles, fish and amphibians.',
		animals: ['goat', 'lion', 'bat', 'parrot', 'crocodile', 'snake', 'fish', 'frog'],
		target: 'group',
		questions: ['legs', 'flies', 'water', 'fur', 'horns', 'heavy'],
		budget: 5,
		goal: 4,
		tree: true,
		why: 'You put the best question at the root, and then the best question at each branch. ID3 builds a tree in this way. A small tree is also easier to read.',
		lost: 'Find a question that makes a large pure group first. Then each branch has less work left.',
		lesson: { path: `${topic}#building-a-tree`, title: 'Building a tree' },
		puzzles: [
			{
				question: 'Your tree has a leaf for each single animal. What is the danger?',
				options: ['Overfitting', 'Underfitting', 'An entropy above 1', 'A tree with no root'],
				answer: 0,
				why: 'A tree that is too deep learns the noise in the training data. Pruning makes it smaller.'
			},
			{
				question: 'Why is this way of building a tree called greedy?',
				options: [
					'It takes the best split now, and never goes back',
					'It uses all the features at the same time',
					'It always makes the largest tree',
					'It needs a lot of memory'
				],
				answer: 0,
				why: 'So the final tree may not be the best possible tree.'
			}
		]
	}
];
