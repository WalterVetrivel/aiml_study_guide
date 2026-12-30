/** The poses, moods and states that the drawings of the games can show */
export type RobotMood = 'ready' | 'cleaning' | 'happy' | 'thinking' | 'flat' | 'cheer' | 'grimace';
export type Direction = 'up' | 'left' | 'right' | 'down';

export type Pose = 'stand' | 'step' | 'wave' | 'shrug' | 'think' | 'caught' | 'cheer';
export type Clue = 'crumbs' | 'oil' | 'fever' | 'samosa';
/** Not checked, matches the clue, is out of the case, or is found guilty */
export type Tone = 'plain' | 'match' | 'out' | 'guilty';

/** The timetable monster of Timetable Tamer */
export type BeastMood = 'grumpy' | 'angry' | 'worried' | 'happy';

/** What a room of Cave of Clues can show */
export type Sign =
	'pit' | 'maybe' | 'board' | 'safe' | 'gem' | 'breeze' | 'smell' | 'note' | 'monster' | 'asleep';

/** The animals of Twenty Questions */
export type AnimalName =
	| 'cow'
	| 'goat'
	| 'lion'
	| 'cat'
	| 'rabbit'
	| 'bat'
	| 'parrot'
	| 'eagle'
	| 'penguin'
	| 'fish'
	| 'snake'
	| 'crocodile'
	| 'frog';

export type Mood = 'calm' | 'happy' | 'angry' | 'worried' | 'thinking';
export type Verdict = 'approved' | 'rejected';

export const roomNames = {
	living: 'Living room',
	kitchen: 'Kitchen',
	bedroom: 'Bedroom',
	study: 'Study',
	dining: 'Dining room',
	bathroom: 'Bathroom',
	hall: 'Hall',
	balcony: 'Balcony',
	store: 'Store room'
};
export type RoomKind = keyof typeof roomNames;
export const rooms = Object.keys(roomNames) as RoomKind[];

/** A short question about what just happened in a level */
export interface Puzzle {
	question: string;
	options: string[];
	/** The index of the right option */
	answer: number;
	why: string;
}

/** The section of a topic page that explains a level */
export interface Lesson {
	path: string;
	title: string;
}
