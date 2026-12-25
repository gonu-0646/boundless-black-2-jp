/* Boundless Black 2 日本語攻略ガイド：図鑑（カード・しぼりこみ・くわしい情報のシート） */
(function () {
	var D = JSON.parse(document.getElementById('dexdata').textContent), T = D.types, C = D.colours, by = {};
	D.mons.forEach(function (m) { by[m.k] = m; });
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var grid = $('.dexgrid'), cards = $$('.dcard', grid), q = $('#dexq'), hits = $('.dexbar .hits'), none = $('.dex-none');
	var sheet = $('#dexsheet'), inner = $('.ds-in', sheet);
	var STAT = ['HP', 'こうげき', 'ぼうぎょ', 'とくこう', 'とくぼう', 'すばやさ'];
	function e(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
	function norm(s) { return (s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/\s+/g, ''); }
	function chip(t) { return '<span class="type" style="--t:' + C[t] + '">' + e(T[t]) + '</span>'; }
	function ab(a) { return D.abilities[a] || ['?', '', '']; }
	function help(t) { return '<span class="hwrap"><button type="button" class="hbtn" aria-expanded="false" aria-label="使い方">?</button><span class="htip" role="tooltip" hidden>' + e(t) + '</span></span>'; }
	function bst(m) { return m.s.reduce(function (a, b) { return a + b; }, 0); }
	/* 名前の後ろの（キョダイマックス）（アローラ）などを小さなアイコンにする（pages.py の form_icon と同じ形） */
	var FM = { 'キョダイマックス': 'gmax', 'アローラ': 'alola', 'ガラル': 'galar', 'ヒスイ': 'hisui', 'パルデア': 'paldea' };
	var BADGE = { gmax: ['キ', 'キョダイマックス'], alola: ['ア', 'アローラのすがた'], galar: ['ガ', 'ガラルのすがた'], hisui: ['ヒ', 'ヒスイのすがた'],
		paldea: ['パ', 'パルデアのすがた'], mega: ['メ', 'メガシンカ'], primal: ['ゲ', 'ゲンシカイキ'], bform: ['バ', 'バトル中のすがた'] };
	var FRE = /（(キョダイマックス|アローラ|ガラル|ヒスイ|パルデア)(?:・([^）]*))?）/;
	function badge(cls, label) {
		label = label || BADGE[cls][1];
		return '<span class="fm fm-' + cls + '" data-l="' + e(label) + '" title="' + e(label) + '">' + BADGE[cls][0] + '<span class="vh"> ' + e(label) + '</span></span>';
	}
	/* 名前 → [札のない名前, 札の種類, 札の名前] */
	function form(m) {
		var x = FRE.exec(m.n);
		if (x) { var cls = FM[x[1]]; return [m.n.replace(FRE, '').trim(), cls, BADGE[cls][1] + (x[2] ? '・' + x[2] : '')]; }
		var p = /（([^）]*)）/.exec(m.n);
		if (p) return [m.n.replace(p[0], '').trim(), 'plain', p[1]];   /* フォルム違いなど：名前から（）を外して札の欄に */
		var c = { Mega: 'mega', Primal: 'primal', 'Battle form': 'bform' }[m.tag];
		return [m.n, c || '', c ? BADGE[c][1] : ''];
	}
	function fmn(m) { var f = form(m); return f[1] === 'plain' ? e(m.n) : e(f[0]) + (f[1] ? badge(f[1], f[2]) : ''); }
	function tagOf(m) { return /キョダイマックス/.test(m.n) ? 'Gmax' : m.tag; }   /* キョダイマックスは元データではメガあつかい */

	/* つかまえた（このブラウザの localStorage に、絵の番号の一覧で保存） */
	var CK = 'bb2g:caught', caught = {};
	try { (JSON.parse(localStorage.getItem(CK) || '[]') || []).forEach(function (k) { caught[k] = 1; }); } catch (er) {}
	function saveCaught() { try { localStorage.setItem(CK, JSON.stringify(Object.keys(caught))); } catch (er) {} }
	function setCaught(k, on) {
		if (on) caught[k] = 1; else delete caught[k];
		saveCaught();
		document.dispatchEvent(new CustomEvent('bb2g-caught'));   /* コンプリートのお祝い（site.js） */
		var c = grid.querySelector('.dcard[data-k="' + k + '"]');
		if (c) { c.classList.toggle('is-caught', !!on); $('.dc-ball', c).setAttribute('aria-pressed', on ? 'true' : 'false'); }
		var b = $('.ds-catch', sheet);
		if (b && cur === k) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.lastChild.textContent = on ? '捕獲済み' : '未捕獲'; }
		count();
		if (show !== 'all') filter();
	}
	function count() {
		var sub = D.sub || {};   /* 一覧に出ているポケモンだけ数える（すがた違いは元のポケモンの画面にまとめている） */
		$('.dcaught-n b').textContent = Object.keys(caught).filter(function (k) { return by[k] && !sub[k]; }).length;
		$('.dcaught-n span').textContent = D.mons.filter(function (m) { return !sub[m.k]; }).length;
	}

	/* タイプ相性（攻める側 → 2倍・半分・効かない）　並びは D.types と同じ */
	var EFF = [
		[[], [5, 8], [7]], [[0, 5, 8, 14, 16], [3, 2, 13, 6, 17], [7]], [[1, 6, 11], [5, 8, 12], []],
		[[11, 17], [3, 4, 5, 7], [8]], [[3, 5, 8, 9, 12], [6, 11], [2]], [[2, 6, 9, 14], [1, 4, 8], []],
		[[11, 13, 16], [1, 2, 3, 7, 8, 9, 17], []], [[7, 13], [16], [0]], [[5, 14, 17], [8, 9, 10, 12], []],
		[[6, 8, 11, 14], [5, 9, 10, 15], []], [[4, 5, 9], [10, 11, 15], []], [[4, 5, 10], [2, 3, 6, 8, 9, 11, 15], []],
		[[2, 10], [11, 12, 15], [4]], [[1, 3], [8, 13], [16]], [[2, 4, 11, 15], [8, 9, 10, 14], []],
		[[15], [8], [17]], [[7, 13], [1, 16, 17], []], [[1, 15, 16], [3, 8, 9], []]
	];
	function mult(atk, def) {
		var r = EFF[atk];
		return r[2].indexOf(def) >= 0 ? 0 : r[0].indexOf(def) >= 0 ? 2 : r[1].indexOf(def) >= 0 ? 0.5 : 1;
	}
	function matchup(m) {
		var g = {};
		T.forEach(function (_, a) {
			var x = m.t.reduce(function (p, d) { return p * mult(a, d); }, 1);
			if (x !== 1) (g[x] = g[x] || []).push(a);
		});
		var rows = [[4, '4倍', 'x4'], [2, '2倍', 'x2'], [0.5, '半減', 'x05'], [0.25, '1/4', 'x025'], [0, '無効', 'x0']];
		return rows.filter(function (r) { return g[r[0]]; }).map(function (r) {
			return '<div class="mu ' + r[2] + '"><span class="mu-l">' + r[1] + '</span><span class="mu-t">' + g[r[0]].map(chip).join('') + '</span></div>';
		}).join('');
	}

	/* ステータスの六角形 */
	function radar(s) {
		var R = 70, cx = 90, cy = 84, max = 200;
		function pt(i, v) { var a = Math.PI / 180 * (-90 + i * 60), r = R * Math.min(v, max) / max; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
		var rings = [0.25, 0.5, 0.75, 1].map(function (f) {
			return '<polygon class="rg" points="' + s.map(function (_, i) { return pt(i, max * f).join(','); }).join(' ') + '"/>';
		}).join('');
		var axes = s.map(function (_, i) { var p = pt(i, max); return '<line class="ax" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; }).join('');
		var shape = '<polygon class="sh" points="' + s.map(function (v, i) { return pt(i, v).join(','); }).join(' ') + '"/>';
		var labels = s.map(function (v, i) {
			var p = pt(i, max * 1.2);
			return '<text x="' + p[0] + '" y="' + p[1] + '"><tspan class="lb">' + STAT[i] + '</tspan><tspan class="lv" x="' + p[0] + '" dy="13">' + v + '</tspan></text>';
		}).join('');
		return '<svg class="radar" viewBox="-10 -14 200 200" role="img" aria-label="種族値">' + rings + axes + shape + labels + '</svg>';
	}

	function family(k) {   /* 進化でつながる仲間（メガシンカも） */
		var seen = {}, todo = [k];
		seen[k] = 1;
		while (todo.length) {
			var x = todo.pop();
			D.edges.forEach(function (ed) {
				var y = ed[0] === x ? ed[1] : ed[1] === x ? ed[0] : null;
				if (y && !seen[y]) { seen[y] = 1; todo.push(y); }
			});
		}
		return D.edges.filter(function (ed) { return seen[ed[0]]; });
	}
	function mini(k, cur, label) {
		var m = by[k];
		return '<a class="evo-m" href="#dex/' + k + '" data-dex="' + k + '"' + (k === cur ? ' aria-current="true"' : '') + '><img src="img/p/' + k + '.png" alt="" loading="lazy"><span>' + (label ? e(label) : m ? fmn(m) : e(k)) + '</span></a>';
	}
	/* きせかえ（ピカチュウの衣装など）は一覧に出さず、元のポケモンの画面にまとめる */
	var SUBOF = D.sub || {}, SUBS = {};
	D.mons.forEach(function (m) { var b = SUBOF[m.k]; if (b) (SUBS[b] = SUBS[b] || []).push(m.k); });
	function costumes(m) {
		var base = SUBOF[m.k] || m.k, list = SUBS[base];
		if (!list) return '';
		return '<section class="ds-sec ds-wide"><h3>' + (by[base].d === 25 ? 'きせかえ' : 'すがた') + help('ポケモンを押すと、そのすがたの情報に切り替わります') + '</h3><div class="ds-cos">' +
			[base].concat(list).map(function (k) {
				var n = by[k].n, x = /（([^）]*)）$/.exec(n);   /* 「ピカチュウ（ロックスター）」→「ロックスター」 */
				var rest = x ? n.replace(x[0], '').trim() : n;   /* 元と同じ名前なら（）の中だけ、ちがえば「メガ〇〇 メスのすがた」 */
				return mini(k, m.k, k === base ? '通常' : !x ? n : rest === by[base].n ? x[1] : rest + ' ' + x[1]);
			}).join('') + '</div></section>';
	}
	function evo(m) {
		var f = family(m.k);
		if (!f.length) return '<p class="ds-note">進化しません</p>';
		return '<ul class="evo">' + f.map(function (ed) {
			return '<li>' + mini(ed[0], m.k) + '<span class="evo-how"><i>→</i>' + e(ed[2] || '') + '</span>' + mini(ed[1], m.k) + '</li>';
		}).join('') + '</ul>';
	}

	/* Definitive Edition で増えた技（m の一覧に足して、印を付ける） */
	var DEFNEW = {};
	(D.defnew || []).forEach(function (i) { DEFNEW[i] = 1; });
	function dmark(id) {
		var l = DEFNEW[id] ? 'Definitive Edition で追加された技' : 'Definitive Edition で覚えるようになった技';
		return '<span class="fm fm-def" data-l="' + l + '" title="' + l + '"><span class="vh"> ' + l + '</span></span>';
	}
	function plus(list, add, ord) {
		add = (add || []).map(function (x) { return [x[0], x[1], 1]; });
		return (list || []).concat(add).map(function (x, i) { return [ord(x), i, x]; })
			.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
	}
	function tmOrd(x) { return +x[0].slice(2) + (x[0].slice(0, 2) === 'HM' ? 1000 : 0); }
	function lvCell(x) { return x || '進化'; }
	function defPanel(k, box) {
		function put() { box.innerHTML = moveTable((window.BB2_DEF || {})[k] || [], 'Lv', lvCell); }
		if (window.BB2_DEF) return put();
		var s = document.createElement('script');
		s.src = 'assets/def.js?v=f40ba10f'; s.onload = put;
		s.onerror = function () { box.innerHTML = '<p class="ds-note">読み込めませんでした</p>'; };
		document.head.appendChild(s);
	}
	function moveTable(list, head, cell) {
		return '<div class="dscroll"><table class="dmoves"><thead><tr><th>' + head + '</th><th>技</th><th>タイプ</th><th>分類</th><th class="n">威力</th><th class="n">命中</th><th class="n">PP</th></tr></thead><tbody>' +
			list.map(function (x) {
				var v = D.moves[x[1]];
				if (!v) return '';
				return '<tr><td class="mc">' + cell(x[0]) + '</td><td class="mn">' + e(v[0]) + (x[2] ? dmark(x[1]) : '') + '</td><td>' + chip(v[1]) + '</td><td><span class="cat c' + v[2] + '">' + (D.cats[v[2]] || '') + '</span></td>' +
					'<td class="n">' + (v[3] || '—') + '</td><td class="n">' + (v[4] && v[4] <= 100 ? v[4] : '—') + '</td><td class="n">' + v[5] + '</td></tr>';
			}).join('') + '</tbody></table></div>';
	}
	function moves(m) {
		var src = m.same && by[m.same] ? by[m.same] : m, tabs = [];
		var df = (D.def || {})[src.k] || {}, lv = plus(src.lv, df.lv, function (x) { return x[0]; }), tm = plus(src.tm, df.tm, tmOrd);
		if (lv.length) tabs.push(['レベル', moveTable(lv, 'Lv', lvCell)]);
		if (tm.length) tabs.push(['わざマシン', moveTable(tm, 'No.', function (x) { return x.replace('TM', 'わざ').replace('HM', 'ひでん'); })]);
		if (src.mt && src.mt.length) tabs.push(['技教え', moveTable(src.mt, '場所', function (x) { return e(D.places[x]); })]);
		var egg = (src.egg || []).map(function (id) { return ['', id]; }).concat((df.egg || []).map(function (id) { return ['', id, 1]; }));
		if (egg.length) tabs.push(['タマゴ', moveTable(egg, '', function () { return ''; })]);
		if (src.lv && src.lv.length) tabs.push([dmark(-1).replace(/ (data-l|title)="[^"]*"/g, '').replace(/<span class="vh">.*?<\/span>/, '') + ' Definitive', '<p class="ds-note">Definitive Edition でレベルアップで覚える技の一覧です　印の付いた技が増えた技です</p><div data-def="' + src.k + '"><p class="ds-note">読み込み中</p></div>']);
		if (!tabs.length) return '<p class="ds-note">データがありません</p>';
		var note = src !== m ? '<p class="ds-note">' + e(src.n) + 'と同じ技を覚えます</p>' : '';
		return note + '<div class="mtabs" role="tablist">' + tabs.map(function (t, i) {
			return '<button type="button" role="tab" class="mtab" data-mt="' + i + '" aria-selected="' + (i ? 'false' : 'true') + '">' + t[0] + '</button>';
		}).join('') + '</div>' + tabs.map(function (t, i) { return '<div class="mpanel" data-mp="' + i + '"' + (i ? ' hidden' : '') + '>' + t[1] + '</div>'; }).join('');
	}
	function where(m) {
		var w = (D.where || {})[m.k];
		if (!w || !w.length) return '<p class="ds-note">野生では出現しません（進化・交換・イベントなどで入手）</p>';
		return '<div class="wh">' + w.map(function (x) { return '<a href="wild.html#' + x[0] + '">' + e(x[1]) + '</a>'; }).join('') + '</div>';
	}

	function view(m) {
		var c1 = C[m.t[0]], c2 = C[m.t[m.t.length - 1]], s = bst(m);
		var fo = form(m);
		var h = '<header class="ds-head" style="--c1:' + c1 + ';--c2:' + c2 + '">' +
			'<div class="ds-nav"><button type="button" class="ds-btn" data-go="-1" aria-label="前のポケモン">‹</button>' +
			'<button type="button" class="ds-btn" data-go="1" aria-label="次のポケモン">›</button>' +
			'<button type="button" class="ds-catch" aria-pressed="' + (caught[m.k] ? 'true' : 'false') + '"><i></i>' + (caught[m.k] ? '捕獲済み' : '未捕獲') + '</button>' +
			'<button type="button" class="ds-btn ds-x" aria-label="閉じる">×</button></div>' +
			'<img class="ds-pic" src="img/p/' + m.k + '.png" alt="">' +
			'<div class="ds-id"><span class="ds-no">No.' + String(m.d).padStart(4, '0') + '</span><h2>' + e(form(m)[0]) + '</h2>' +
			'<div class="ds-ty">' + m.t.map(chip).join('') + (fo[1] ? '<span class="ds-tag">' + (fo[1] === 'plain' ? '' : badge(fo[1], fo[2])) + e(fo[2]) + '</span>' : '') + '</div></div></header>';
		h += '<div class="ds-body">';
		h += '<section class="ds-sec ds-stats"><h3>種族値' + help('6つの能力のもとになる値です　外側に広がるほど高い値です') + '<span class="ds-sum">合計 <b>' + s + '</b></span></h3>' + radar(m.s) + '</section>';
		h += '<section class="ds-sec"><h3>タイプ相性<small>受けるダメージ</small>' + help('攻撃を受けたときのダメージの倍率です　特性による変化は含みません') + '</h3>' + matchup(m) + '</section>';
		h += '<section class="ds-sec"><h3>特性</h3>' + m.a.map(function (a) { return '<div class="abl"><b>' + e(ab(a)[0]) + '</b><span>' + e(ab(a)[1]) + '</span></div>'; }).join('') +
			(m.h ? '<div class="abl hid"><b>' + e(ab(m.h)[0]) + '<em>隠れ特性</em></b><span>' + e(ab(m.h)[1]) + '</span></div>' : '') + '</section>';
		h += '<section class="ds-sec"><h3>進化' + help('ポケモンを押すと、そのポケモンの情報に切り替わります') + '</h3>' + evo(m) + '</section>';
		h += costumes(m);
		h += '<section class="ds-sec"><h3>出現場所' + help('野生で出現する場所です　押すと野生ポケモンのページの、その場所を開きます') + '</h3>' + where(m) + '</section>';
		h += '<section class="ds-sec ds-wide"><h3>覚える技' + help('タブで、レベル・わざマシン・技教え・タマゴ技を切り替えます　金色の「D」の印は、Definitive Edition で増えた技です') + '</h3>' + moves(m) + '</section>';
		return h + '</div>';
	}

	/* しぼりこみ */
	cards.forEach(function (c) {
		var m = by[c.dataset.k];
		var abil = m.a.concat(m.h ? [m.h] : []).map(function (a) { return ab(a)[0] + ' ' + ab(a)[2]; }).join(' ');
		c.dataset.s = norm(c.dataset.q + ' ' + abil);
	});
	var types = [], kind = 'all', show = 'all';
	function visible() { return cards.filter(function (c) { return !c.hidden; }); }
	function filter() {
		var w = norm(q.value.trim()), n = 0, subHit = {};
		cards.forEach(function (c) {
			var m = by[c.dataset.k];
			if (SUBOF[m.k]) {   /* きせかえは隠す　検索で当たったら元のポケモンを出す */
				c.hidden = true;
				if (w && c.dataset.s.indexOf(w) >= 0) subHit[SUBOF[m.k]] = 1;
				return;
			}
			var ok = (!w || c.dataset.s.indexOf(w) >= 0) && types.every(function (x) { return m.t.indexOf(x) >= 0; }) &&
				(kind === 'all' || (kind === 'base' ? !m.tag : kind === 'gmax' ? tagOf(m) === 'Gmax' : tagOf(m) === 'Mega' || m.tag === 'Primal')) &&
				(show === 'all' || (show === 'yes') === !!caught[m.k]);
			c.hidden = !ok;
			if (ok) n++;
		});
		Object.keys(subHit).forEach(function (k) {
			var c = cards.find(function (x) { return x.dataset.k === k; });
			if (c && c.hidden) { c.hidden = false; n++; }
		});
		hits.textContent = n + ' 匹';
		none.hidden = n > 0;
	}
	q.addEventListener('input', filter);
	$('.tchips').addEventListener('click', function (ev) {
		var b = ev.target.closest('.tchip');
		if (!b) return;
		if (b.dataset.type === '') types = [];
		else {
			var v = +b.dataset.type, i = types.indexOf(v);
			if (i >= 0) types.splice(i, 1);
			else { types.push(v); if (types.length > 2) types.shift(); }   /* 3つ目を押したら、先に選んだほうを外す */
		}
		$$('.tchip').forEach(function (x) {
			var on = x.dataset.type === '' ? !types.length : types.indexOf(+x.dataset.type) >= 0;
			x.setAttribute('aria-pressed', on ? 'true' : 'false');
		});
		filter();
	});
	$('.dkind').addEventListener('click', function (ev) {
		var b = ev.target.closest('[data-kind]');
		if (!b) return;
		kind = b.dataset.kind;
		$$('.dkind [data-kind]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
		filter();
	});

	$('.dcaught').addEventListener('click', function (ev) {
		var b = ev.target.closest('[data-caught]');
		if (!b) return;
		show = b.dataset.caught;
		$$('.dcaught [data-caught]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
		filter();
	});
	cards.forEach(function (c) {
		if (caught[c.dataset.k]) { c.classList.add('is-caught'); $('.dc-ball', c).setAttribute('aria-pressed', 'true'); }
	});
	count();

	/* 並べかえ（カードの右下の数字も、選んだ値にする） */
	var sel = $('#dexsort'), ord = $('#dexorder'), base = new Map(cards.map(function (c, i) { return [c, i]; }));
	function sortVal(m, k) { return k === 'd' ? m.d : k === 'n' ? m.n : k === 'b' ? bst(m) : m.s[+k]; }
	function sort() {
		var k = sel.value, dir = +ord.dataset.dir;
		var lab = k === 'd' || k === 'n' || k === 'b' ? '合計' : STAT[+k];
		cards.forEach(function (c) {
			var m = by[c.dataset.k], v = k === 'd' || k === 'n' || k === 'b' ? bst(m) : m.s[+k];
			$('.dc-lab', c).textContent = lab;
			$('.dc-val b', c).textContent = v;
			$('.dc-bar i', c).style.width = Math.min(100, lab === '合計' ? v / 7.2 : v / 2) + '%';
		});
		cards.slice().sort(function (a, b) {
			var x = sortVal(by[a.dataset.k], k), y = sortVal(by[b.dataset.k], k);
			var r = typeof x === 'string' ? x.localeCompare(y, 'ja') : (x < y ? -1 : x > y ? 1 : 0);
			return (r || base.get(a) - base.get(b)) * dir;
		}).forEach(function (c) { grid.appendChild(c); });
	}
	sel.addEventListener('change', function () {
		ord.dataset.dir = sel.value === 'd' || sel.value === 'n' ? '1' : '-1';
		ord.textContent = ord.dataset.dir === '1' ? '↑' : '↓';
		sort();
	});
	ord.addEventListener('click', function () {
		ord.dataset.dir = ord.dataset.dir === '1' ? '-1' : '1';
		ord.textContent = ord.dataset.dir === '1' ? '↑' : '↓';
		sort();
	});

	/* くわしい情報のシート */
	var cur = null;
	function open(k) {
		var m = by[k];
		if (!m) return;
		cur = k;
		inner.innerHTML = view(m);
		inner.scrollTop = 0;
		if (!sheet.open) { if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', ''); }
		document.documentElement.classList.add('ds-lock');
		history.replaceState(null, '', '#dex/' + k);
	}
	function shut() {
		if (sheet.close) sheet.close(); else sheet.removeAttribute('open');
	}
	sheet.addEventListener('close', function () {
		document.documentElement.classList.remove('ds-lock');
		history.replaceState(null, '', location.pathname + location.search);
		var c = cur && grid.querySelector('.dcard[data-k="' + cur + '"] button');
		if (c) c.focus({ preventScroll: true });
	});
	function step(d) {
		var v = visible();
		if (!v.length) return;
		var ck = SUBOF[cur] || cur;
		var i = v.findIndex(function (c) { return c.dataset.k === ck; });
		var n = v[(i + d + v.length) % v.length];
		open(n.dataset.k);
		n.scrollIntoView({ block: 'nearest' });
	}
	grid.addEventListener('click', function (ev) {
		var ball = ev.target.closest('.dc-ball');
		if (ball) { var k = ball.closest('.dcard').dataset.k; return setCaught(k, !caught[k]); }
		var c = ev.target.closest('.dcard');
		if (c) open(c.dataset.k);
	});
	sheet.addEventListener('click', function (ev) {
		if (ev.target === sheet) return shut();   /* シートの外側（背景）を押したら閉じる */
		var a = ev.target.closest('[data-dex]');
		if (a) { ev.preventDefault(); return open(a.dataset.dex); }
		var b = ev.target.closest('button');
		if (!b) return;
		if (b.classList.contains('ds-x')) return shut();
		if (b.classList.contains('ds-catch')) return setCaught(cur, !caught[cur]);
		if (b.dataset.go) return step(+b.dataset.go);
		if (b.dataset.mt) {
			$$('.mtab', sheet).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
			$$('.mpanel', sheet).forEach(function (p) {
				p.hidden = p.dataset.mp !== b.dataset.mt;
				var box = !p.hidden && p.querySelector('[data-def]');
				if (box) { defPanel(box.dataset.def, box); }
			});
		}
	});
	sheet.addEventListener('keydown', function (ev) {
		if (ev.target.tagName === 'INPUT') return;
		if (ev.key === 'ArrowRight') step(1);
		if (ev.key === 'ArrowLeft') step(-1);
	});

	var m = location.search.match(/[?&]q=([^&]*)/);
	if (m) try { q.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (er) { q.value = m[1]; }
	var so = location.search.match(/[?&]sort=([^&]*)/);   /* ?sort=random は種族値のどれかで多い順（おすすめの「種族値ランキング」） */
	if (so) {
		var keys = ['b', '0', '1', '2', '3', '4', '5'];
		var sk = so[1] === 'random' ? keys[Math.floor(Math.random() * keys.length)] : so[1];
		if (keys.indexOf(sk) >= 0 || sk === 'd' || sk === 'n') { sel.value = sk; sel.dispatchEvent(new Event('change')); }
	}
	filter();
	var h = location.hash.match(/^#dex\/(.+)$/);
	if (h) open(decodeURIComponent(h[1]));
	window.addEventListener('hashchange', function () {
		var x = location.hash.match(/^#dex\/(.+)$/);
		if (x) open(decodeURIComponent(x[1]));
	});
})();
