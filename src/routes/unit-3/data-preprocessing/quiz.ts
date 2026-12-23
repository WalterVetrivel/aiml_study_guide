import type { QuizQuestion } from '#lib/components/quiz/types';

export const quiz: QuizQuestion[] = [
	{
		id: 't21-q1',
		type: 'single',
		prompt: 'Which step of data preprocessing removes duplicate rows?',
		options: ['Data splitting', 'Data cleaning', 'Data reduction', 'Data collection'],
		answer: 1,
		explanation: 'Cleaning handles missing values, duplicates, outliers and noise.',
		section: '#data-cleaning'
	},
	{
		id: 't21-q2',
		type: 'numeric',
		prompt: 'A feature has minimum 10 and maximum 50. What is the normalised value of 20?',
		answer: 0.25,
		tolerance: 0.001,
		explanation: '(20 − 10) ÷ (50 − 10) = 10 ÷ 40 = 0.25.',
		section: '#normalisation-and-standardisation'
	},
	{
		id: 't21-q3',
		type: 'numeric',
		prompt: 'A feature has mean 50 and standard deviation 5. What is the standardised value of 60?',
		answer: 2,
		explanation: '(60 − 50) ÷ 5 = 2.',
		section: '#normalisation-and-standardisation'
	},
	{
		id: 't21-q4',
		type: 'single',
		prompt:
			'Glucose values are 90, 95, 100 and 400, and one is missing. Which value is the safest to fill in?',
		options: ['The mean', 'The median', 'The maximum', 'Zero'],
		answer: 1,
		explanation: 'The value 400 is an outlier. It changes the mean a lot, but not the median.',
		section: '#worked-example-a-missing-value'
	},
	{
		id: 't21-q5',
		type: 'single',
		prompt:
			'Which encoding is best for the feature "city", with values Salem, Chennai and Madurai?',
		options: ['Label encoding', 'Log transformation', 'One-hot encoding', 'Normalisation'],
		answer: 2,
		explanation: 'The cities have no order, so each one gets its own column.',
		section: '#encoding-categorical-data'
	},
	{
		id: 't21-q6',
		type: 'single',
		prompt: 'Recursive feature elimination (RFE) is which kind of method?',
		options: ['Filter method', 'Wrapper method', 'Embedded method', 'Scaling method'],
		answer: 1,
		explanation: 'Wrapper methods train a model on different sets of features.',
		section: '#methods-of-feature-selection'
	},
	{
		id: 't21-q7',
		type: 'single',
		prompt: 'From which data should we find the mean and standard deviation for scaling?',
		options: ['The whole dataset', 'The test set', 'The validation set', 'The training set only'],
		answer: 3,
		explanation: 'Using the test set would leak information into the training.',
		section: '#data-reduction-and-splitting'
	},
	{
		id: 't21-q8',
		type: 'single',
		prompt: 'Taking the hour from a timestamp is an example of what?',
		options: ['Feature extraction', 'Removing outliers', 'Data integration', 'Data splitting'],
		answer: 0,
		explanation: 'Feature extraction gets new features from existing ones.',
		section: '#feature-engineering'
	},
	{
		id: 't21-q9',
		type: 'numeric',
		prompt: 'Q1 = 14 and Q3 = 19. Above which value is a data point an outlier?',
		answer: 26.5,
		explanation: 'IQR = 5. The upper limit is 19 + 1.5 × 5 = 26.5.',
		section: '#worked-example-an-outlier'
	},
	{
		id: 't21-q10',
		type: 'single',
		prompt:
			'Temperatures were recorded every hour, and one reading is missing. Which method fits best?',
		options: ['Delete the column', 'Mode', 'Interpolation', 'One-hot encoding'],
		answer: 2,
		explanation:
			'The data is in time order, so we can estimate the value from the readings before and after it.',
		section: '#methods-for-missing-values'
	},
	{
		id: 't21-q11',
		type: 'numeric',
		prompt:
			'The ages 20, 35, 30, 40 and 50 have mean 35 and standard deviation 10. What is the standardised value of 50?',
		answer: 1.5,
		explanation: 'z = (50 − 35) ÷ 10 = 1.5.',
		section: '#worked-example-filling-and-scaling'
	}
];
