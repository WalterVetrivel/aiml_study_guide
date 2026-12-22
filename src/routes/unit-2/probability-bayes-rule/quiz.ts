import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't12-q1',
		type: 'single',
		prompt: 'What is a prior probability?',
		options: [
			'Belief in an event before any evidence',
			'Belief in an event after the evidence',
			'The probability of the evidence',
			'A probability that is always 1'
		],
		answer: 0,
		explanation:
			'The prior is the belief before the evidence. The posterior is the belief after the evidence.',
		section: '#prior-and-conditional-probability'
	},
	{
		id: 't12-q2',
		type: 'single',
		prompt: 'What is the formula for P(A | B)?',
		options: ['P(A) + P(B)', 'P(A ∩ B) / P(B)', 'P(A) P(B)', 'P(B) / P(A)'],
		answer: 1,
		explanation: 'Divide the probability of both events by the probability of the evidence B.',
		section: '#prior-and-conditional-probability'
	},
	{
		id: 't12-q3',
		type: 'single',
		prompt:
			'You roll two fair dice. The first die is 5. What is the probability that the total is 11?',
		options: ['1/36', '1/18', '1/6', '1/2'],
		answer: 2,
		explanation: 'The second die must be 6. The probability of this is 1/6.',
		section: '#worked-example-two-dice'
	},
	{
		id: 't12-q4',
		type: 'single',
		prompt: 'When are A and B independent?',
		options: [
			'When P(A ∩ B) = P(A) P(B)',
			'When P(A) = P(B)',
			'When P(A ∩ B) = 1',
			'When P(A) = 0.5'
		],
		answer: 0,
		explanation: 'If they are independent, B does not change the probability of A.',
		section: '#independence'
	},
	{
		id: 't12-q5',
		type: 'single',
		prompt: "Which formula is Bayes' rule?",
		options: [
			'P(A | B) = P(A) / P(B)',
			'P(A | B) = P(B | A) P(A) / P(B)',
			'P(A | B) = P(B) / (P(B | A) P(A))',
			'P(A | B) = P(A) P(B)'
		],
		answer: 1,
		explanation: 'Posterior = likelihood × prior ÷ evidence.',
		section: '#bayes-rule'
	},
	{
		id: 't12-q6',
		type: 'single',
		prompt: "In Bayes' rule, what is P(B | A) called?",
		options: ['Prior', 'Posterior', 'Evidence', 'Likelihood'],
		answer: 3,
		explanation: 'The likelihood is how probable the evidence B is if A is true.',
		section: '#key-terms'
	},
	{
		id: 't12-q7',
		type: 'single',
		prompt: 'P(s | m) = 0.7, P(m) = 1/50,000 and P(s) = 0.01. What is P(m | s)?',
		options: ['0.7', '0.014', '0.0014', '0.00002'],
		answer: 2,
		explanation: 'P(m | s) = 0.7 × 0.00002 ÷ 0.01 = 0.0014.',
		section: '#worked-example-meningitis'
	},
	{
		id: 't12-q8',
		type: 'single',
		prompt:
			'40% of emails are spam. “Offer” is in 50% of spam emails and 5% of other emails. What is P(offer)?',
		options: ['0.55', '0.23', '0.20', '0.025'],
		answer: 1,
		explanation: 'P(offer) = 0.5 × 0.4 + 0.05 × 0.6 = 0.23.',
		section: '#worked-example-spam-email'
	}
];
