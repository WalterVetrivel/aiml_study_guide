/**
 * Step-through state for any algorithm that unfolds in steps.
 * The algorithm produces the full list of steps up front, so stepping back is exact.
 */
import { settings } from '#lib/stores/settings.svelte';

export interface Step {
	/** One plain sentence describing what happens in this step */
	caption: string;
}

export class Stepper<S extends Step> {
	steps = $state<S[]>([]);
	index = $state(0);
	playing = $state(false);
	#timer: ReturnType<typeof setInterval> | null = null;

	constructor(
		steps: S[],
		public intervalMs = 1200
	) {
		this.steps = steps;
	}

	get current(): S {
		return this.steps[this.index];
	}
	get atStart() {
		return this.index === 0;
	}
	get atEnd() {
		return this.index >= this.steps.length - 1;
	}
	get total() {
		return this.steps.length;
	}

	setSteps(steps: S[]) {
		this.pause();
		this.steps = steps;
		this.index = 0;
	}

	next = () => {
		if (!this.atEnd) this.index += 1;
		else this.pause();
	};

	prev = () => {
		if (!this.atStart) this.index -= 1;
	};

	reset = () => {
		this.pause();
		this.index = 0;
	};

	play = () => {
		if (settings.reduceMotion || this.playing) return;
		if (this.atEnd) this.index = 0;
		this.playing = true;
		this.#timer = setInterval(this.next, this.intervalMs);
	};

	pause = () => {
		this.playing = false;
		if (this.#timer) clearInterval(this.#timer);
		this.#timer = null;
	};

	/** Arrow keys step when the figure has focus */
	onkeydown = (e: KeyboardEvent) => {
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
		if (e.key === 'ArrowRight') {
			e.preventDefault();
			this.next();
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			this.prev();
		} else if (e.key === 'Home') {
			e.preventDefault();
			this.reset();
		}
	};
}
