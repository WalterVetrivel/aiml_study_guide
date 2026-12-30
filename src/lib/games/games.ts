/** The mini-games, in order. The Games page and the badges read from this file. */
export type GameId =
	| 'dust-duty'
	| 'city-courier'
	| 'stick-detective'
	| 'dont-get-fired'
	| 'orchard-duel'
	| 'timetable-tamer'
	| 'cave-of-clues'
	| 'foggy-valley'
	| 'twenty-questions'
	| 'pizza-hubs';

export interface Game {
	id: GameId;
	title: string;
	/** What the student does, in one sentence */
	summary: string;
	/** Ids of the topics that the game practises */
	topics: string[];
	/** Earned by finishing the last level */
	badge: string;
	/** The names of the levels. A game without them is not built yet. */
	levels?: string[];
}

export const games: Game[] = [
	{
		id: 'dust-duty',
		title: 'Dust Duty',
		summary:
			'Write the rules of a robot vacuum cleaner, and clean the house before the battery runs out.',
		topics: ['t02', 't03'],
		badge: 'Agent designer',
		levels: ['Two rooms', 'Save power', 'Dark house', 'Dust returns', 'Low battery']
	},
	{
		id: 'city-courier',
		title: 'City Courier',
		summary: 'Choose a search algorithm to find the route, then drive it before time runs out.',
		topics: ['t04', 't05'],
		badge: 'Route finder',
		levels: ['Quiet town', 'Rush hour', 'Tight clock', 'Broken signs']
	},
	{
		id: 'stick-detective',
		title: 'Stick Detective',
		summary: "Use clues and Bayes' rule to find out who took the last samosa.",
		topics: ['t12'],
		badge: 'Bayes detective',
		levels: ['Crumbs', 'Second clue', 'Rare fever', 'Your call']
	},
	{
		id: 'dont-get-fired',
		title: "Don't Get Fired",
		summary: 'Choose the right algorithm for each task, make a profit and keep the boss happy.',
		topics: ['t18', 't19', 't25', 't28', 't30', 't32', 't33', 't38'],
		badge: 'Star analyst',
		levels: ['New job', 'No labels', 'Costly mistakes', 'Bad models']
	},
	{
		id: 'orchard-duel',
		title: 'Orchard Duel',
		summary: 'Pick mangoes against a clever robot, and cut the branches that cannot help you.',
		topics: ['t06'],
		badge: 'Game tree master',
		levels: ['First climb', 'Think ahead', 'The saw', 'Two players', 'Best first']
	},
	{
		id: 'timetable-tamer',
		title: 'Timetable Tamer',
		summary: 'Calm a wild timetable: give each class a time and a room without a clash.',
		topics: ['t07', 't08'],
		badge: 'Constraint master',
		levels: ['First timetable', 'Take it back', 'Look ahead', 'Busy day', 'Quick repair']
	},
	{
		id: 'cave-of-clues',
		title: 'Cave of Clues',
		summary: 'Use logic to prove which rooms are safe, and find the gem before the light goes out.',
		topics: ['t10'],
		badge: 'Logic explorer',
		levels: ['Quiet rooms', 'Warning boards', 'Notes on the wall', 'Hungry monster', 'Every cave']
	},
	{
		id: 'foggy-valley',
		title: 'Foggy Valley',
		summary: 'Walk down a hill in thick fog. Choose the learning rate, and find the camp.',
		topics: ['t23'],
		badge: 'Descent guide',
		levels: ['First steps', 'Narrow valley', 'Eight guides', 'Noisy guides', 'Two valleys']
	},
	{
		id: 'twenty-questions',
		title: 'Twenty Questions',
		summary: 'Find the mystery animal. Ask the question that tells you the most, not a lucky one.',
		topics: ['t30'],
		badge: 'Master of questions',
		levels: ['Cut in half', 'Three answers', 'Lunch time', 'New animal', 'The whole tree']
	},
	{
		id: 'pizza-hubs',
		title: 'Pizza Hubs',
		summary: 'Choose where pizza hubs open, and let k-means move them until no pizza is late.',
		topics: ['t38'],
		badge: 'Cluster chef',
		levels: ['Two hubs', 'Good starts', 'How many?', 'Far away', 'Big town']
	}
];

export const gameById = (id: GameId) => games.find((game) => game.id === id)!;
export const gamePath = (id: GameId) => `/games/${id}`;
/** The games that a student can play now and that practise this topic */
export const gamesForTopic = (topic: string) =>
	games.filter((game) => game.levels && game.topics.includes(topic));
