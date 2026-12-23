import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't02-q1',
		type: 'single',
		prompt: 'What is the difference between the agent function and the agent program?',
		options: [
			'They are the same',
			'The agent function is a mathematical description; the agent program is the code that implements it',
			'The agent program is the hardware; the agent function is the software',
			'The agent function uses sensors; the agent program uses actuators'
		],
		answer: 1,
		explanation:
			'The agent function maps percept sequences to actions. The agent program is the real code that does this.',
		section: '#agents-and-environments'
	},
	{
		id: 't02-q2',
		type: 'multiple',
		prompt: 'What does rationality depend on?',
		options: [
			'The performance measure',
			'What the agent already knows',
			'The actions the agent can do',
			'The percept sequence so far',
			'Knowing the future'
		],
		answer: [0, 1, 2, 3],
		explanation:
			'Rationality depends on these four things. A rational agent does not need to know the future.',
		section: '#what-rationality-depends-on'
	},
	{
		id: 't02-q3',
		type: 'single',
		prompt:
			'A vacuum agent loses one point for each move. It keeps moving after both squares are clean. Is it rational?',
		options: [
			'Yes, because it cleans every dirty square',
			'No, because a better agent would stop when both squares are clean',
			'Yes, because all agents are rational',
			'No, because it cannot sense dirt'
		],
		answer: 1,
		explanation:
			'Each extra move loses a point. A rational agent tries to get the best score, so it should stop.',
		section: '#worked-example-is-the-vacuum-agent-rational'
	},
	{
		id: 't02-q4',
		type: 'single',
		prompt: 'Which of these is an actuator of an automated taxi?',
		options: ['GPS', 'Pedestrians', 'Brake', 'Safe trip'],
		answer: 2,
		explanation:
			'The taxi uses the brake to act. GPS is a sensor, pedestrians are in the environment, and a safe trip is a performance measure.',
		section: '#specifying-the-task-environment-peas'
	},
	{
		id: 't02-q5',
		type: 'single',
		prompt: 'What kind of environment is chess with a clock?',
		options: ['Static', 'Dynamic', 'Semi-dynamic', 'Continuous'],
		answer: 2,
		explanation:
			'The board does not change while the player thinks, but the time left changes. This is semi-dynamic.',
		section: '#properties-of-task-environments'
	},
	{
		id: 't02-q6',
		type: 'single',
		prompt: 'Which environment is episodic?',
		options: ['Taxi driving', 'Chess', 'Checking parts for defects', 'Crossword puzzle'],
		answer: 2,
		explanation: 'Each part is checked separately. One decision does not affect the next.',
		section: '#properties-of-task-environments'
	},
	{
		id: 't02-q7',
		type: 'single',
		prompt: 'When does a simple reflex agent work well?',
		options: [
			'When the environment is fully observable',
			'When the environment is partially observable',
			'When it has many goals',
			'Only when it has a utility function'
		],
		answer: 0,
		explanation: 'It uses only the current percept. So the percept must show everything it needs.',
		section: '#simple-reflex-agents'
	},
	{
		id: 't02-q8',
		type: 'single',
		prompt: 'What does a model-based reflex agent have that a simple reflex agent does not have?',
		options: ['Goals', 'A utility function', 'An internal state (memory)', 'Sensors'],
		answer: 2,
		explanation:
			'It remembers the parts of the world that it cannot see now, and updates this memory with a model.',
		section: '#model-based-reflex-agents'
	},
	{
		id: 't02-q9',
		type: 'single',
		prompt:
			'Two routes reach the same place. One is faster and one is safer. Which agent can compare how good they are?',
		options: [
			'Simple reflex agent',
			'Model-based reflex agent',
			'Goal-based agent',
			'Utility-based agent'
		],
		answer: 3,
		explanation:
			'A utility function gives each state a number that shows how good it is. A goal only says if the place is reached.',
		section: '#utility-based-agents'
	},
	{
		id: 't02-q10',
		type: 'single',
		prompt: 'Which part of a learning agent tells it how well it is doing?',
		options: ['Performance element', 'Critic', 'Learning element', 'Problem generator'],
		answer: 1,
		explanation:
			'The critic gives feedback. The learning element uses the feedback to improve the performance element.',
		section: '#learning-agents'
	},
	{
		id: 't02-q11',
		type: 'single',
		prompt: 'How is a rational agent different from a perfect agent?',
		options: [
			'A rational agent chooses the best expected action, but it does not know the real result',
			'A rational agent never makes a mistake',
			'A rational agent does not use sensors',
			'There is no difference'
		],
		answer: 0,
		explanation:
			'A rational agent uses the information it has. It cannot know the real result of an action before it acts.',
		section: '#what-rationality-depends-on'
	},
	{
		id: 't02-q12',
		type: 'multiple',
		prompt: 'Which properties describe the environment of a medical diagnosis system?',
		options: ['Partially observable', 'Episodic', 'Stochastic', 'Dynamic'],
		answer: [0, 2, 3],
		explanation:
			'The system cannot see everything about the patient, the results are not certain, and the patient can change while it thinks. Each decision affects later ones, so it is sequential.',
		section: '#examples-of-task-environments'
	}
];
