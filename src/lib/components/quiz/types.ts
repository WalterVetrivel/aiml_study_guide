export type QuestionType = 'single' | 'multiple' | 'numeric' | 'order';

export interface QuizQuestion {
	id: string;
	/** The id of its topic, in unit and custom quizzes */
	topic?: string;
	type: QuestionType;
	prompt: string;
	/** Options for single and multiple choice; the items to put in order for 'order' */
	options?: string[];
	/**
	 * single: index of the correct option
	 * multiple: indexes of all correct options
	 * numeric: the correct number
	 * order: the option indexes in the correct order
	 */
	answer: number | number[];
	/** For numeric questions: how far from the answer still counts as correct */
	tolerance?: number;
	/** Why the answer is correct, in plain words */
	explanation: string;
	/** Anchor of the section that teaches this, for example "#a-star-search" */
	section?: string;
}
