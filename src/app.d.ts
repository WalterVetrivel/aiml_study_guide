// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			/** The exam questions of a topic page */
			examQuestions?: import('#lib/questions/bank').AnsweredQuestion[];
		}
		// interface PageState {}
		// interface Platform {}
	}

	/** Made by scripts/outlines.ts */
	interface PageOutline {
		/** The ## headings of the page */
		sections: { id: string; text: string }[];
		keyPoints: boolean;
		formulas: boolean;
		quiz: boolean;
	}
}

export {};
