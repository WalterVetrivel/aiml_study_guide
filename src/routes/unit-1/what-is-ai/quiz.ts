import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't01-q1',
		type: 'single',
		prompt: 'Which processes are part of AI, as defined in this guide?',
		options: [
			'Learning, reasoning and self-correction',
			'Printing, copying and scanning',
			'Only learning from data',
			'Only playing games'
		],
		answer: 0,
		explanation:
			'AI is the simulation of human intelligence processes by machines. These processes are learning, reasoning and self-correction.',
		section: '#definitions-of-ai'
	},
	{
		id: 't01-q2',
		type: 'single',
		prompt: 'Which approach to AI does this course follow?',
		options: ['Thinking humanly', 'Thinking rationally', 'Acting humanly', 'Acting rationally'],
		answer: 3,
		explanation:
			'The course studies rational agents. They act to get the best outcome, or the best expected outcome.',
		section: '#acting-rationally-the-rational-agent-approach'
	},
	{
		id: 't01-q3',
		type: 'multiple',
		prompt: 'Which abilities does a computer need to pass the Turing test?',
		options: [
			'Natural language processing',
			'Knowledge representation',
			'Automated reasoning',
			'Machine learning',
			'Robotics'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'The Turing test uses only written questions and answers. Robotics and computer vision are needed only for the total Turing test.',
		section: '#acting-humanly-the-turing-test-approach'
	},
	{
		id: 't01-q4',
		type: 'single',
		prompt:
			'“Socrates is a man. All men are mortal. Therefore, Socrates is mortal.” What is this an example of?',
		options: ['A Turing test question', 'A syllogism', 'A reflex action', 'A heuristic'],
		answer: 1,
		explanation:
			'A syllogism is an argument that gives a correct conclusion when the facts are correct. It belongs to the laws of thought approach.',
		section: '#thinking-rationally-the-laws-of-thought-approach'
	},
	{
		id: 't01-q5',
		type: 'multiple',
		prompt: 'How can we learn how humans think?',
		options: ['Introspection', 'Psychological experiments', 'Brain imaging', 'Syllogisms'],
		answer: [0, 1, 2],
		explanation:
			'These three ways are used in the cognitive modelling approach. Syllogisms belong to the laws of thought approach.',
		section: '#thinking-humanly-the-cognitive-modelling-approach'
	},
	{
		id: 't01-q6',
		type: 'order',
		prompt: 'Put these events in order, earliest first.',
		options: [
			'The term “artificial intelligence” is coined',
			'Turing proposes the Turing test',
			'Deep Blue beats Kasparov at chess',
			'ChatGPT is released',
			'AlphaGo beats Lee Sedol at Go'
		],
		answer: [1, 0, 2, 4, 3],
		explanation:
			'Turing test 1950, the name “artificial intelligence” 1956, Deep Blue 1997, AlphaGo 2016, ChatGPT 2022.',
		section: '#history-of-ai'
	},
	{
		id: 't01-q7',
		type: 'single',
		prompt:
			'A chess engine can play chess very well, but it can do nothing else. What type of AI is it?',
		options: [
			'Artificial narrow intelligence',
			'Artificial general intelligence',
			'Artificial superintelligence',
			'Theory of mind'
		],
		answer: 0,
		explanation: 'It does one specific task, so it is narrow AI. All AI today is narrow AI.',
		section: '#types-of-ai-by-capability'
	},
	{
		id: 't01-q8',
		type: 'single',
		prompt:
			'Deep Blue used fixed rules and could not learn from new data. What type of AI is it, by functionality?',
		options: ['Reactive machine', 'Limited memory', 'Theory of mind', 'General AI'],
		answer: 0,
		explanation:
			'A reactive machine reacts to the current input using fixed rules. It has no memory.',
		section: '#types-of-ai-by-functionality'
	},
	{
		id: 't01-q9',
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
			'AI is the largest field. Machine learning is inside it, and deep learning is inside machine learning.',
		section: '#key-terms'
	},
	{
		id: 't01-q10',
		type: 'single',
		prompt: 'Which of these is an expert system?',
		options: ['A medical diagnosis system', 'A calculator', 'A web browser', 'A music player'],
		answer: 0,
		explanation:
			'An expert system solves problems in one field using the knowledge of human experts.',
		section: '#applications-of-ai'
	},
	{
		id: 't01-q11',
		type: 'single',
		prompt:
			'A robot adapts when the situation changes, with little human control. Which characteristic of AI is this?',
		options: ['Perception', 'Language understanding', 'Autonomy', 'Reasoning'],
		answer: 2,
		explanation: 'Autonomy means acting with little or no human control and adapting to changes.',
		section: '#characteristics-of-ai'
	},
	{
		id: 't01-q12',
		type: 'single',
		prompt: 'Who developed the perceptron, an early neural network?',
		options: ['Alan Turing', 'Frank Rosenblatt', 'John McCarthy', 'Garry Kasparov'],
		answer: 1,
		explanation: 'Frank Rosenblatt developed the perceptron between 1958 and 1960.',
		section: '#history-of-ai'
	}
];
