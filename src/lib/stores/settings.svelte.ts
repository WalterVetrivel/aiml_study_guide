/**
 * Colour theme, dark mode and motion settings. The saved choice is applied before first paint
 * by static/theme-init.js; this store keeps the page and localStorage in sync.
 */
import { browser } from '$app/env';

export type Theme = 'light' | 'dark';
/**
 * The colour themes. Readers see them as Autumn (sunset: orange and aubergine),
 * Summer (meadow: green and blue) and Winter (sky: red, blue and near-black, the default, set
 * on <html> in app.html). The values here are the older names, because they are saved in the
 * browsers of readers.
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
	palette = $state<Palette>(read<Palette>('palette', 'sky'));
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
		// The icon in the browser tab: static/favicon-<palette>.svg
		const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
		if (icon) icon.href = icon.href.replace(/favicon-\w+/, `favicon-${palette}`);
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
