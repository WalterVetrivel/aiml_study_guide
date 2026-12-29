/** Short tones made by the browser, so there are no sound files. Off until the student turns them on. */
export type Sound = 'move' | 'clean' | 'right' | 'wrong' | 'win' | 'lose' | 'stamp';

/** [frequency in Hz, start and length in seconds, wave] */
type Note = [number, number, number, OscillatorType];

export const sounds: Record<Sound, Note[]> = {
	move: [[330, 0, 0.06, 'triangle']],
	clean: [
		[180, 0, 0.12, 'sawtooth'],
		[240, 0.1, 0.14, 'sawtooth']
	],
	right: [
		[523, 0, 0.1, 'triangle'],
		[784, 0.09, 0.18, 'triangle']
	],
	wrong: [
		[220, 0, 0.14, 'triangle'],
		[165, 0.12, 0.22, 'triangle']
	],
	win: [
		[523, 0, 0.12, 'triangle'],
		[659, 0.11, 0.12, 'triangle'],
		[784, 0.22, 0.12, 'triangle'],
		[1047, 0.33, 0.35, 'triangle']
	],
	lose: [
		[392, 0, 0.18, 'triangle'],
		[330, 0.17, 0.18, 'triangle'],
		[262, 0.34, 0.4, 'triangle']
	],
	stamp: [[95, 0, 0.12, 'square']]
};

let context: AudioContext | undefined;

export function play(sound: Sound) {
	context ??= new AudioContext();
	void context.resume();
	for (const [frequency, start, length, type] of sounds[sound]) {
		const from = context.currentTime + start;
		const tone = context.createOscillator();
		const volume = context.createGain();
		tone.type = type;
		tone.frequency.value = frequency;
		volume.gain.setValueAtTime(0.12, from);
		volume.gain.exponentialRampToValueAtTime(0.001, from + length);
		tone.connect(volume).connect(context.destination);
		tone.start(from);
		tone.stop(from + length);
	}
}
