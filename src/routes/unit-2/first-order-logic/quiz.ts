import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't11-q1',
		type: 'single',
		prompt: 'What does first-order logic add to propositional logic?',
		options: ['Truth values', 'Predicates and quantifiers', 'AND and OR', 'Probabilities'],
		answer: 1,
		explanation:
			'FOL adds predicates and quantifiers, so it can describe objects and their relationships.',
		section: '#first-order-logic'
	},
	{
		id: 't11-q2',
		type: 'single',
		prompt: 'What is MotherOf(x)?',
		options: ['A predicate', 'A constant', 'A function', 'A quantifier'],
		answer: 2,
		explanation: 'It gives an object (a person), not true or false. So it is a function.',
		section: '#components-of-first-order-logic'
	},
	{
		id: 't11-q3',
		type: 'single',
		prompt: 'Which formula means “All persons are mortal”?',
		options: [
			'∀x (Person(x) → Mortal(x))',
			'∀x (Person(x) ∧ Mortal(x))',
			'∃x (Person(x) ∧ Mortal(x))',
			'∃x (Person(x) → Mortal(x))'
		],
		answer: 0,
		explanation: 'Use → with ∀. The formula with ∧ says that everything is a person and is mortal.',
		section: '#quantifiers'
	},
	{
		id: 't11-q4',
		type: 'single',
		prompt: 'Which formula means “Some student likes AI”?',
		options: [
			'∀x (Student(x) → Likes(x, AI))',
			'∃x (Student(x) ∧ Likes(x, AI))',
			'∀x (Student(x) ∧ Likes(x, AI))',
			'¬∃x Likes(x, AI)'
		],
		answer: 1,
		explanation: 'Use ∧ with ∃.',
		section: '#translating-english-into-fol'
	},
	{
		id: 't11-q5',
		type: 'single',
		prompt: 'What does an interpretation do?',
		options: [
			'It removes the quantifiers',
			'It gives a domain and a meaning to the symbols',
			'It proves theorems',
			'It changes FOL into Prolog'
		],
		answer: 1,
		explanation:
			'An interpretation chooses a domain and gives a meaning to the constants, functions and predicates.',
		section: '#syntax-and-semantics-of-first-order-logic'
	},
	{
		id: 't11-q6',
		type: 'multiple',
		prompt:
			'We know ∀x (Cat(x) → Mammal(x)), ∀x (Mammal(x) → Animal(x)) and Cat(Tom). Which facts can we infer?',
		options: ['Mammal(Tom)', 'Animal(Tom)', 'Cat(x) for every x', '¬Animal(Tom)'],
		answer: [0, 1],
		explanation: 'Tom is a cat, so Tom is a mammal. Tom is a mammal, so Tom is an animal.',
		section: '#worked-example-tom-is-an-animal'
	},
	{
		id: 't11-q7',
		type: 'single',
		prompt: 'Which substitution unifies Likes(Alice, x) and Likes(y, Bob)?',
		options: ['x = Alice, y = Bob', 'x = Bob, y = Alice', 'x = y', 'They cannot be unified'],
		answer: 1,
		explanation: 'With x = Bob and y = Alice, both become Likes(Alice, Bob).',
		section: '#unification'
	},
	{
		id: 't11-q8',
		type: 'single',
		prompt: 'What is the first step in a proof by resolution?',
		options: [
			'Assume that the goal is false and add its negation',
			'Assume that the goal is true',
			'Delete all the rules',
			'Find a probability'
		],
		answer: 0,
		explanation:
			'Resolution is a proof by contradiction. If the negated goal leads to the empty clause, the goal is true.',
		section: '#resolution'
	}
];
