import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't10-q1',
		type: 'single',
		prompt: 'Which of these is a proposition?',
		options: [
			'Close the door.',
			'What time is it?',
			'Cats are aquatic animals.',
			'Please sit down.'
		],
		answer: 2,
		explanation:
			'It is a statement that is true or false. Here it is false, but it is still a proposition.',
		section: '#propositions'
	},
	{
		id: 't10-q2',
		type: 'single',
		prompt: 'When is P → Q false?',
		options: [
			'When P is false',
			'When P is true and Q is false',
			'When both are false',
			'When Q is true'
		],
		answer: 1,
		explanation: 'An implication is false in only one case: P is true and Q is false.',
		section: '#truth-tables'
	},
	{
		id: 't10-q3',
		type: 'numeric',
		prompt: 'How many rows does a truth table with 3 propositions have?',
		answer: 8,
		explanation: 'With n propositions there are 2ⁿ rows. 2³ = 8.',
		section: '#truth-tables'
	},
	{
		id: 't10-q4',
		type: 'single',
		prompt: 'Which statement is a tautology?',
		options: ['P ∧ Q', 'P ∨ ¬P', 'P ∧ ¬P', 'P → Q'],
		answer: 1,
		explanation: 'P ∨ ¬P is always true. P ∧ ¬P is a contradiction.',
		section: '#tautology-contradiction-and-contingency'
	},
	{
		id: 't10-q5',
		type: 'single',
		prompt: 'Which statement is equivalent to S → T?',
		options: ['S ∧ T', '¬S ∨ T', 'S ∨ ¬T', '¬S ∧ T'],
		answer: 1,
		explanation: 'The truth tables of S → T and ¬S ∨ T are the same.',
		section: '#worked-example-s--t--s--t'
	},
	{
		id: 't10-q6',
		type: 'single',
		prompt:
			'If it rains, then the ground is wet. The ground is not wet. So, it did not rain. Which rule is this?',
		options: ['Modus ponens', 'Modus tollens', 'Commutativity', 'Domination'],
		answer: 1,
		explanation: 'Modus tollens: from P → Q and ¬Q, conclude ¬P.',
		section: '#inference-rules'
	},
	{
		id: 't10-q7',
		type: 'single',
		prompt: 'We know P → Q and P. What can we conclude with modus ponens?',
		options: ['¬P', '¬Q', 'Q', 'P ↔ Q'],
		answer: 2,
		explanation: 'Modus ponens: from P → Q and P, conclude Q.',
		section: '#inference-rules'
	},
	{
		id: 't10-q8',
		type: 'multiple',
		prompt: 'Which of these are limitations of propositional logic?',
		options: [
			'It has no quantifiers',
			'It cannot handle probabilities',
			'It has no connectives',
			'Truth tables grow exponentially'
		],
		answer: [0, 1, 3],
		explanation: 'Propositional logic does have connectives: ¬, ∧, ∨, → and ↔.',
		section: '#limitations-of-propositional-logic'
	},
	{
		id: 't10-q9',
		type: 'single',
		prompt: 'What type of statement is (P ∧ Q) ∧ ¬P?',
		options: ['Tautology', 'Contradiction', 'Contingency', 'It is not a proposition'],
		answer: 1,
		explanation: 'P and ¬P cannot both be true, so the statement is always false.',
		section: '#worked-example-a-contradiction'
	},
	{
		id: 't10-q10',
		type: 'single',
		prompt: 'What type of statement is P → (P ∧ Q)?',
		options: ['Tautology', 'Contradiction', 'Contingency', 'It is not a proposition'],
		answer: 2,
		explanation: 'It is false when P is true and Q is false. In all other cases, it is true.',
		section: '#worked-example-a-contingency'
	},
	{
		id: 't10-q11',
		type: 'numeric',
		prompt: 'In the truth table of P ∨ Q, how many of the 4 rows are true?',
		answer: 3,
		explanation: 'P ∨ Q is false only when both P and Q are false.',
		section: '#truth-tables'
	}
];
