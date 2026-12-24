// Asks Fontshare for Plein (headings) and Satoshi (text: 1 is upright, 2 is italic, in every weight).
// A plain <link> in the page would keep it blank until Fontshare answers. Added here, it never
// holds the page back: the text shows in Google Sans until the fonts arrive.
(function () {
	var link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href =
		'https://api.fontshare.com/v2/css?f[]=plein@700&f[]=satoshi@1,2&display=swap';
	link.referrerPolicy = 'no-referrer';
	document.head.append(link);
})();
