/** The poses, moods and states that the drawings of the games can show */
export type RobotMood = 'ready' | 'cleaning' | 'happy' | 'thinking' | 'flat';
export type Direction = 'up' | 'left' | 'right' | 'down';

export type Pose = 'stand' | 'step' | 'wave' | 'shrug' | 'think' | 'caught' | 'cheer';
export type Clue = 'crumbs' | 'oil' | 'fever' | 'samosa';
/** Not checked, matches the clue, is out of the case, or is found guilty */
export type Tone = 'plain' | 'match' | 'out' | 'guilty';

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
