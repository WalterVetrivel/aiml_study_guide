import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't29-q1',
		type: 'single',
		prompt: 'What does an SVM maximise?',
		options: [
			'The number of support vectors',
			'The margin between the classes',
			'The training error',
			'The number of features'
		],
		answer: 1,
		explanation: 'SVM is also called a maximum margin classifier.',
		section: '#support-vector-machine'
	},
	{
		id: 't29-q2',
		type: 'single',
		prompt: 'What are support vectors?',
		options: [
			'All training points',
			'Points that are far from the hyperplane',
			'The weights of the model',
			'The training points closest to the hyperplane'
		],
		answer: 3,
		explanation: 'They decide where the hyperplane goes.',
		section: '#key-terms'
	},
	{
		id: 't29-q3',
		type: 'numeric',
		prompt: 'In an SVM, the length of w is 4. What is the margin?',
		answer: 0.5,
		tolerance: 0.001,
		explanation: 'Margin = 2 ÷ 4 = 0.5.',
		section: '#hard-margin-svm'
	},
	{
		id: 't29-q4',
		type: 'single',
		prompt: 'What is the job of the slack variables ξ in an SVM?',
		options: [
			'They allow some points to be inside the margin or on the wrong side',
			'They add new features',
			'They choose the kernel',
			'They make all weights zero'
		],
		answer: 0,
		explanation: 'They are used in the soft margin SVM.',
		section: '#soft-margin-svm'
	},
	{
		id: 't29-q5',
		type: 'single',
		prompt: 'In a soft margin SVM, C is very large. What do we expect?',
		options: [
			'A wide margin and many errors',
			'No support vectors',
			'A narrow margin and a risk of overfitting',
			'A random boundary'
		],
		answer: 2,
		explanation: 'A large C gives a high penalty for each training error.',
		section: '#soft-margin-svm'
	},
	{
		id: 't29-q6',
		type: 'single',
		prompt: 'One class is a ring around the other. Which kernel is a good choice for an SVM?',
		options: ['Linear', 'RBF', 'No kernel', 'Any kernel gives the same result'],
		answer: 1,
		explanation:
			'No straight line can separate a ring from its centre. The RBF kernel gives a curved boundary.',
		section: '#kernel-trick'
	},
	{
		id: 't29-q7',
		type: 'numeric',
		prompt: 'For w = (0.5, 0.5) and b = −2, what is f(x) for the point (1, 2)?',
		answer: -0.5,
		tolerance: 0.001,
		explanation: '0.5 + 1 − 2 = −0.5, so the class is −1.',
		section: '#worked-example-two-points'
	},
	{
		id: 't29-q8',
		type: 'single',
		prompt: 'What is the advantage of the kernel trick?',
		options: [
			'It removes the training data',
			'It makes C unnecessary',
			'It works only for two features',
			'It works in a higher dimension without calculating the new features'
		],
		answer: 3,
		explanation: 'The kernel gives the dot product directly.',
		section: '#kernel-trick'
	},
	{
		id: 't29-q9',
		type: 'single',
		prompt: 'Which statement about SVM and logistic regression is true?',
		options: [
			'Both give probabilities directly',
			'Only the support vectors decide the SVM boundary',
			'Logistic regression finds the widest margin',
			'SVM cannot make non-linear boundaries'
		],
		answer: 1,
		explanation:
			'The SVM boundary depends only on the support vectors. Logistic regression uses all the training points.',
		section: '#differences-between-svm-and-logistic-regression'
	}
];
