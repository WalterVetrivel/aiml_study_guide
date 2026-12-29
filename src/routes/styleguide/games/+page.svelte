<script lang="ts">
	/** Every drawing and control of the mini-games, to review the artwork in each theme */
	import {
		ArrowRight,
		Check,
		Hand,
		Map,
		Package,
		Play,
		Search,
		Sparkles,
		Volume2,
		X
	} from '@lucide/svelte';
	import { aStar } from '#lib/engines/search';
	import { SITE_NAME } from '#lib/data/nav';
	import { games } from '#lib/games/games';
	import Badge from '#lib/games/art/Badge.svelte';
	import Cover from '#lib/games/art/Cover.svelte';
	import Crowd from '#lib/games/art/Crowd.svelte';
	import Office from '#lib/games/art/Office.svelte';
	import Person from '#lib/games/art/Person.svelte';
	import Robot from '#lib/games/art/Robot.svelte';
	import Room from '#lib/games/art/Room.svelte';
	import Samosa from '#lib/games/art/Samosa.svelte';
	import Stamp from '#lib/games/art/Stamp.svelte';
	import StickFigure from '#lib/games/art/StickFigure.svelte';
	import CityMap from '#lib/games/city/CityMap.svelte';
	import CityScene from '#lib/games/city/CityScene.svelte';
	import type { Mark } from '#lib/games/city/scene';
	import { exits, routeProblem, sampleTown } from '#lib/games/city/town';
	import DPad from '#lib/games/ui/DPad.svelte';
	import Meter from '#lib/games/ui/Meter.svelte';
	import { play, sounds, type Sound } from '#lib/games/ui/sounds';
	import Stars from '#lib/games/ui/Stars.svelte';
	import {
		roomNames,
		rooms,
		type Clue,
		type Direction,
		type Mood,
		type Pose,
		type RobotMood,
		type Tone
	} from '#lib/games/types';
	import Phone from './Phone.svelte';

	const robotMoods: RobotMood[] = ['ready', 'cleaning', 'happy', 'thinking', 'flat'];
	const moods: Mood[] = ['calm', 'happy', 'angry', 'worried', 'thinking'];
	const poses: Pose[] = ['stand', 'step', 'wave', 'shrug', 'think', 'caught', 'cheer'];
	const clues: { clue: Clue; name: string }[] = [
		{ clue: 'crumbs', name: 'Crumbs' },
		{ clue: 'oil', name: 'Oily fingers' },
		{ clue: 'fever', name: 'Fever' },
		{ clue: 'samosa', name: 'Samosa' }
	];
	const tones: { tone: Tone; name: string }[] = [
		{ tone: 'plain', name: 'Not checked' },
		{ tone: 'match', name: 'Matches' },
		{ tone: 'out', name: 'Out of the case' },
		{ tone: 'guilty', name: 'Guilty' }
	];
	const stars = [0, 1, 2, 3] as const;
	const kinds = Object.keys(sounds) as Sound[];

	// 9 of 10 guilty and 18 of 90 innocent students have crumbs
	const crowd: Tone[] = Array.from({ length: 100 }, (_, i) =>
		i % 11 === 3 && i < 97 ? 'guilty' : i % 5 === 1 ? 'match' : 'out'
	);
	const guilty = crowd.filter((t) => t === 'guilty').length;
	const matching = crowd.filter((t) => t === 'match').length;

	let van = $state(sampleTown.start);
	let minutes = $state(0);
	const ways = $derived(exits(sampleTown, van));
	// What A* searched, what was waiting when it stopped, and the route it found
	const found = aStar(routeProblem(sampleTown));
	const last = found.steps.at(-1);
	const marks: Partial<Record<string, Mark>> = {};
	for (const { key } of last?.frontier ?? []) marks[key] = 'waiting';
	for (const key of last?.explored ?? []) marks[key] = 'searched';
	for (const key of found.path ?? []) marks[key] = 'route';
	marks[sampleTown.goal] = 'goal';

	function move(way: Direction) {
		const road = ways[way];
		if (!road) return;
		van = road.to;
		minutes += road.cost;
	}
</script>

<svelte:head>
	<title>Game artwork | {SITE_NAME}</title>
</svelte:head>

<div class="page">
	<h1>Game artwork</h1>
	<p class="lead">
		The characters, scenes and controls of the four mini-games. Change the theme or turn on dark
		mode to see them in other colours.
	</p>

	<section>
		<h2 id="covers">Game cards and badges</h2>
		<div class="covers">
			{#each games as game (game.id)}
				<article>
					<Cover game={game.id} />
					<h3>{game.title}</h3>
					<p>{game.summary}</p>
					<div class="badges">
						<span class="badge"><Badge game={game.id} /></span>
						<span class="badge"><Badge game={game.id} earned /></span>
						<span>{game.badge}: not yet, and earned</span>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section>
		<h2 id="screens">Screens on a phone</h2>
		<p>
			Sketches of a level in each game. The levels are not built yet. In City Courier, the D-pad
			drives the van.
		</p>
		<div class="phones">
			<Phone title="Dust Duty" level="Level 2">
				{#snippet meters()}
					<Meter kind="battery" label="Battery" value={7} max={12} /><Meter
						kind="score"
						label="Score"
						value={14}
						max={20}
					/>
				{/snippet}
				{#snippet scene()}
					<svg
						viewBox="0 0 400 170"
						role="img"
						aria-label="The robot cleans the living room. The kitchen is dirty."
					>
						<Room kind="living" /><g transform="translate(200,0)">
							<Room kind="kitchen" dirt={2} />
						</g>
						<g transform="translate(100,136)"><Robot mood="happy" facing="right" /></g>
					</svg>
				{/snippet}
				<ol class="rules">
					<li>
						<span>If</span> the room is dirty <ArrowRight size={16} aria-hidden="true" />
						<strong>Clean</strong>
					</li>
					<li>
						<span>If</span> both rooms are clean <ArrowRight size={16} aria-hidden="true" />
						<strong>Stop</strong>
					</li>
					<li>
						<span>If</span> in the living room <ArrowRight size={16} aria-hidden="true" />
						<strong>Go right</strong>
					</li>
					<li class="empty">Add a rule</li>
				</ol>
				<button type="button" class="btn primary">
					<Play size={18} aria-hidden="true" /> Run the robot
				</button>
			</Phone>

			<Phone title="City Courier" level="Level 2">
				{#snippet meters()}
					<Meter
						kind="time"
						label="Time"
						value={Math.max(0, 20 - minutes)}
						max={20}
						text={`${Math.max(0, 20 - minutes)} min`}
					/><Meter kind="score" label="Parcels" value={1} max={3} />
				{/snippet}
				{#snippet scene()}<div class="view">
						<CityScene town={sampleTown} {van} {marks} />
					</div>{/snippet}
				<p class="say" aria-live="polite">The van is at junction {van}.</p>
				<div class="play">
					<DPad onmove={move} open={Object.keys(ways) as Direction[]} />
					<div class="actions">
						<button type="button" class="btn"><Map size={18} aria-hidden="true" /> Map</button>
						<button
							type="button"
							class="btn primary"
							onclick={() => ((van = sampleTown.start), (minutes = 0))}
						>
							<Package size={18} aria-hidden="true" /> Deliver
						</button>
					</div>
				</div>
			</Phone>

			<Phone title="Stick Detective" level="Case 1">
				{#snippet meters()}
					<Meter kind="trust" label="Trust" value={3} max={3} /><Meter
						kind="score"
						label="Cases"
						value={0}
						max={4}
					/>
				{/snippet}
				{#snippet scene()}<Crowd
						tones={crowd}
						label={`Of 100 students, ${guilty} guilty and ${matching} innocent students have crumbs.`}
					/>{/snippet}
				<p class="say">
					Crumbs are on {guilty} of the 10 guilty students, and on {matching} of the other 90. One student
					with crumbs is in front of you. How likely is it that they are guilty?
				</p>
				<div class="choices">
					<button type="button" class="btn">90%</button><button type="button" class="btn">
						50%
					</button><button type="button" class="btn">33%</button>
				</div>
				<div class="choices two">
					<button type="button" class="btn">
						<Search size={18} aria-hidden="true" /> New clue
					</button><button type="button" class="btn primary">
						<Hand size={18} aria-hidden="true" /> Accuse
					</button>
				</div>
			</Phone>

			<Phone title="Don't Get Fired" level="Quarter 1">
				{#snippet meters()}
					<Meter kind="trust" label="Trust" value={1} max={5} /><Meter
						kind="money"
						label="Profit"
						value={4}
						max={10}
						text="₹4 lakh"
					/>
				{/snippet}
				{#snippet scene()}
					<svg
						viewBox="0 0 480 270"
						role="img"
						aria-label="The boss is angry and has rejected the plan. The analyst is worried."
					>
						<Office boss="angry" analyst="worried" verdict="rejected" />
					</svg>
				{/snippet}
				<p class="say">
					<strong>Boss:</strong> Ten customers in every hundred leave us. Find them before they go.
				</p>
				<div class="stack">
					<button type="button" class="btn">Linear regression</button><button
						type="button"
						class="btn"
					>
						Logistic regression
					</button><button type="button" class="btn">K-means clustering</button>
				</div>
				<button type="button" class="btn primary">
					<Check size={18} aria-hidden="true" /> Show the boss
				</button>
			</Phone>
		</div>
	</section>

	<section>
		<h2 id="dust-duty">Dust Duty</h2>
		<h3>The robot</h3>
		<ul class="row">
			{#each robotMoods as mood (mood)}<li>
					<svg viewBox="-62 -82 124 116" aria-hidden="true"><Robot {mood} /></svg>{mood}
				</li>{/each}
			<li>
				<svg viewBox="-62 -82 124 116" aria-hidden="true"><Robot facing="left" /></svg>facing left
			</li>
			<li>
				<svg viewBox="-62 -82 124 116" aria-hidden="true"><Robot facing="up" /></svg>facing away
			</li>
		</ul>
		<h3>The rooms</h3>
		<ul class="row wide">
			{#each rooms as kind, i (kind)}
				<li>
					<svg viewBox="0 0 200 170" aria-hidden="true">
						<Room {kind} dirt={([0, 1, 2] as const)[i % 3]} />
					</svg>{roomNames[kind]}, {['clean', 'dirty', 'very dirty'][i % 3]}
				</li>
			{/each}
			<li>
				<svg viewBox="0 0 200 170" aria-hidden="true"><Room kind="hall" dark /></svg>A room the
				robot cannot see
			</li>
		</ul>
	</section>

	<section>
		<h2 id="city-courier">City Courier</h2>
		<div class="city">
			<div class="big"><CityScene town={sampleTown} {van} {marks} /></div>
			<CityMap
				town={sampleTown}
				{van}
				{marks}
				label={`Map of the town. The van is at ${van} and the parcel goes to ${sampleTown.goal}. The roads from K to N have a traffic jam.`}
			/>
		</div>
		<p>
			Use the D-pad on the phone sketch, or this one, to drive. The map shows a real run of A*. A
			dashed circle is waiting to be searched, a pale one is searched, and a solid one is on the
			route.
		</p>
		<DPad onmove={move} open={Object.keys(ways) as Direction[]} />
	</section>

	<section>
		<h2 id="stick-detective">Stick Detective</h2>
		<ul class="row">
			{#each poses as pose (pose)}<li>
					<svg viewBox="-34 -112 68 118" aria-hidden="true"><StickFigure {pose} /></svg>{pose}
				</li>{/each}
			<li>
				<svg viewBox="-36 -122 88 128" aria-hidden="true">
					<StickFigure detective pose="step" />
				</svg>the detective
			</li>
		</ul>
		<h3>Clues and results</h3>
		<ul class="row">
			{#each clues as { clue, name } (clue)}<li>
					<svg viewBox="-34 -112 68 118" aria-hidden="true">
						<StickFigure clues={[clue]} />
					</svg>{name}
				</li>{/each}
			{#each tones as { tone, name } (tone)}<li>
					<svg viewBox="-34 -112 68 118" aria-hidden="true"><StickFigure {tone} /></svg>{name}
				</li>{/each}
			<li><svg viewBox="-80 -50 160 90" aria-hidden="true"><Samosa /></svg>The samosas</li>
			<li><svg viewBox="-80 -50 160 90" aria-hidden="true"><Samosa count={0} /></svg>All gone</li>
		</ul>
	</section>

	<section>
		<h2 id="dont-get-fired">Don't Get Fired</h2>
		<div class="offices">
			<svg viewBox="0 0 480 270" role="img" aria-label="The boss approves the plan">
				<Office boss="happy" analyst="happy" verdict="approved" />
			</svg>
			<svg viewBox="0 0 480 270" role="img" aria-label="The analyst is fired and carries a box">
				<Office boss="angry" fired />
			</svg>
		</div>
		<ul class="row">
			{#each moods as mood (mood)}<li>
					<svg viewBox="-62 -168 124 170" aria-hidden="true">
						<Person who="boss" {mood} />
					</svg>{mood}
				</li>{/each}
			{#each moods as mood (mood)}<li>
					<svg viewBox="-62 -168 124 252" aria-hidden="true">
						<Person who="analyst" {mood} />
					</svg>{mood}
				</li>{/each}
		</ul>
		<ul class="row wide">
			<li>
				<svg viewBox="-85 -36 170 72" role="img" aria-label="Approved">
					<Stamp verdict="approved" />
				</svg>
			</li>
			<li>
				<svg viewBox="-85 -36 170 72" role="img" aria-label="Rejected">
					<Stamp verdict="rejected" />
				</svg>
			</li>
		</ul>
	</section>

	<section>
		<h2 id="shared">Shared by every game</h2>
		<h3>Stars and meters</h3>
		<div class="row">
			{#each stars as count (count)}<Stars {count} />{/each}
		</div>
		<div class="meters">
			<Meter kind="battery" label="Battery" value={9} max={12} /><Meter
				kind="battery"
				label="Battery, low"
				value={2}
				max={12}
			/>
			<Meter kind="time" label="Time" value={11} max={20} text="11 min" /><Meter
				kind="trust"
				label="Trust"
				value={3}
				max={5}
			/>
			<Meter kind="money" label="Profit" value={6} max={10} text="₹6 lakh" /><Meter
				kind="score"
				label="Score"
				value={14}
				max={20}
			/>
		</div>
		<h3>Right and wrong</h3>
		<div class="row">
			<p class="note right">
				<Check size={18} aria-hidden="true" /> Correct. The robot stops, so it saves power.
			</p>
			<p class="note wrong">
				<X size={18} aria-hidden="true" /> Not yet. The robot still moves when both rooms are clean.
			</p>
			<p class="note tip"><Sparkles size={18} aria-hidden="true" /> New best score</p>
		</div>
		<h3>Sounds</h3>
		<div class="row">
			{#each kinds as sound (sound)}<button type="button" class="btn" onclick={() => play(sound)}>
					<Volume2 size={18} aria-hidden="true" />
					{sound}
				</button>{/each}
		</div>
	</section>
</div>

<style>
	.page,
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
	}
	.page {
		gap: var(--space-7);
		padding: var(--space-4) 0 var(--space-6);
	}
	h3,
	p {
		margin: 0;
	}
	.covers {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: var(--space-4);
	}
	article {
		display: grid;
		gap: var(--space-3);
		align-content: start;
		padding: var(--space-4);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.badges {
		display: flex;
		gap: var(--space-3);
		align-items: center;
		color: var(--ink-muted);
		font-size: var(--text-small);
	}
	.badge {
		flex: none;
		width: 48px;
	}
	.phones {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: var(--space-5);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
		align-items: end;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.row li {
		width: 104px;
		margin: 0;
		color: var(--ink-muted);
		font-size: var(--text-small);
		text-align: center;
	}
	.wide li {
		width: min(100%, 220px);
	}
	li svg,
	.offices svg,
	.phones svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.offices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
		gap: var(--space-4);
	}
	.offices svg,
	.phones svg {
		border-radius: var(--radius);
	}
	.city {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
		gap: var(--space-4);
		align-items: start;
	}
	.big {
		height: 460px;
	}
	.view {
		height: 300px;
	}
	.play,
	.actions,
	.stack,
	.choices {
		display: grid;
		gap: var(--space-2);
	}
	.play {
		grid-template-columns: auto 1fr;
		gap: var(--space-4);
		align-items: center;
	}
	.choices {
		grid-template-columns: repeat(3, 1fr);
	}
	.two {
		grid-template-columns: 1fr 1fr;
	}
	:is(.stack, .choices, .actions) .btn,
	.phones .primary {
		justify-content: center;
		padding-inline: var(--space-2);
	}
	.rules {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rules li {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		align-items: center;
		margin: 0;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: var(--second-tint);
	}
	.rules span {
		font-weight: 700;
	}
	.rules .empty {
		border: 1px dashed var(--edge);
		background: none;
		color: var(--ink-muted);
	}
	.meters {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
		gap: var(--space-4);
	}
	.note {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
	}
	.right {
		background: var(--correct-tint);
	}
	.wrong {
		background: var(--incorrect-tint);
	}
	.tip {
		background: var(--note);
	}
</style>
