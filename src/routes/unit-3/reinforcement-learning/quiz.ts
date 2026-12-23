import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't20-q1',
		type: 'single',
		prompt: 'What does an RL agent try to maximise?',
		options: [
			'The number of states',
			'The number of labels',
			'The cumulative reward',
			'The learning rate'
		],
		answer: 2,
		explanation: 'The agent wants the largest total reward over time.',
		section: '#reinforcement-learning'
	},
	{
		id: 't20-q2',
		type: 'single',
		prompt: 'What is a policy?',
		options: [
			'The strategy that says which action to take in each state',
			'The reward for an action',
			'The current situation',
			'The world outside the agent'
		],
		answer: 0,
		explanation: 'The policy π maps states to actions.',
		section: '#key-components-of-reinforcement-learning'
	},
	{
		id: 't20-q3',
		type: 'single',
		prompt: 'An agent tries a new action to learn what it does. What is this called?',
		options: ['Exploitation', 'Exploration', 'Discounting', 'Evaluation'],
		answer: 1,
		explanation: 'Exploration means trying new actions. Exploitation uses the best-known action.',
		section: '#exploration-and-exploitation'
	},
	{
		id: 't20-q4',
		type: 'single',
		prompt: 'In ε-greedy with ε = 0.2, how often does the agent choose a random action?',
		options: ['80% of the time', 'Never', 'Always', '20% of the time'],
		answer: 3,
		explanation: 'With probability ε the agent explores.',
		section: '#exploration-and-exploitation'
	},
	{
		id: 't20-q5',
		type: 'numeric',
		prompt:
			'Q(s, a) = 4, R = 2, α = 0.5, γ = 1, and the largest Q-value in the next state is 6. What is the new Q(s, a) with Q-learning?',
		answer: 6,
		explanation: '4 + 0.5 × [2 + 1 × 6 − 4] = 4 + 0.5 × 4 = 6.',
		section: '#worked-example-an-update-with-a-large-reward'
	},
	{
		id: 't20-q6',
		type: 'single',
		prompt: 'Why is SARSA called on-policy?',
		options: [
			'It uses a table',
			'It never explores',
			'It learns the value of the policy that the agent really follows',
			'It needs a model of the environment'
		],
		answer: 2,
		explanation: 'SARSA updates with the next action that the agent will take.',
		section: '#differences-between-q-learning-and-sarsa'
	},
	{
		id: 't20-q7',
		type: 'single',
		prompt: 'In actor-critic methods, what does the critic do?',
		options: [
			'It updates the policy',
			'It evaluates the policy using a value function',
			'It chooses random actions',
			'It creates the environment'
		],
		answer: 1,
		explanation: 'The actor updates the policy and the critic evaluates it.',
		section: '#techniques-in-reinforcement-learning'
	},
	{
		id: 't20-q8',
		type: 'order',
		prompt: 'Put the steps of one interaction between an RL agent and its environment in order.',
		options: [
			'The agent chooses an action',
			'The agent updates its Q-values or policy',
			'The agent observes the state',
			'The environment returns a new state and a reward'
		],
		answer: [2, 0, 3, 1],
		explanation: 'This loop repeats many times.',
		section: '#working-of-reinforcement-learning'
	},
	{
		id: 't20-q9',
		type: 'numeric',
		prompt:
			'Q(s, a) = 2, R = 10, α = 0.5 and γ = 0.9. The agent will take an action with Q-value 3 next. What is the new Q(s, a) with SARSA?',
		answer: 7.35,
		tolerance: 0.01,
		explanation: '2 + 0.5 × (10 + 0.9 × 3 − 2) = 2 + 0.5 × 10.7 = 7.35.',
		section: '#worked-example-an-update-with-a-large-reward'
	},
	{
		id: 't20-q10',
		type: 'single',
		prompt: 'An agent gets a reward only at the end of a long game. What is this challenge called?',
		options: ['Sparse rewards', 'Overfitting', 'Saddle point', 'Discount factor'],
		answer: 0,
		explanation:
			'Rewards that are rare or late are called sparse rewards. They make learning slow.',
		section: '#other-challenges'
	}
];
