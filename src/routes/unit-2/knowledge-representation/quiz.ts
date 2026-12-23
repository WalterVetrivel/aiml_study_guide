import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't09-q1',
		type: 'single',
		prompt: 'What is a knowledge base?',
		options: [
			'The set of facts and rules that an agent knows',
			'A list of search algorithms',
			'The sensors of an agent',
			'A type of robot'
		],
		answer: 0,
		explanation: 'A knowledge base stores facts and rules. Inference uses them to find new facts.',
		section: '#knowledge-base-and-inference'
	},
	{
		id: 't09-q2',
		type: 'single',
		prompt: 'Which component of KR&R gives a structured framework of concepts and categories?',
		options: ['Rules', 'Semantics', 'Ontologies', 'Scripts'],
		answer: 2,
		explanation: 'An ontology defines the concepts and categories in a subject.',
		section: '#components-of-krr'
	},
	{
		id: 't09-q3',
		type: 'single',
		prompt: 'Which technique stores knowledge as a graph of concepts and relationships?',
		options: ['Frames', 'Semantic networks', 'Rule-based systems', 'Logical representation'],
		answer: 1,
		explanation: 'In a semantic network, the nodes are concepts and the edges are relationships.',
		section: '#techniques-of-knowledge-representation'
	},
	{
		id: 't09-q4',
		type: 'multiple',
		prompt: 'Which of these are techniques of knowledge representation?',
		options: [
			'Logical representation',
			'Frames and scripts',
			'Alpha-beta pruning',
			'Rule-based systems'
		],
		answer: [0, 1, 3],
		explanation:
			'The four techniques are logical representation, semantic networks, frames and scripts, and rule-based systems. Alpha-beta pruning is a search method.',
		section: '#techniques-of-knowledge-representation'
	},
	{
		id: 't09-q5',
		type: 'single',
		prompt:
			"You must be 18 to get a driver's licence. John is 17, so he cannot get one. What type of reasoning is this?",
		options: ['Inductive', 'Deductive', 'Abductive', 'Probabilistic'],
		answer: 1,
		explanation: 'It uses a known rule and a known fact to reach a certain conclusion.',
		section: '#types-of-reasoning'
	},
	{
		id: 't09-q6',
		type: 'single',
		prompt: 'The floor is wet, so it probably rained. What type of reasoning is this?',
		options: ['Deductive', 'Inductive', 'Abductive', 'None of these'],
		answer: 2,
		explanation:
			'It starts from an observation and finds the best explanation. Other explanations are possible.',
		section: '#types-of-reasoning'
	},
	{
		id: 't09-q7',
		type: 'single',
		prompt: 'Which type of reasoning makes a general rule from specific observations?',
		options: ['Deductive', 'Inductive', 'Abductive', 'Backward'],
		answer: 1,
		explanation:
			'Inductive reasoning goes from examples to a general rule. The rule is likely, but not certain.',
		section: '#types-of-reasoning'
	},
	{
		id: 't09-q8',
		type: 'single',
		prompt:
			'The facts are {A}. The rules are “if A then B” and “if B then C”. What does the infer method return when it is called once?',
		options: ['{A}', '{B}', '{C}', '{B, C}'],
		answer: 1,
		explanation:
			'Each rule is applied once to the stored facts. Only A is stored, so only the first rule works.',
		section: '#why-the-output-is-only-b'
	},
	{
		id: 't09-q9',
		type: 'single',
		prompt:
			'A store of knowledge has a template for “Car” with places for its colour and owner. Which technique is this?',
		options: ['Rules', 'Semantic network', 'Frame', 'Logic'],
		answer: 2,
		explanation: 'A frame is a template for a typical object. Its slots hold the details.',
		section: '#techniques-of-knowledge-representation'
	},
	{
		id: 't09-q10',
		type: 'single',
		prompt:
			'Tom is a cat, a cat is a mammal, and a mammal has fur. Why can a semantic network tell us that Tom has fur?',
		options: [
			'The network says it directly',
			'Tom inherits the properties of mammals',
			'All nodes have the same properties',
			'It is a guess'
		],
		answer: 1,
		explanation: 'Tom inherits the properties of every concept above him.',
		section: '#worked-example-a-semantic-network'
	},
	{
		id: 't09-q11',
		type: 'numeric',
		prompt:
			'The facts are {A}. The rules are “if A then B”, “if B then C” and “if C then D”. New facts are stored after each pass. In each pass, the rules use only the facts stored before it. How many passes are needed to find D?',
		answer: 3,
		explanation: 'Pass 1 finds B, pass 2 finds C and pass 3 finds D.',
		section: '#worked-example-one-pass-at-a-time'
	}
];
