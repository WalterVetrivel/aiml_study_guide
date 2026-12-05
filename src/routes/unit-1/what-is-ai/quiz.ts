import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't01-q1',
		type: 'single',
		prompt: 'Which approach to AI does the textbook follow?',
		options: ['Thinking humanly', 'Thinking rationally', 'Acting humanly', 'Acting rationally'],
		answer: 3,
		explanation:
			'The textbook studies rational agents: agents that act to achieve the best outcome, or the best expected outcome under uncertainty.',
		section: '#acting-rationally-the-rational-agent-approach'
	},
	{
		id: 't01-q2',
		type: 'multiple',
		prompt: 'Which capabilities does a computer need to pass the (standard) Turing test?',
		options: [
			'Natural language processing',
			'Knowledge representation',
			'Automated reasoning',
			'Machine learning',
			'Robotics'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'The standard test uses only written questions, so it needs NLP, knowledge representation, automated reasoning and machine learning. Robotics and computer vision are needed only for the total Turing test.',
		section: '#acting-humanly-the-turing-test-approach'
	},
	{
		id: 't01-q3',
		type: 'single',
		prompt: 'What does the total Turing test add to the standard test?',
		options: [
			'A time limit on each answer',
			'A video signal and the passing of physical objects',
			'Several interrogators instead of one',
			'Questions in more than one language'
		],
		answer: 1,
		explanation:
			'The total Turing test lets the interrogator test perception through video and pass objects through the hatch, so the computer also needs computer vision and robotics.',
		section: '#acting-humanly-the-turing-test-approach'
	},
	{
		id: 't01-q4',
		type: 'multiple',
		prompt:
			'Which are ways to find out how humans think, used in the cognitive modelling approach?',
		options: ['Introspection', 'Psychological experiments', 'Brain imaging', 'Syllogisms'],
		answer: [0, 1, 2],
		explanation:
			'Introspection, psychological experiments and brain imaging study the mind. Syllogisms belong to the laws of thought approach.',
		section: '#thinking-humanly-the-cognitive-modelling-approach'
	},
	{
		id: 't01-q5',
		type: 'single',
		prompt:
			'“Socrates is a man; all men are mortal; therefore Socrates is mortal.” This is an example of:',
		options: ['A Turing test question', 'A syllogism', 'A reflex action', 'A heuristic'],
		answer: 1,
		explanation:
			'Aristotle’s syllogisms are patterns of argument that always give correct conclusions from correct premises. They began the laws of thought approach.',
		section: '#thinking-rationally-the-laws-of-thought-approach'
	},
	{
		id: 't01-q6',
		type: 'order',
		prompt: 'Put these events in time order, earliest first.',
		options: [
			'Dartmouth workshop names the field',
			'Turing proposes the imitation game',
			'Deep Blue beats Kasparov at chess',
			'Lighthill report cuts British AI funding',
			'AlphaGo beats Lee Sedol at Go'
		],
		answer: [1, 0, 3, 2, 4],
		explanation: 'Turing 1950, Dartmouth 1956, Lighthill 1973, Deep Blue 1997, AlphaGo 2016.',
		section: '#history-of-ai'
	},
	{
		id: 't01-q7',
		type: 'single',
		prompt: 'A chess engine that is excellent at chess and can do nothing else is an example of:',
		options: [
			'Artificial narrow intelligence',
			'Artificial general intelligence',
			'Artificial superintelligence',
			'Theory of mind AI'
		],
		answer: 0,
		explanation:
			'It is built for one task, so it is narrow AI (ANI). All AI in use today is narrow.',
		section: '#types-of-ai-by-capability'
	},
	{
		id: 't01-q8',
		type: 'single',
		prompt:
			'Deep Blue chose moves from the current board alone and did not learn from past games. By functionality it is a:',
		options: [
			'Reactive machine',
			'Limited memory machine',
			'Theory of mind machine',
			'Self-aware machine'
		],
		answer: 0,
		explanation:
			'A reactive machine responds to the present input using fixed rules and stores no past experience.',
		section: '#types-of-ai-by-functionality'
	},
	{
		id: 't01-q9',
		type: 'single',
		prompt: 'Which discipline asked “How should we make decisions so as to maximize payoff?”',
		options: ['Philosophy', 'Economics', 'Linguistics', 'Neuroscience'],
		answer: 1,
		explanation: 'Economics gave AI utility, decision theory and game theory.',
		section: '#foundations-of-ai'
	},
	{
		id: 't01-q10',
		type: 'single',
		prompt: 'How are AI, machine learning and deep learning related?',
		options: [
			'They are three separate fields',
			'Deep learning is a part of machine learning, which is a part of AI',
			'AI is a part of machine learning',
			'Machine learning is a part of deep learning'
		],
		answer: 1,
		explanation:
			'Each is a subset of the one before: AI contains ML, and ML contains deep learning.',
		section: '#key-terms'
	}
];
