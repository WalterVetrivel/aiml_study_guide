// Applies the saved colours, light or dark mode, and motion choices before the first paint, so the page never flashes.
(function () {
	var root = document.documentElement;
	try {
		var palette = localStorage.getItem('palette');
		if (palette === 'meadow' || palette === 'sky') root.dataset.palette = palette;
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
})();
