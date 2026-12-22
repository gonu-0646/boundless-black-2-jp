/* Definitive のページ：技のしぼりこみ */
(function () {
	var q = document.querySelector('.dfq'), s = document.querySelector('.dft-s'), hits = document.querySelector('.dfhits');
	if (!q) return;
	var cards = Array.prototype.slice.call(document.querySelectorAll('.dfm'));
	function kata(t) { return t.toLowerCase().replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); }
	cards.forEach(function (c) { c.dataset.s = kata(c.dataset.q); });
	function run() {
		var w = kata(q.value.trim()), n = 0;
		cards.forEach(function (c) {
			var ok = (!w || c.dataset.s.indexOf(w) >= 0) && (!s.value || c.dataset.t === s.value);
			c.hidden = !ok;
			if (ok) n++;
		});
		hits.textContent = n + ' 個';
	}
	q.addEventListener('input', run);
	s.addEventListener('change', run);
	var pre = new URLSearchParams(location.search).get('q');
	if (pre) q.value = pre;
	run();
})();
