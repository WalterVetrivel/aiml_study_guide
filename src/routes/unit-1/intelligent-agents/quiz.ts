import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't02-q1',
		type: 'single',
		prompt: 'What is the difference between the agent function and the agent program?',
		options: [
			'They are two names for the same thing',
			'The agent function is an abstract mapping from percept sequences to actions; the agent program is the code that implements it',
			'The agent program is the hardware; the agent function is the software',
			'The agent function only uses the current percept; the agent program uses the whole history'
		],
		answer: 1,
		explanation:
			'The agent function is a mathematical description of behaviour. The agent program is a concrete implementation that runs on the architecture.',
		section: '#agents-and-environments'
	},
	{
		id: 't02-q2',
		type: 'multiple',
		prompt: 'What does rationality at a given time depend on?',
		options: [
			'The performance measure',
			'The agent’s prior knowledge of the environment',
			'The actions the agent can perform',
			'The agent’s percept sequence to date',
			'The actual outcome of every action'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'These are the four things the textbook lists. Knowing the actual outcome would be omniscience, which rationality does not require.',
		section: '#what-rationality-depends-on'
	},
	{
		id: 't02-q3',
		type: 'single',
		prompt:
			'Each move of the vacuum agent now costs one point. The reflex vacuum agent keeps moving after both squares are clean. Is it rational?',
		options: [
			'Yes, because it still cleans every dirty square',
			'No, because a better agent would do nothing once it knows both squares are clean',
			'Yes, because reflex agents are always rational',
			'No, because it cannot perceive dirt'
		],
		answer: 1,
		explanation:
			'With a move penalty, moving back and forth loses points. A rational agent maximises the performance measure, so it should stop once both squares are clean.',
		section: '#worked-example-is-the-vacuum-agent-rational'
	},
	{
		id: 't02-q4',
		type: 'single',
		prompt: 'In PEAS, which item belongs under Actuators for an automated taxi?',
		options: ['GPS', 'Pedestrians', 'Brake', 'Safe trip'],
		answer: 2,
		explanation:
			'The brake is something the taxi uses to act on the world. GPS is a sensor, pedestrians are part of the environment and a safe trip is part of the performance measure.',
		section: '#specifying-the-task-environment-peas'
	},
	{
		id: 't02-q5',
		type: 'single',
		prompt: 'Chess played with a clock is which kind of environment?',
		options: ['Static', 'Dynamic', 'Semi-dynamic', 'Continuous'],
		answer: 2,
		explanation:
			'The board does not change while a player thinks, but the score does, because time runs out. That is semi-dynamic.',
		section: '#properties-of-task-environments'
	},
	{
		id: 't02-q6',
		type: 'single',
		prompt: 'Which environment is episodic?',
		options: [
			'Taxi driving',
			'Chess',
			'Spotting defective parts on an assembly line',
			'Medical diagnosis'
		],
		answer: 2,
		explanation:
			'Each part is judged on its own; the decision about one part does not affect the next. The others are sequential.',
		section: '#properties-of-task-environments'
	},
	{
		id: 't02-q7',
		type: 'single',
		prompt: 'Why does a simple reflex agent fail in a partially observable environment?',
		options: [
			'It has no actuators',
			'It chooses using only the current percept, which may not show everything needed to decide',
			'It needs a utility function',
			'It cannot follow condition-action rules'
		],
		answer: 1,
		explanation:
			'A simple reflex agent ignores the percept history. If the current percept does not reveal the relevant state, it can act wrongly or loop for ever.',
		section: '#simple-reflex-agents'
	},
	{
		id: 't02-q8',
		type: 'single',
		prompt: 'What does a model-based reflex agent add to a simple reflex agent?',
		options: [
			'Goals',
			'A utility function',
			'An internal state updated with a transition model and a sensor model',
			'A critic and a problem generator'
		],
		answer: 2,
		explanation:
			'It keeps track of the world it cannot see now, using knowledge of how the world evolves, what its actions do and how the world shows up in its percepts.',
		section: '#model-based-reflex-agents'
	},
	{
		id: 't02-q9',
		type: 'single',
		prompt: 'When is a utility-based agent better than a goal-based agent?',
		options: [
			'When there is only one way to reach the goal',
			'When goals conflict, or no goal can be reached with certainty',
			'When the environment is fully observable',
			'When the agent has no model of the world'
		],
		answer: 1,
		explanation:
			'Goals only separate happy from unhappy states. A utility function gives trade-offs between conflicting goals and weighs the chance of success.',
		section: '#utility-based-agents'
	},
	{
		id: 't02-q10',
		type: 'order',
		prompt:
			'Put the parts of a learning agent in the order feedback flows, starting from the part that judges the agent.',
		options: ['Critic', 'Learning element', 'Performance element'],
		answer: [0, 1, 2],
		explanation:
			'The critic compares behaviour with the performance standard and sends feedback to the learning element, which then improves the performance element.',
		section: '#learning-agents'
	}
];
