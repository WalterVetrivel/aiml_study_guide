// Applies the saved colours (with the tab icon), light or dark mode, and motion choices before the first paint, so the page never flashes.
// On the home page it also shows the splash screen from the start.
(function () {
	var root = document.documentElement;
	try {
		var palette = localStorage.getItem('palette');
		if (palette === 'sunset' || palette === 'meadow' || palette === 'sky') {
			root.dataset.palette = palette;
		}
		var theme = localStorage.getItem('theme');
		var motion = localStorage.getItem('motion');
		var dark =
			theme === 'dark' ||
			(theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
		var reduce =
			motion === 'reduce' ||
			(motion !== 'full' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
		root.dataset.theme = dark ? 'dark' : 'light';
		root.dataset.motion = reduce ? 'reduce' : 'full';
	} catch {
		root.dataset.theme = 'light';
		root.dataset.motion = 'full';
	}

	// The icon in the browser tab has the colour of the theme (see settings.svelte.ts). This also makes its
	// address a full one, because a relative one would point elsewhere after a move to another page.
	var icon = document.querySelector('link[rel="icon"]');
	icon.href = icon.href.replace(/favicon-\w+/, 'favicon-' + root.dataset.palette);

	// This script is in the folder of the home page. A link to a part of the page goes straight there.
	var home = new URL('.', document.currentScript.src).pathname;
	if (location.pathname.replace(/\/?$/, '/') === home && !location.hash) {
		root.dataset.splash = '';
		// If the scripts of the site do not start, the splash screen must not stay in the way
		setTimeout(function () {
			if (!document.querySelector('.splash[open]')) delete root.dataset.splash;
		}, 8000);
	}

	// Progress from the old address of the site. It leaves the address bar and the history at once,
	// and waits in this tab until the reader answers (see src/lib/stores/moved.ts).
	if (location.hash.startsWith('#bring=')) {
		try {
			sessionStorage.setItem('moved', location.hash.slice(7));
		} catch {
			// Nothing is brought
		}
		history.replaceState(null, '', location.pathname + location.search);
	}
})();
