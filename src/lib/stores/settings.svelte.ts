/**
 * Colour theme, dark mode and motion settings. The saved choice is applied before first paint
 * by static/theme-init.js; this store keeps the page and localStorage in sync.
 */
import { browser } from '$app/env';

export type Theme = 'light' | 'dark';
/**
 * Sunset (orange and aubergine) is the default. Meadow is green and blue. Sky is red,
 * blue and near-black, and readers see it as Day in light mode and Night in dark mode.
 */
export type Palette = 'sunset' | 'meadow' | 'sky';
type Motion = 'full' | 'reduce';

function read<T extends string>(key: 'theme' | 'motion' | 'palette', fallback: T): T {
	if (!browser) return fallback;
	const value = document.documentElement.dataset[key];
	return (value as T) ?? fallback;
}

class Settings {
	theme = $state<Theme>(read<Theme>('theme', 'light'));
	palette = $state<Palette>(read<Palette>('palette', 'sunset'));
	motion = $state<Motion>(read<Motion>('motion', 'full'));

	get reduceMotion(): boolean {
		return this.motion === 'reduce';
	}

	setTheme(theme: Theme) {
		this.theme = theme;
		document.documentElement.dataset.theme = theme;
		localStorage.setItem('theme', theme);
	}

	setPalette(palette: Palette) {
		this.palette = palette;
		document.documentElement.dataset.palette = palette;
		localStorage.setItem('palette', palette);
	}

	setMotion(motion: Motion) {
		this.motion = motion;
		document.documentElement.dataset.motion = motion;
		localStorage.setItem('motion', motion);
	}

	toggleMotion() {
		this.setMotion(this.motion === 'reduce' ? 'full' : 'reduce');
	}
}

export const settings = new Settings();
