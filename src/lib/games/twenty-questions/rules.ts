/**
 * The rules of Twenty Questions. Every question splits the animals that are left, as a node of a
 * decision tree does. The game always gives the answer that leaves the most work, so that luck
 * does not help. The entropy and the information gain come from the engine of the topic page.
 */
import { entropy, gainRatio, informationGain, valuesOf, type Row } from '#lib/engines/ml/trees';
import type { AnimalName } from '../types';

export type Question =
	'legs' | 'four' | 'fur' | 'flies' | 'water' | 'horns' | 'heavy' | 'meat' | 'lion' | 'tag';
/** What the student wants to find out: which animal it is, what it eats, or its group */
export type Target = 'name' | 'food' | 'group';

interface Facts {
	name: string;
	legs: '0' | '2' | '4';
	group: 'Mammal' | 'Bird' | 'Reptile' | 'Fish' | 'Amphibian';
	/** Letters for the questions with the answer yes: f fur, w near water, a air, h horns, k more than 100 kg, m eats animals */
	has: string;
}

const facts: Record<AnimalName, Facts> = {
	cow: { name: 'Cow', legs: '4', group: 'Mammal', has: 'fhk' },
	goat: { name: 'Goat', legs: '4', group: 'Mammal', has: 'fh' },
	lion: { name: 'Lion', legs: '4', group: 'Mammal', has: 'fkm' },
	cat: { name: 'Cat', legs: '4', group: 'Mammal', has: 'fm' },
	rabbit: { name: 'Rabbit', legs: '4', group: 'Mammal', has: 'f' },
	bat: { name: 'Fruit bat', legs: '2', group: 'Mammal', has: 'fa' },
	parrot: { name: 'Parrot', legs: '2', group: 'Bird', has: 'a' },
	eagle: { name: 'Eagle', legs: '2', group: 'Bird', has: 'am' },
	penguin: { name: 'Penguin', legs: '2', group: 'Bird', has: 'wm' },
	fish: { name: 'Fish', legs: '0', group: 'Fish', has: 'w' },
	snake: { name: 'Snake', legs: '0', group: 'Reptile', has: 'm' },
	crocodile: { name: 'Crocodile', legs: '4', group: 'Reptile', has: 'wkm' },
	frog: { name: 'Frog', legs: '4', group: 'Amphibian', has: 'wm' }
};
export const names = Object.keys(facts) as AnimalName[];

export const questions: Record<Question, string> = {
	legs: 'How many legs?',
	four: 'Has four legs?',
	fur: 'Has fur?',
	flies: 'Can fly?',
	water: 'Lives near water?',
	horns: 'Has horns?',
	heavy: 'Over 100 kg?',
	meat: 'Eats animals?',
	lion: 'Is it the lion?',
	tag: 'What is its tag?'
};

const letters: Partial<Record<Question, string>> = {
	fur: 'f',
	flies: 'a',
	water: 'w',
	horns: 'h',
	heavy: 'k',
	meat: 'm'
};

/** The answer of one animal to a question */
export function answer(animal: AnimalName, question: Question): string {
	const { legs, has } = facts[animal];
	if (question === 'legs') return legs;
	if (question === 'tag') return `${11 + names.indexOf(animal)}`;
	const yes =
		question === 'four'
			? legs === '4'
			: question === 'lion'
				? animal === 'lion'
				: has.includes(letters[question]!);
	return yes ? 'Yes' : 'No';
}

export function classOf(animal: AnimalName, target: Target): string {
	const { name, group, has } = facts[animal];
	return target === 'name'
		? name
		: target === 'group'
			? group
			: has.includes('m')
				? 'Meat'
				: 'Plants';
}
export const nameOf = (animal: AnimalName) => facts[animal].name;

/** A table for the decision tree engine: one row for each animal */
export const table = (animals: AnimalName[], target: Target): Row[] =>
	animals.map((animal) => ({
		...Object.fromEntries(
			(Object.keys(questions) as Question[]).map((question) => [question, answer(animal, question)])
		),
		target: classOf(animal, target)
	}));

export const mixed = (animals: AnimalName[], target: Target) =>
	entropy(table(animals, target), 'target');
export const gain = (animals: AnimalName[], question: Question, target: Target) =>
	informationGain(table(animals, target), question, 'target');
export const ratio = (animals: AnimalName[], question: Question, target: Target) =>
	gainRatio(table(animals, target), question, 'target');

/** A node of the tree. Without a question, it is a leaf. */
export interface Node {
	animals: AnimalName[];
	question?: Question;
	branches?: { answer: string; node: Node }[];
}

/** One branch for each answer */
export const split = (animals: AnimalName[], question: Question): Node => ({
	animals,
	question,
	branches: valuesOf(table(animals, 'name'), question)
		.sort((a, b) => Number(b === 'Yes') - Number(a === 'Yes'))
		.map((value) => ({
			answer: value,
			node: { animals: animals.filter((animal) => answer(animal, question) === value) }
		}))
});

/** The answer that leaves the most to find out */
export const hardest = ({ branches = [] }: Node, target: Target) =>
	[...branches].sort(
		(a, b) =>
			b.node.animals.length * mixed(b.node.animals, target) -
				a.node.animals.length * mixed(a.node.animals, target) ||
			b.node.animals.length - a.node.animals.length
	)[0];

export const pure = (animals: AnimalName[], target: Target) => mixed(animals, target) < 1e-9;

/** The first leaf with more than one class, from top to bottom */
export function open(node: Node, target: Target): Node | undefined {
	if (!node.branches) return pure(node.animals, target) ? undefined : node;
	for (const branch of node.branches) {
		const found = open(branch.node, target);
		if (found) return found;
	}
}

/** The same tree, with a question in one of its leaves */
export function grow(node: Node, leaf: Node, question: Question): Node {
	if (node === leaf) return split(leaf.animals, question);
	if (!node.branches) return node;
	return {
		...node,
		branches: node.branches.map((branch) => ({
			...branch,
			node: grow(branch.node, leaf, question)
		}))
	};
}

/** The question with the highest information gain */
export const best = (animals: AnimalName[], list: Question[], target: Target) =>
	[...list].sort((a, b) => gain(animals, b, target) - gain(animals, a, target))[0];
