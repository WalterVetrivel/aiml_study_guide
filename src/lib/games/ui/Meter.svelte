<script lang="ts">
	/** Something that runs out, or a target that fills up: battery, time, trust or money */
	import {
		AlarmClock,
		BatteryMedium,
		Bot,
		CalendarDays,
		CircleQuestionMark,
		Clock,
		Coins,
		Dices,
		DoorOpen,
		Flashlight,
		Footprints,
		Handshake,
		IndianRupee,
		Mountain,
		MousePointerClick,
		Package,
		Signpost,
		TriangleAlert,
		Trophy
	} from '@lucide/svelte';

	interface Props {
		kind:
			| 'battery'
			| 'time'
			| 'trust'
			| 'money'
			| 'score'
			| 'parcels'
			| 'coins'
			| 'robot'
			| 'moves'
			| 'clashes'
			| 'light'
			| 'boards'
			| 'rooms'
			| 'steps'
			| 'height'
			| 'questions'
			| 'mystery'
			| 'late'
			| 'days';
		label: string;
		value: number;
		max: number;
		/** The value in words, such as "₹40,000" */
		text?: string;
	}

	let { kind, label, value, max, text }: Props = $props();
	const icons = {
		battery: BatteryMedium,
		time: Clock,
		trust: Handshake,
		money: IndianRupee,
		score: Trophy,
		parcels: Package,
		coins: Coins,
		robot: Bot,
		moves: MousePointerClick,
		clashes: TriangleAlert,
		light: Flashlight,
		boards: Signpost,
		rooms: DoorOpen,
		steps: Footprints,
		height: Mountain,
		questions: CircleQuestionMark,
		mystery: Dices,
		late: AlarmClock,
		days: CalendarDays
	};
	const Icon = $derived(icons[kind]);
	const share = $derived(Math.max(0, Math.min(1, value / max)));
	const low = $derived(
		['battery', 'time', 'trust', 'moves', 'light', 'steps', 'questions'].includes(kind) &&
			share <= 0.25
	);
</script>

<div class={['meter', { low }]}>
	<Icon size={18} aria-hidden="true" />
	<span class="label">{label}</span>
	<span class="value">{text ?? `${value} of ${max}`}</span>
	<svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
		<rect class="track" width="100" height="6" /><rect
			class="fill"
			width={share * 100}
			height="6"
		/>
	</svg>
</div>

<style>
	.meter {
		display: grid;
		grid-template-columns: auto 1fr auto;
		gap: 2px var(--space-2);
		align-items: center;
		font-size: var(--text-small);
	}
	.value {
		font-weight: 700;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.meter > :global(:first-child) {
		min-width: 18px;
	}
	svg {
		grid-column: 1 / -1;
		width: 100%;
		height: 6px;
		border-radius: var(--radius);
	}
	.track {
		fill: var(--line);
	}
	.fill {
		fill: var(--second-strong);
	}
	.low .fill {
		fill: var(--art-alarm);
	}
	.low .value {
		color: var(--incorrect);
	}
</style>
