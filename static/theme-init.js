// Applies the saved colours, light or dark mode, and motion choices before the first paint, so the page never flashes.
// On the home page it also shows the splash screen from the start.
(function () {
	var root = document.documentElement;
	try {
		var palette = localStorage.getItem('palette');
		if (palette === 'sunset' || palette === 'meadow' || palette === 'sky') root.dataset.palette = palette;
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

	// This script is in the folder of the home page. A link to a part of the page goes straight there.
	var home = new URL('.', document.currentScript.src).pathname;
	if (location.pathname.replace(/\/?$/, '/') === home && !location.hash) {
		root.dataset.splash = '';
		// If the scripts of the site do not start, the splash screen must not stay in the way
		setTimeout(function () {
			if (!document.querySelector('.splash[open]')) delete root.dataset.splash;
		}, 8000);
	}
})();
