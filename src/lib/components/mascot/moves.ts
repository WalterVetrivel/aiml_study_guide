/** What a parent can ask the mascot to do. Each promise ends when he has done it. */
export interface Moves {
	jump: (times?: number, height?: number) => Promise<void>;
	spin: () => Promise<void>;
	shake: () => Promise<void>;
}
