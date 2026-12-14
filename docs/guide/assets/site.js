/* Boundless Black 2 日本語攻略ガイド：切り替えとしぼりこみ */
(function () {

	/* スマホの幅か（PC の表示は変えない） */
	function sp() { return matchMedia('(max-width: 640px)').matches; }
	/* スマホでは検索欄の案内を、切れない長さにする */
	if (sp()) Array.prototype.forEach.call(document.querySelectorAll('input.q'), function (i) {
		var t = i.placeholder.replace(/（.*$/, '');
		i.placeholder = t.length > 16 ? t.replace(/の名前で検索$/, '') : t;
	});

	/* 札（キョダイマックス・地方のすがた・メガなど）は押すと名前を出す（カードの中でも、カードは開かない） */
	var fmPop = null;
	document.addEventListener('click', function (ev) {
		var b = ev.target.closest && ev.target.closest('.fm') || (sp() && ev.target.closest && ev.target.closest('.sset'));
		if (fmPop) { fmPop.remove(); fmPop = null; }
		var say = b && (b.dataset.l || (b.matches('.sset') && b.title.replace('：', '\n')));
		if (!say) return;
		ev.preventDefault(); ev.stopPropagation();
		fmPop = document.createElement('div');
		fmPop.className = 'fm-pop'; fmPop.setAttribute('role', 'tooltip'); fmPop.textContent = say;
		document.body.appendChild(fmPop);
		var r = b.getBoundingClientRect(), w = fmPop.offsetWidth;
		fmPop.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
		fmPop.style.top = (r.bottom + 6) + 'px';
	}, true);
	addEventListener('scroll', function () { if (fmPop) { fmPop.remove(); fmPop = null; } }, { passive: true });
	/* 使い方ボタン：押すと短い説明を出す（ほかを押すと閉じる） */
	document.addEventListener('click', function (ev) {
		var b = ev.target.closest && ev.target.closest('.hbtn');
		Array.prototype.slice.call(document.querySelectorAll('.hbtn[aria-expanded="true"]')).forEach(function (x) {
			if (x !== b) { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; }
		});
		if (!b) return;
		ev.preventDefault();
		ev.stopPropagation();
		var on = b.getAttribute('aria-expanded') !== 'true', tip = b.nextElementSibling;
		b.setAttribute('aria-expanded', on ? 'true' : 'false');
		tip.hidden = !on;
		if (on) {   /* 画面の右にはみ出すときは左へずらす */
			tip.style.left = ''; tip.style.right = '';
			var r = tip.getBoundingClientRect();
			if (r.right > innerWidth - 8) { tip.style.left = 'auto'; tip.style.right = '0'; }
			r = tip.getBoundingClientRect();
			if (r.left < 8) { tip.style.right = 'auto'; tip.style.left = (8 - b.getBoundingClientRect().left) + 'px'; }
		}
	}, true);
	document.addEventListener('keydown', function (ev) {
		if (ev.key !== 'Escape') return;
		Array.prototype.slice.call(document.querySelectorAll('.hbtn[aria-expanded="true"]')).forEach(function (x) { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; });
	});
	/* 使い方ボタン */
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	function save(k, v) { try { localStorage.setItem('bb2g:' + k, v); } catch (e) {} }
	function load(k) { try { return localStorage.getItem('bb2g:' + k); } catch (e) { return null; } }
	function press(btns, on) { btns.forEach(function (b) { b.setAttribute('aria-pressed', on(b) ? 'true' : 'false'); }); }

	/* カードの中のボタン（手持ちのパターン・時期など） */
	function pick(card, key) {
		press($$('[data-pick]', card), function (b) { return b.dataset.pick === key; });
		$$('[data-v]', card).forEach(function (x) { x.hidden = x.dataset.v !== key; });
	}

	/* ストーリー（クリア前・クリア後・ジョウト） */
	function phase(k, nosave) {
		press($$('[data-phase-pick]'), function (b) { return b.dataset.phasePick === k; });
		$$('[data-phase]').forEach(function (x) { x.hidden = k !== 'all' && x.dataset.phase.split(' ').indexOf(k) < 0; });
		if (k !== 'all') $$('.trainer[data-phase="pre post"]').forEach(function (a) {   /* 再戦：その時期の手持ち */
			var b = a.querySelector(k === 'post' ? '[data-pick][data-late]' : '[data-pick]:not([data-late])');
			if (b) pick(a, b.dataset.pick);
		});
		if (!nosave) save('phase', k);
		refilter();
	}
	/* 最初のポケモン */
	function starter(k) {
		press($$('[data-starter-pick]'), function (b) { return b.dataset.starterPick === k; });
		$$('.trainer[data-by-starter] [data-v]').forEach(function (x) { x.hidden = x.dataset.v !== k; });
		save('starter', k);
		psetShow();
	}
	/* ライバルの名前（空なら元の呼び名） */
	function rival(name) {
		name = (name || '').trim();
		$$('.rvname').forEach(function (x) { x.textContent = name || x.dataset.d; });
		save('rival', name);
		psetShow();
	}
	/* ほかのページの「プレイ設定」の表示 */
	var STN = $$('[data-starter-pick] b').map(function (b) { return b.textContent; });
	function psetShow() {
		var st = +(load('starter') || 0);
		$$('[data-pset="mode"]').forEach(function (x) { x.textContent = { easy: 'イージー', normal: 'ノーマル', challenge: 'チャレンジ' }[load('mode') || 'normal'] || 'ノーマル'; });
		$$('[data-pset="starter"]').forEach(function (x) { x.textContent = STN[st] || ['ツタージャ', 'ポカブ', 'ミジュマル'][st] || ''; });
		$$('[data-pset="rival"]').forEach(function (x) { x.textContent = 'ライバル：' + (load('rival') || 'ヒュウ'); });
	}
	/* 難易度：レベルを足し引きし、チャレンジモード用の手持ちに切り替える */
	function mode(k) {
		press($$('[data-mode-pick]'), function (b) { return b.dataset.modePick === k; });
		$$('.plv[data-dl]').forEach(function (x) {
			var lv = +x.dataset.lv, d = +x.dataset.dl;
			x.textContent = 'Lv ' + (k === 'easy' ? Math.max(1, lv - d) : k === 'challenge' ? lv + d : lv);
		});
		$$('.clv[data-dl]').forEach(function (x) {   /* 攻略チャートの Lv.27 / Lv.48〜50 */
			var d = +x.dataset.dl, f = function (v) { return k === 'easy' ? Math.max(1, v - d) : k === 'challenge' ? v + d : v; };
			x.textContent = 'Lv.' + f(+x.dataset.lv) + (x.dataset.hi ? '〜' + f(+x.dataset.hi) : '');
		});
		var want = k === 'challenge' ? 'challenge' : 'normal';
		$$('.vchip[data-mode="' + want + '"]').forEach(function (b) { pick(b.closest('.trainer'), b.dataset.pick); });
		save('mode', k);
		psetShow();
	}
	/* 季節 */
	function season(k) {
		press($$('[data-season-pick]'), function (b) { return b.dataset.seasonPick === k; });
		$$('[data-seasons]').forEach(function (x) { x.hidden = x.dataset.seasons.split(' ').indexOf(k) < 0; });
		save('season', k);
	}
	/* 施設のランク */
	function tier(btn) {
		var k = btn.dataset.tierPick, v = btn.closest('.venue');
		press($$('[data-tier-pick]', v), function (b) { return b === btn; });
		$$('.trainer[data-tiers]', v).forEach(function (a) { pick(a, k); });
		$$('[data-tier-only]', v).forEach(function (a) { a.hidden = a.dataset.tierOnly !== k; });
		refilter();
	}

	document.addEventListener('click', function (e) {
		var b = e.target.closest('button');
		if (!b) return;
		if (b.dataset.phasePick) return phase(b.dataset.phasePick);
		if (b.dataset.starterPick) return starter(b.dataset.starterPick);
		if (b.dataset.modePick) return mode(b.dataset.modePick);
		if (b.dataset.seasonPick) return season(b.dataset.seasonPick);
		if (b.dataset.tierPick) return tier(b);
		if (b.dataset.pick) return pick(b.closest('.trainer'), b.dataset.pick);
	});

	/* 文字でしぼりこむ */
	var q = document.querySelector('.searchbar .q:not(#dexq)');
	var hits = document.querySelector('.searchbar .hits');
	function norm(s) {   /* カタカナ → ひらがな、小文字 */
		return (s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/\s+/g, '');
	}
	function textOf(el) { return norm(el.textContent + ' ' + (el.dataset.q || '') + ' ' + (el.dataset.en || '')); }
	function refilter() {
		if (!q) return;
		var w = norm(q.value.trim());
		var groups = $$('main.list section.route, main.list section.place, main.list .keyitems, main.list .secret, main.list .wrgrade');
		var n = 0;
		$$('main.list .hit').forEach(function (x) { x.classList.remove('hit'); });
		groups.forEach(function (g) {
			if (g.dataset.phase && g.hidden && !w) return;
			var units = $$('article.trainer, .kirow, .kiset, .it', g);
			if (!w) {
				g.classList.remove('nomatch');
				units.forEach(function (u) { u.classList.remove('nomatch'); });
				return;
			}
			var head = g.querySelector('h2');
			var headHit = head && (norm(head.textContent).indexOf(w) >= 0 || norm(g.dataset.en).indexOf(w) >= 0);
			var any = headHit;
			if (units.length) {
				units.forEach(function (u) {
					var ok = headHit || textOf(u).indexOf(w) >= 0;
					u.classList.toggle('nomatch', !ok);
					if (ok && !u.hidden) { any = true; n++; }
				});
			} else {
				if (textOf(g).indexOf(w) >= 0) any = true;
				$$('li[data-q]', g).forEach(function (li) { if (norm(li.dataset.q).indexOf(w) >= 0) { li.classList.add('hit'); } });
				if (any) n++;
			}
			g.classList.toggle('nomatch', !any);
		});
		if (hits) hits.textContent = w ? n + ' 件' : '';
		document.body.classList.toggle('searching', !!w && !!document.querySelector('.catpanel'));
		$$('.catpanel').forEach(function (p) { p.classList.toggle('nomatch', !!w && !p.querySelector('.keyitems:not(.nomatch)')); });
		if (w) $$('article.trainer.tf.fold').forEach(function (a) {   /* トレーナー：手持ちで見つかったらひらく */
			if (!a.classList.contains('nomatch') && norm(a.querySelector('.who').textContent).indexOf(w) < 0 && norm(a.querySelector('.party-grid').textContent).indexOf(w) >= 0) a.classList.remove('fold');
		});
		if (w) {   /* 野生：見つかったポケモンがいるタブを開く */
			$$('section.wr').forEach(function (sec) {
				var hit = sec.querySelector('.wpane li.hit');
				if (hit) wildTab(sec, hit.closest('.wpane').dataset.i);
			});
		}
		syncRail();
	}
	function wildTab(sec, i) {
		$$('.wtab', sec).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.i === String(i) ? 'true' : 'false'); });
		$$('.wpane', sec).forEach(function (p) { p.classList.toggle('on', p.dataset.i === String(i)); });
	}
	document.addEventListener('click', function (e) {
		var b = e.target.closest && e.target.closest('.wtab');
		if (b) wildTab(b.closest('section.wr'), b.dataset.i);
	});
	var st = document.createElement('style');
	st.textContent = '.nomatch{display:none !important}';
	document.head.appendChild(st);
	if (q) {
		var t;
		q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(refilter, 120); });
		var m = location.search.match(/[?&]q=([^&]*)/);
		if (m) { try { q.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (er) { q.value = m[1]; } }
	}

	/* ---------- 明るさ ---------- */
	function setTheme(t) {
		document.documentElement.dataset.theme = t;
		save('theme', t);
		var m = document.querySelector('meta[name="theme-color"]');
		if (m) m.content = t === 'light' ? '#f3f4f7' : '#0d0f13';
	}
	/* 最初はダークモード（明るさボタンで切り替えたときだけ保存した設定を使う） */
	$$('[data-theme-toggle]').forEach(function (b) {
		b.addEventListener('click', function () { setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'); });
	});

	/* ---------- 進み具合（クリアしたジムの数）とレベル上限 ---------- */
	var CAPS = [];
	try { CAPS = JSON.parse(document.getElementById('capdata').textContent); } catch (e) {}
	function getStage() { var v = +(load('stage') || 0); return v >= 0 && v < CAPS.length ? v : 0; }
	function setStage(i) {
		save('stage', String(i));
		document.documentElement.dataset.stage = String(i);
		$$('.bosscard').forEach(function (x) { x.hidden = +x.dataset.stage !== i; });
		var c = CAPS[i] || {};
		$$('.capv').forEach(function (x) { x.textContent = c.lv || 'Lv --'; });
		$$('.capbtn').forEach(function (x) { x.title = (c.s || '') + (c.u ? '（' + c.u + '）' : ''); });
		$$('.chapter').forEach(function (ch) {
			var n = +ch.dataset.stage;
			ch.classList.toggle('done', n < i);
			ch.classList.toggle('now', n === i);
			var b = ch.querySelector('[data-set-stage]');
			if (b) b.setAttribute('aria-pressed', n < i ? 'true' : 'false');
		});
		$$('.nextcard').forEach(function (x) { x.hidden = +x.dataset.stage !== i; });
		/* トップ：ジムリーダーのクリアした印と、進み具合のバー */
		$$('.tile.gym').forEach(function (t) { var n = +t.dataset.stage; t.classList.toggle('done', n < i); t.classList.toggle('now', n === i); });
		var gyms = $$('.tile.gym'), won = gyms.filter(function (t) { return +t.dataset.stage < i; }).length;
		$$('.pg-bar i').forEach(function (x) { x.style.width = (gyms.length ? won / gyms.length * 100 : 0) + '%'; });
		$$('.pg-n').forEach(function (x) { x.textContent = gyms.length ? (won >= gyms.length ? 'ぜんぶ倒しました' : won + ' / ' + gyms.length + ' 人に勝利') : ''; });
		var nx = CAPS[i] || {};
		$$('.mp-s').forEach(function (x) { x.textContent = nx.s || ''; });
		$$('.mp-who').forEach(function (x) { x.textContent = nx.w ? '次の相手：' + nx.w : 'チャンピオン撃破'; });
		$$('[data-stage-select]').forEach(function (x) { x.value = String(i); });
		$$('.cappop button').forEach(function (x) { if (+x.dataset.stage === i) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
	}
	var pop = null;
	function closeCap() { if (pop) { pop.remove(); pop = null; } }
	function openCap() {
		if (pop) return closeCap();
		pop = document.createElement('div');
		pop.className = 'cappop';
		pop.innerHTML = '<h3>いまの進み具合を選ぶと、レベル上限がヘッダーに出ます</h3><ol>' + CAPS.map(function (c, i) {
			return '<li><button type="button" data-stage="' + i + '"><span>' + esc(c.s) + '</span><b>' + esc(c.lv) + '</b><i>' + esc(c.u || '') + '</i></button></li>';
		}).join('') + '</ol>';
		document.body.appendChild(pop);
		setStage(getStage());
	}
	document.addEventListener('click', function (e) {
		if (e.target.closest('[data-open-cap]')) { e.stopPropagation(); return openCap(); }
		var b = e.target.closest('.cappop button[data-stage]');
		if (b) { setStage(+b.dataset.stage); return closeCap(); }
		var d = e.target.closest('[data-set-stage]');
		if (d) { var n = +d.dataset.setStage; return setStage(getStage() === n ? n - 1 : n); }
		if (pop && !e.target.closest('.cappop')) closeCap();
	});
	$$('[data-stage-select]').forEach(function (x) { x.addEventListener('change', function () { setStage(+x.value); }); });
	if (CAPS.length) setStage(getStage());

	/* ---------- サイト全体の検索 ---------- */
	var INDEX = null, finder = null, fsel = 0, fkind = '';
	var KINDS = [['', 'すべて'], ['ポケモン', 'ポケモン'], ['場所', '場所'], ['トレーナー', 'トレーナー'], ['道具', '道具'], ['わざマシン', 'わざマシン'], ['伝説・隠し', '伝説・隠し']];
	var KICON = { '場所': '⌖', '道具': '◆', 'わざマシン': '◇', 'トレーナー': '●', 'ポケモン': '◎', '伝説・隠し': '★' };
	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function loadIndex(cb) {
		if (INDEX) return cb();
		/* <script> で読む（ファイルを直接開いたときも動くように） */
		var done = function () {
			var d = window.BB2_SEARCH || [];
			INDEX = d.map(function (r) { return { k: r[0], n: r[1], s: r[2], u: r[3], x: norm(r[1]), y: norm(r[4] || ''), img: r[5] }; });
			cb();
		};
		if (window.BB2_SEARCH) return done();
		var sc = document.createElement('script');
		sc.src = 'assets/search.js?v=f7bc5b69';
		sc.onload = done;
		sc.onerror = function () { INDEX = []; cb(); };
		document.head.appendChild(sc);
	}
	function openFind() {
		if (finder) return;
		finder = document.createElement('div');
		finder.className = 'finder';
		finder.innerHTML = '<div class="box" role="dialog" aria-label="サイト内検索"><div class="in"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>' +
			'<input type="search" placeholder="' + (sp() ? 'ポケモン・場所・道具など' : 'ポケモン・場所・トレーナー・道具の名前') + '" autocomplete="off"><kbd>Esc</kbd></div>' +
			'<div class="tabs">' + KINDS.map(function (k) { return '<button type="button" data-kind="' + k[0] + '" aria-pressed="' + (k[0] === fkind) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
			'<ul role="listbox"></ul><div class="hint"><span>↑↓ でえらぶ</span><span>Enter でひらく</span><span>/ でいつでも検索</span></div></div>';
		document.body.appendChild(finder);
		document.documentElement.style.overflow = 'hidden';
		var inp = finder.querySelector('input');
		inp.addEventListener('input', function () { fsel = 0; renderFind(); });
		finder.addEventListener('click', function (e) {
			if (e.target === finder || (sp() && e.target.closest('.in kbd'))) return closeFind();
			var t = e.target.closest('[data-kind]');
			if (t) { fkind = t.dataset.kind; $$('[data-kind]', finder).forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); fsel = 0; renderFind(); inp.focus(); }
		});
		inp.focus();
		finder.querySelector('ul').innerHTML = '<li class="empty">読みこみ中…</li>';
		loadIndex(renderFind);
	}
	function closeFind() { if (finder) { finder.remove(); finder = null; document.documentElement.style.overflow = ''; } }
	function findResults() {
		var w = norm(finder.querySelector('input').value.trim());
		var list = INDEX.filter(function (r) { return !fkind || r.k === fkind; });
		if (!w) return list.filter(function (r) { return fkind || (r.k !== 'トレーナー' && r.k !== 'ポケモン'); }).slice(0, 40);
		var a = [], b = [], c = [];
		list.forEach(function (r) {
			var i = r.x.indexOf(w);
			if (i === 0) a.push(r);
			else if (i > 0) b.push(r);
			else if (r.y.indexOf(w) >= 0) c.push(r);
		});
		return a.concat(b, c).slice(0, 80);
	}
	function renderFind() {
		if (!finder || !INDEX) return;
		var res = findResults(), ul = finder.querySelector('ul');
		if (fsel >= res.length) fsel = res.length - 1;
		if (fsel < 0) fsel = 0;
		ul.innerHTML = res.length ? res.map(function (r, i) {
			var ic = r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : '<i>' + (KICON[r.k] || '・') + '</i>';
			return '<li><a href="' + esc(r.u) + '" role="option" aria-selected="' + (i === fsel) + '"><span class="fi">' + ic + '</span>' +
				'<span class="fn">' + esc(r.n) + (r.s ? '<small>' + esc(r.s) + '</small>' : '') + '</span><span class="fk">' + esc(r.k) + '</span></a></li>';
		}).join('') : '<li class="empty">見つかりませんでした</li>';
	}
	function moveFind(d) {
		var as = $$('a', finder);
		if (!as.length) return;
		fsel = (fsel + d + as.length) % as.length;
		as.forEach(function (a, i) { a.setAttribute('aria-selected', i === fsel); });
		as[fsel].scrollIntoView({ block: 'nearest' });
	}
	function goFind(href) {
		closeFind();
		var u = new URL(href, location.href);
		if (u.pathname === location.pathname && u.search === location.search && u.hash) {   /* 同じページの中 */
			var t = document.getElementById(u.hash.slice(1));
			if (t) {
				if (t.hidden && document.querySelector('[data-phase-pick="all"]')) phase('all');
				history.replaceState(null, '', u.hash);
				t.scrollIntoView();
				if (location.hash.indexOf('#dex/') === 0) window.dispatchEvent(new HashChangeEvent('hashchange'));
				return;
			}
		}
		location.href = href;
	}
	document.addEventListener('click', function (e) {
		if (e.target.closest('[data-open-find]')) return openFind();
		var a = e.target.closest('.finder a');
		if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); goFind(a.href); }
	});
	document.addEventListener('keydown', function (e) {
		if (finder) {
			if (e.key === 'Escape') { e.preventDefault(); closeFind(); }
			else if (e.key === 'ArrowDown') { e.preventDefault(); moveFind(1); }
			else if (e.key === 'ArrowUp') { e.preventDefault(); moveFind(-1); }
			else if (e.key === 'Enter') { var a = $$('a', finder)[fsel]; if (a) { e.preventDefault(); goFind(a.href); } }
			return;
		}
		var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '') || e.target.isContentEditable;
		if ((e.key === '/' && !typing) || ((e.key || '').toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); openFind(); }
		if (e.key === 'Escape') closeCap();
	});

	/* ---------- 目次 ---------- */
	var rail = document.querySelector('.railnav');
	var railItems = [];
	function railTargets() {
		var main = document.querySelector('main.list');
		if (!main) return [];
		var out = [], n = 0;
		$$('section, h2.part, .keyitems', main).forEach(function (el) {
			var top = el.tagName === 'H2' || el.classList.contains('keyitems') || el.parentNode === main;
			if (!top || el.classList.contains('secrets')) return;
			var h = el.tagName === 'H2' ? el : el.querySelector('h2');
			if (!h) return;
			if (!el.id) el.id = 'sec-' + (++n);
			out.push({ el: el, t: (h.querySelector('.tp-name') || h).textContent.trim(), part: el.tagName === 'H2' });
		});
		return out;
	}
	function syncRail() {
		if (!rail || !railItems) return;
		railItems.forEach(function (r) {
			if (r.part) return;
			var hide = r.el.hidden || r.el.classList.contains('nomatch') || !!r.el.closest('[hidden]');
			var a = rail.querySelector('a[href="#' + r.el.id + '"]');
			if (a) a.hidden = hide;
			var o = document.querySelector('.jump option[value="' + r.el.id + '"]');
			if (o) o.hidden = hide;
		});
	}
	if (rail) {
		railItems = railTargets();
		rail.innerHTML = railItems.map(function (r) {
			return r.part ? '<p class="rg">' + esc(r.t) + '</p>' : '<a href="#' + r.el.id + '">' + esc(r.t) + '</a>';
		}).join('');
		var ctl = document.querySelector('.controls');
		if (ctl && railItems.length > 3) {
			var j = document.createElement('label');
			j.className = 'jump';
			j.innerHTML = '<select aria-label="場所へ移動"><option value="">目次から移動…</option>' + railItems.filter(function (r) { return !r.part; }).map(function (r) {
				return '<option value="' + r.el.id + '">' + esc(r.t) + '</option>';
			}).join('') + '</select>';
			(ctl.querySelector('.searchbar') || ctl).appendChild(j);
			j.insertAdjacentHTML('beforeend', '<span class="hwrap"><button type="button" class="hbtn" aria-expanded="false" aria-label="目次の使い方">?</button><span class="htip" role="tooltip" hidden>選んだ場所の見出しまで移動します</span></span>');
			j.querySelector('select').addEventListener('change', function () {
				var t = document.getElementById(this.value);
				if (t) t.scrollIntoView();
				this.value = '';
			});
		}
		if ('IntersectionObserver' in window) {
			var io = new IntersectionObserver(function (ents) {
				ents.forEach(function (en) {
					if (!en.isIntersecting) return;
					$$('a.on', rail).forEach(function (a) { a.classList.remove('on'); });
					var a = rail.querySelector('a[href="#' + en.target.id + '"]');
					if (!a) return;
					a.classList.add('on');
					var box = rail.closest('.sticky') || rail.parentNode, br = box.getBoundingClientRect(), ar = a.getBoundingClientRect();
					if (ar.top < br.top + 30 || ar.bottom > br.bottom - 30) box.scrollTop += ar.top - br.top - br.height / 3;
				});
			}, { rootMargin: '-25% 0px -65% 0px' });
			railItems.forEach(function (r) { if (!r.part) io.observe(r.el); });
		}
	}

	/* ---------- 左の攻略メニュー（スマホは引き出し） ---------- */
	function menu(open) { document.body.classList.toggle('menu-open', open); }
	document.addEventListener('click', function (e) {
		if (e.target.closest('[data-open-menu]')) return menu(!document.body.classList.contains('menu-open'));
		if (e.target.closest('[data-close-menu]') || e.target.closest('.side a')) menu(false);
	});
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

	/* ---------- スクロールで出てくる・カーソルに光がついてくる ---------- */
	if ('IntersectionObserver' in window) {
		var rv = new IntersectionObserver(function (ents) {
			ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } });
		}, { rootMargin: '0px 0px -8% 0px' });
		/* ジムリーダーはカードを配るように、ほかのブロックはふわっと */
		$$('.tiles.bosses').forEach(function (g) {
			Array.prototype.forEach.call(g.children, function (el, n) { el.classList.add('deal'); el.style.setProperty('--i', n); rv.observe(el); });
		});
		$$('.hubsec').forEach(function (el) { el.classList.add('rv'); rv.observe(el); });
	}
	/* トップの絵：マウスの位置で奥行きが出る */
	var hero = document.querySelector('.hero'), art = document.querySelector('.hero-art');
	if (hero && art) {
		hero.addEventListener('mousemove', function (e) {
			var r = hero.getBoundingClientRect();
			art.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
			art.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
		});
		hero.addEventListener('mouseleave', function () { art.style.setProperty('--px', 0); art.style.setProperty('--py', 0); });
	}
	/* 道具の種類タブ */
	function pickCat(id, scroll) {
		var panel = document.getElementById('c-' + id);
		if (!panel) return false;
		$$('.catpanel').forEach(function (x) { x.classList.toggle('on', x === panel); });
		$$('.cattab').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === id ? 'true' : 'false'); });
		if (scroll) panel.scrollIntoView({ block: 'start' });
		return true;
	}
	document.addEventListener('click', function (e) {
		var b = e.target.closest('.cattab');
		if (!b) return;
		pickCat(b.dataset.cat);
		history.replaceState(null, '', '#c-' + b.dataset.cat);
	});
	function catFromHash() { var m = location.hash.match(/^#c-(.+)$/); if (m) pickCat(m[1], true); }
	window.addEventListener('hashchange', catFromHash);
	catFromHash();

	document.addEventListener('mousemove', function (e) {
		var t = e.target.closest && e.target.closest('.tile.page');
		if (!t) return;
		var r = t.getBoundingClientRect();
		t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
		t.style.setProperty('--my', (e.clientY - r.top) + 'px');
	}, { passive: true });

	/* ---------- いちばん上へ ---------- */
	var totop = document.querySelector('.totop');
	if (totop) {
		totop.addEventListener('click', function () { window.scrollTo(0, 0); });
		window.addEventListener('scroll', function () { totop.classList.toggle('show', window.scrollY > 900); }, { passive: true });
	}

	/* はじめの状態 */
	if ($$('[data-phase-pick]').length) {
		var ph = load('phase') || 'pre';
		/* リンクで来た場所が今の時期で隠れているなら「ぜんぶ」にする */
		var target = location.hash && document.getElementById(location.hash.slice(1));
		if (target && target.dataset.phase && target.dataset.phase.split(' ').indexOf(ph) < 0) ph = 'all';
		phase(ph);
		if (target) setTimeout(function () { target.scrollIntoView(); }, 0);
	}
	/* プレイ設定（トップで選ぶ）はどのページにも反映する */
	starter(load('starter') || '0');
	mode(load('mode') || 'normal');
	rival(load('rival') || '');
	/* はじめて来たときのチュートリアル：ヘッダーのボタンを順に照らして説明する　終わったら設定の小窓へ */
	var TOUR = [
		{ t: 'ようこそ', d: 'Boundless Black 2 日本語版の攻略ガイドです\nかんたんに使い方を紹介します' },
		{ s: ['.findbox'], t: '検索', d: 'ポケモン・場所・トレーナー・道具の名前を\n入れると、サイト全体から探せます' },
		{ s: ['.quick', '.menubtn'], t: 'ページの移動', d: 'ストーリー攻略・野生ポケモンなど\n見たいページに移動できます' },
		{ s: ['.aboutopen'], t: '作者', d: 'Discord サーバー「BB2 FOR JP」\nここから参加できます　気軽に来てください\n不具合や要望は Discord か X の DM で',
			alt: 'Discord サーバー「BB2 FOR JP」\nページのいちばん下のボタンから参加できます\n不具合や要望は Discord か X の DM で', hl: 'Discord サーバー「BB2 FOR JP」' },
		{ s: ['.howopen'], t: '使い方', d: 'このサイトの使い方は\nここからいつでも見直せます', sp: 'このサイトの使い方は\n左上のメニューからいつでも見直せます' },
		{ s: ['.setopen'], t: '設定', d: '難易度・最初のポケモン・進み具合などを選ぶと\nサイト全体がもっと便利になります',
			sp: '左上のメニューの「設定」で\n難易度・最初のポケモン・進み具合などを選ぶと\nサイト全体がもっと便利になります' },
		{ s: ['.capbtn'], t: '上限', d: 'いまのレベル上限です\n押すと進み具合を選べます' },
		{ s: ['.tools .themebtn'], t: 'モード', d: '押すと、ダークモードとライトモードを\n切り替えられます\n明るさのほかにも、何かが変わるかも…？',
			sp: '左上のメニューの「明るさ」で\nダークモードとライトモードを切り替えられます\n明るさのほかにも、何かが変わるかも…？' },
		{ s: ['.mebtn'], t: 'アイコン', d: 'トレーナーカードを開きます\nアイコン・名前・手持ちを登録すると\nトレーナーとの相性がわかります', last: '設定する' }
	];
	/* ページごとの案内：そのページをはじめて開いたときに 1 回だけ */
	var PTOURS = {
		story: [
			{ s: ['.bosscard:not([hidden])'], t: '次のボス対策', d: '次に戦うボスの手持ちと効果ばつぐんのタイプ\nそれまでに捕まえられるポケモンをまとめています' },
			{ s: ['.bosscard:not([hidden]) .vsme'], t: '相性', d: '登録した手持ちのうち、このボスに\n有利なポケモンと不利なポケモンが出ます',
				alt: '右上のトレーナーカードで手持ちを登録すると\n次のボスに有利なポケモンと\n不利なポケモンがここに出ます' },
			{ s: ['.chapter .ch-done'], t: 'ここまでクリア', d: 'ボスを倒したら押すと進み具合が記録され\nレベル上限や次のボスが切り替わります' },
			{ s: ['.chapter .ch-chart'], t: 'くわしいチャート', d: '場所ごとの手順や捕まえられるポケモンを\n順番にくわしく見られます' }
		],
		chart: [
			{ s: ['.chart-toc'], t: '場所の一覧', d: 'このチャートで通る場所です\n押すとその場所へ移動します' },
			{ s: ['.carea .pl-links a'], t: '出現ポケモン・トレーナー', d: 'その場所の野生ポケモンやトレーナーの\nページへ移動できます' },
			{ s: ['.cmons .cm-n'], fit: 1, t: 'チャートのポケモン', d: 'もらえるポケモンや戦う相手のポケモンです\n絵か名前を押すと図鑑でくわしく見られます' }
		],
		wild: [
			{ s: ['.wtabs'], t: '出かたの切り替え', d: '草むら・なみのり・つり・かくしあななど\n出かたごとに切り替えられます' },
			{ s: ['.wmons li .wball'], t: '捕獲の記録', d: 'ボールを押すと捕まえたことを記録できます\n図鑑の記録とつながっています' },
			{ s: ['.wmons li .wn b'], fit: 1, t: '図鑑で見る', d: 'ポケモンの絵か名前を押すと\n図鑑でくわしく見られます' }
		],
		trainers: [
			{ s: ['.tall'], t: 'すべて開く', d: 'トレーナーの手持ちを\nまとめて開いたり閉じたりできます' },
			{ s: ['.tboss'], t: 'ボス', d: 'ジムリーダーやライバルなどのボスは\n色の付いた枠で目立つようにしています' },
			{ s: ['.vsme'], t: '相性', d: 'トレーナーを開くと、登録した手持ちのうち\n有利なポケモンと不利なポケモンが出ます',
				alt: '右上のトレーナーカードで手持ちを登録すると\nトレーナーを開いたときに、有利なポケモンと\n不利なポケモンが出ます' },
			{ s: ['.poke .pname'], fit: 1, t: '図鑑で見る', d: 'ポケモンの絵か名前を押すと\n図鑑でくわしく見られます' }
		],
		venues: [
			{ s: ['.vtiles'], t: '施設の一覧', d: '見たい施設を押すと\nその施設の説明へ移動します' },
			{ s: ['.todaybox'], t: '今日の施設', d: '曜日や季節で変わる施設のうち\n今日のものがひと目でわかります' },
			{ s: ['.poke .pname'], fit: 1, t: '図鑑で見る', d: 'ポケモンの絵か名前を押すと\n図鑑でくわしく見られます' }
		],
		items: [
			{ s: ['.cattabs'], t: '種類の切り替え', d: '道具・わざマシンなど\n種類ごとに切り替えられます' },
			{ s: ['.searchbar'], t: 'ページ内の検索', d: '名前を入れると\nこのページの中から探せます' }
		],
		legends: [
			{ s: ['.lg-jump'], t: '伝説と隠しポケモン', d: 'ボタンを押すと、伝説・幻のポケモンや\n隠しポケモンの一覧へ移動します' },
			{ s: ['.searchbar'], t: 'ページ内の検索', d: 'ポケモンや場所の名前を入れると\nこのページの中から探せます' },
			{ s: ['.secrets > *'], t: '出てくる場所と条件', d: '出てくる場所とレベル、出すための条件を\nポケモンごとにまとめています' },
			{ s: ['.secret .lg-top h2'], fit: 1, t: '図鑑で見る', d: 'ポケモンの絵か名前を押すと\n図鑑でくわしく見られます' }
		],
		warp: [
			{ s: ['.wp-nav'], t: 'グレード', d: 'グレードを押すと\nそのグレードで会えるポケモンへ移動します' }
		],
		dex: [
			{ s: ['#dexq'], t: '図鑑の検索', d: '名前・タイプ・とくせいを入れると\nポケモンを絞り込めます' },
			{ s: ['.tgrid'], t: 'タイプで絞り込み', d: 'タイプを押すと\nそのタイプのポケモンだけを表示します' },
			{ s: ['.dgroup:has(.dkind)'], t: '姿で絞り込み', d: '「通常」はメガシンカなどを除いた姿だけ\nほかのボタンはメガシンカ・ゲンシカイキや\nキョダイマックスの姿だけを表示します' },
			{ s: ['.dgroup:has(.dcaught)'], t: '捕まえたかで絞り込み', d: '捕獲済み・未捕獲のポケモンだけを\n表示できます\n記録はこのブラウザに保存されます' },
			{ s: ['.dexgrid .dcard'], t: 'くわしく見る', d: 'ポケモンを押すと\n種族値・技・出現場所などが見られます' },
			{ s: ['.dexgrid .dcard .dc-ball'], t: '捕まえた印', d: 'カード右上のボールを押すと捕獲済みになり\nもう一度押すと元に戻ります\n野生ポケモンのページの印ともつながっています' },
			{ t: 'アイコンの見かた', d: '番号や名前の横のアイコンは\nそのポケモンのすがたを表しています', icons: 1 }
		]
	};
	var FMLIST = [['mega', 'メ', 'メガシンカ'], ['primal', 'ゲ', 'ゲンシカイキ'], ['gmax', 'キ', 'キョダイマックス'], ['bform', 'バ', 'バトル中のすがた'],
		['alola', 'ア', 'アローラのすがた'], ['galar', 'ガ', 'ガラルのすがた'], ['hisui', 'ヒ', 'ヒスイのすがた'], ['paldea', 'パ', 'パルデアのすがた']];
	var METOUR = [
		{ s: ['#me .me-who'], t: 'トレーナーカード', d: 'ここに自分のアイコンと名前が出ます\n「アイコン・名前を変える」から\nアイコン 180 種類と名前を変えられます' },
		{ s: ['#me .me-bragw'], t: 'マイ・ベストチーム', d: '登録した手持ちを、Xなどに投稿できる\n画像にします\n横の ? を押すと説明が出ます' },
		{ s: ['#me .me-add'], t: '手持ちを登録', d: 'ポケモンの名前を入れて候補を押すと\n手持ちに追加されます（6 匹まで）\n名前がぴったり合えばエンターでも追加できます' },
		{ s: ['#me .me-party'], t: '手持ちの編集', d: 'ポケモンを押すと、技・持ち物・色違いを登録できます\nつかんで別のポケモンの上に落とすと入れかわります\n右上の×で外せます' },
		{ s: ['#me .me-clear'], t: '手持ちをクリア', d: '手持ちをまとめて外したいときは\nここを押します' },
		{ s: ['#me .me-ana'], t: '弱点とばつぐんなし', d: '手持ちの弱点と、どの技でもばつぐんを\n取れないタイプが出ます\nトレーナーのページには相性が出ます', last: 'わかった' }
	];
	var PKEY = (document.body.className.match(/\bpg-(\w+)/) || [])[1];
	var PTOUR = PTOURS[PKEY];
	var tour = null;
	function tourTarget(st) {
		for (var i = 0; st.s && i < st.s.length; i++) {
			var all = document.querySelectorAll(st.s[i]);
			for (var n = 0; n < all.length; n++) {
				if (all[n].getBoundingClientRect().width > 0 && !all[n].closest('[hidden]')) return all[n];
			}
		}
		/* スマホでメニューの中に入っているボタンは、三本線のボタンを指す */
		var mb = st.sp && document.querySelector('.menubtn');
		return mb && mb.getBoundingClientRect().width > 0 ? mb : null;
	}
	function tourShow(i) {
		if (!tour) return;
		tour.i = i;
		var steps = tour.steps, st = steps[i], el = tourTarget(st), hole = tour.hole, card = tour.card;
		if (el && tour.box) el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
		else if (el && tour.key !== 'tour') {
			var rr = el.getBoundingClientRect();
			if (rr.top < 90 || rr.bottom > innerHeight - 40) scrollTo({ top: Math.max(0, scrollY + rr.top - 110), behavior: 'instant' });
		}
		card.innerHTML = '<p class="tour-n">' + (i + 1) + ' / ' + steps.length + '</p><h3>' + esc(st.t) + '</h3><p>' + (!el && st.alt ? st.alt : st.sp && el && el.matches('.menubtn') ? st.sp : st.d).split('\n').map(function (x) { x = esc(x); return st.hl ? x.split(esc(st.hl)).join('<b class="tour-hl">' + esc(st.hl) + '</b>') : x; }).join('<br>') + '</p>'
			+ (st.icons ? '<ul class="tour-icons">' + FMLIST.map(function (f) { return '<li><span class="fm fm-' + f[0] + '">' + f[1] + '</span>' + esc(f[2]) + '</li>'; }).join('') + '</ul>' : '')
			+ '<div class="tour-btns">' + (i === steps.length - 1 ? '' : '<button type="button" class="tour-skip" data-tour="end">スキップ</button>') + '<span></span>'
			+ (i ? '<button type="button" class="tour-back" data-tour="back">戻る</button>' : '')
			+ '<button type="button" class="tour-next" data-tour="' + (st.last ? 'finish' : i === steps.length - 1 ? 'end' : 'next') + '">' + (st.last || (i === steps.length - 1 ? 'わかった' : i || tour.key !== 'tour' ? '次へ' : 'はじめる')) + '</button></div>';
		card.classList.toggle('mid', !el);
		var cw = card.offsetWidth, ch = card.offsetHeight;
		if (!el) {
			hole.style.cssText = 'left:50%;top:50%;width:0;height:0';
			card.style.left = Math.max(8, (innerWidth - cw) / 2) + 'px';
			card.style.top = Math.max(8, (innerHeight - ch) / 2) + 'px';
		} else {
			var r = el.getBoundingClientRect(), pad = 6;
			if (st.fit) {   /* 文字の部分だけ（画面の外に置いた読み上げ用の文字は除く） */
				var rg = document.createRange(); rg.selectNodeContents(el);
				var L = 1e9, T = 1e9, R = -1e9, B = -1e9;
				Array.prototype.forEach.call(rg.getClientRects(), function (q) {
					if (q.width < 1 || q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom) return;
					L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom);
				});
				if (R > L) r = { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T };
			}
			var hl = Math.max(3, r.left - pad), hr = Math.min(innerWidth - 3, r.right + pad);
			hole.style.cssText = 'left:' + hl + 'px;top:' + (r.top - pad) + 'px;width:' + (hr - hl) + 'px;height:' + (r.height + pad * 2) + 'px';
			card.style.left = Math.max(8, Math.min(innerWidth - cw - 8, r.left + r.width / 2 - cw / 2)) + 'px';
			card.style.top = (r.bottom + 16 + ch < innerHeight ? r.bottom + 16 : Math.max(8, r.top - ch - 16)) + 'px';
		}
		var nx = card.querySelector('.tour-next'); if (nx) nx.focus();
	}
	function tourEnd(toSettings) {
		if (!tour) return;
		var key = tour.key;
		tour.wrap.remove(); tour = null;
		document.documentElement.classList.remove('touring');
		save(key, '1');
		removeEventListener('resize', tourRe);
		if (key === 'tour') openSettings();   /* スキップしても設定は開く */
	}
	function tourRe() { if (tour) tourShow(tour.i); }
	function tourNoScroll(e) {
		if (!tour) return;
		if (e.type === 'keydown') {
			if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key) && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) e.preventDefault();
			return;
		}
		e.preventDefault();
	}
	['wheel', 'touchmove', 'keydown'].forEach(function (t) { addEventListener(t, tourNoScroll, { passive: false }); });
	function startTour(steps, key, box) {
		if (tour) return;
		if (!steps) { steps = TOUR; key = 'tour'; scrollTo(0, 0); }
		var wrap = document.createElement('div');
		wrap.className = 'tour';
		wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-label', 'サイトの使い方の案内');
		wrap.innerHTML = '<div class="tour-hole"></div><div class="tour-card"></div>';
		(box || document.body).appendChild(wrap);
		tour = { wrap: wrap, hole: wrap.firstChild, card: wrap.lastChild, i: 0, steps: steps, key: key, box: box };
		document.documentElement.classList.add('touring');
		wrap.addEventListener('click', function (e) {
			var b = e.target.closest('[data-tour]');
			if (!b) return;
			var a = b.dataset.tour;
			if (a === 'next') tourShow(tour.i + 1);
			else if (a === 'back') tourShow(tour.i - 1);
			else tourEnd(a === 'finish');
		});
		wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') tourEnd(false); });
		addEventListener('resize', tourRe);
		tourShow(0);
	}
	document.addEventListener('click', function (e) {
		var b = e.target.closest('[data-start-tour]');
		if (b) {
			e.preventDefault();
			var h = document.getElementById('howto'); if (h && h.open) h.close();
			if (b.hasAttribute('data-page-tour')) pageTour(true); else startTour();
		}
	});

	function pageTour(force) {
		if (!PTOUR || tour || (!force && load('tour-' + PKEY))) return;
		if (!force && document.querySelector('dialog[open]')) return;
		startTour(PTOUR, 'tour-' + PKEY);
	}
	/* 使い方の小窓に「このページの案内」を足す */
	if (PTOUR) {
		var htf = document.querySelector('.ht-foot');
		if (htf) {
			var pb = document.createElement('button');
			pb.type = 'button'; pb.className = 'ht-tour ht-ptour'; pb.textContent = 'このページの案内';
			pb.setAttribute('data-start-tour', ''); pb.setAttribute('data-page-tour', '');
			htf.insertBefore(pb, htf.querySelector('.set-ok'));
		}
	}

	/* ---------- トレーナーカード：アイコン・名前・手持ち（技・弱点）　トレーナーのページには相性 ---------- */
	var AVNONE = (document.querySelector('.mebtn .me-av') || {}).innerHTML || '';
	function avHtml(v) { return v ? '<img src="img/a/' + v + '.png" alt="">' : AVNONE; }
	/* 手持ち：[{k: キー, m: [技の番号]}]（前の形の ["キー"] も読める） */
	/* 手持ちをまだ一度もさわっていないときは、設定で選んだ最初のポケモンを 1 匹入れておく
	   （pages.py の STARTERS と同じ並び：ツタージャ・ポカブ・ミジュマル。クリアしたあとは空のまま） */
	var STARTER_KEYS = ['495-0', '498-0', '501-0'];
	function party() {
		try {
			var raw = load('party');
			if (raw === null || raw === undefined || raw === '') raw = JSON.stringify([STARTER_KEYS[+(load('starter') || 0)] || STARTER_KEYS[0]]);
			var a = JSON.parse(raw);
			if (!Array.isArray(a)) return [];
			return a.slice(0, 6).map(function (x) { return typeof x === 'string' ? { k: x, m: [] } : { k: x.k, m: (x.m || []).slice(0, 4), i: x.i || 0, s: x.s ? 1 : 0, n: typeof x.n === 'string' ? x.n.slice(0, NICK_MAX || 9) : '' }; }).filter(function (x) { return x.k; });
		} catch (e) { return []; }
	}
	function setParty(a) { save('party', JSON.stringify(a.slice(0, 6).map(function (x) { var o = { k: x.k, m: x.m || [] }; if (x.i) o.i = x.i; if (x.s) o.s = 1; if (x.n) o.n = x.n; return o; }))); }
	function paintMe() {
		var av = load('avatar') || '', nm = (load('player') || '').trim().slice(0, 6);
		$$('.me-av, #me .me-big').forEach(function (x) { x.innerHTML = avHtml(av); });
		$$('.mebtn').forEach(function (b) { b.classList.toggle('has-av', !!av); b.title = nm ? nm + ' のトレーナーカード' : 'トレーナーカード'; });
		$$('[data-avatar-pick]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.avatarPick === av ? 'true' : 'false'); });
		var n = document.querySelector('#me .me-name'); if (n) n.textContent = nm || '名前未設定';
	}
	paintMe();
	$$('[data-player-input]').forEach(function (pin) {
		pin.value = (load('player') || '').slice(0, 6);
		pin.addEventListener('input', function () {
			save('player', pin.value.trim().slice(0, 6));
			$$('[data-player-input]').forEach(function (x) { if (x !== pin) x.value = pin.value; });
			paintMe();
		});
	});
	var avpop = document.querySelector('[data-avatar-pop]');
	function avPop(open) {
		if (!avpop) return;
		avpop.hidden = !open;
		$$('.avmore').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
	}
	document.addEventListener('click', function (e) {
		if (!e.target.closest) return;
		var b = e.target.closest('[data-avatar-pick]');
		if (b) { save('avatar', b.dataset.avatarPick); paintMe(); if (b.closest('[data-avatar-pop]')) avPop(false); return; }
		if (e.target.closest('[data-avatar-more]')) { avPop(avpop && avpop.hidden); return; }
		if (avpop && !avpop.hidden && !e.target.closest('[data-avatar-pop]')) avPop(false);
	});
	/* 相性のデータ（assets/mons.js）は、手持ちを登録したときだけ読みこむ　技のデータ（assets/learn.js）は技を登録するときだけ */
	function lazy(src, ready) {
		var wait = [], done = null;
		return function (cb) {
			if (done) return cb(done);
			wait.push(cb);
			if (wait.length > 1) return;
			var sc = document.createElement('script');
			sc.src = src;
			sc.onload = function () { done = ready(); wait.splice(0).forEach(function (f) { f(done); }); };
			document.head.appendChild(sc);
		};
	}
	var D = null, L = null;
	var needMons = lazy('assets/mons.js?v=26752e90', function () {
		D = window.BB2_DATA; D.by = {}; D.tn = {};
		D.mons.forEach(function (m) { D.by[m[0]] = m; });
		D.types.forEach(function (t, i) { D.tn[t[0]] = i; });
		return D;
	});
	var needLearn = lazy('assets/learn.js?v=c00d7d84', function () { L = window.BB2_LEARN; return L; });
	var I = null;
	var needItems = lazy('assets/items.js?v=052937c2', function () { I = { list: window.BB2_ITEMS, by: {} }; I.list.forEach(function (x) { I.by[x[0]] = x; }); return I; });
	function needEdit(cb) { needLearn(function () { needItems(cb); }); }

	/* ---------- 図鑑のコンプリート率：捕まえたポケモンの種類（すがた違いはまとめて 1 種類）を全国と世代ごとに ---------- */
	var REGIONS = [['第1世代', 1, 151], ['第2世代', 152, 251], ['第3世代', 252, 386], ['第4世代', 387, 493], ['第5世代', 494, 649],
		['第6世代', 650, 721], ['第7世代', 722, 809], ['第8世代', 810, 905], ['第9世代', 906, 1025]];
	function dexPct(n, t) { return n >= t ? 100 : Math.floor(n / t * 1000) / 10; }
	function dexRate() {
		var got = {}, all = {}, out = [];
		try { (JSON.parse(localStorage.getItem('bb2g:caught') || '[]') || []).forEach(function (k) { var m = D.by[k]; if (m) got[m[3]] = 1; }); } catch (e) {}
		D.mons.forEach(function (m) { all[m[3]] = 1; });
		var tot = { name: '全国', key: 'all', n: 0, t: 0 };
		REGIONS.forEach(function (r) {
			var o = { name: r[0], key: r[0], n: 0, t: 0 };
			for (var d = r[1]; d <= r[2]; d++) if (all[d]) { o.t++; if (got[d]) o.n++; }
			o.p = dexPct(o.n, o.t); tot.n += o.n; tot.t += o.t; out.push(o);
		});
		tot.p = dexPct(tot.n, tot.t);
		return { all: tot, regions: out };
	}
	function pctTxt(p) { return (p === 100 || p % 1 === 0 ? p : p.toFixed(1)) + '%'; }
	function renderDexRate() {
		var box = document.querySelector('#me .me-dex-in');
		if (!box) return;
		needMons(function () {
			var R = dexRate(), a = R.all;
			box.innerHTML = '<div class="dx-all' + (a.p === 100 ? ' done' : '') + '"><b>' + pctTxt(a.p) + '</b><span>全国図鑑　' + a.n + ' / ' + a.t + ' 種類' + (a.p === 100 ? '　コンプリート' : '') + '</span>'
				+ '<i class="dx-bar"><i style="width:' + a.p + '%"></i></i></div><ul class="dx-reg">'
				+ R.regions.map(function (r) {
					return '<li class="' + (r.p === 100 ? 'done' : '') + '"><span>' + esc(r.name) + (r.p === 100 ? ' ✓' : '') + '</span><i class="dx-bar"><i style="width:' + r.p + '%"></i></i><b>' + pctTxt(r.p) + '</b><small>' + r.n + '/' + r.t + '</small></li>';
				}).join('') + '</ul>';
		});
	}
	/* 捕まえた記録が変わったら、新しく 100% になった図鑑をお祝いする */
	function checkDexDone() {
		needMons(function () {
			var R = dexRate(), done = {}, now = [];
			try { (JSON.parse(load('dex-done') || '[]') || []).forEach(function (k) { done[k] = 1; }); } catch (e) {}
			[R.all].concat(R.regions).forEach(function (r) {
				if (r.p === 100) { if (!done[r.key]) now.push(r); done[r.key] = 1; } else delete done[r.key];
			});
			save('dex-done', JSON.stringify(Object.keys(done)));
			if (now.length) dexYay(now);
		});
	}
	document.addEventListener('bb2g-caught', checkDexDone);
	function dexYay(list) {
		var big = list.filter(function (r) { return r.key === 'all'; })[0] || list[0];
		var host = $$('dialog[open]').pop() || document.body;
		var w = document.createElement('div');
		w.className = 'dexyay';
		var cs = ['#ff5f7a', '#ffd23f', '#3fd6ff', '#7cff6b', '#c48bff', '#ffffff', '#ff9f43'], conf = '';
		for (var i = 0; i < 90; i++) {
			conf += '<i class="dy-c" style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cs[i % cs.length] + ';animation-duration:' + (2.4 + Math.random() * 2.2).toFixed(2) + 's;animation-delay:' + (Math.random() * .9).toFixed(2) + 's;--r:' + (Math.random() * 720 - 360 | 0) + 'deg;--x:' + (Math.random() * 160 - 80 | 0) + 'px"></i>';
		}
		w.innerHTML = conf + '<div class="dy-card" role="alertdialog" aria-label="図鑑コンプリート"><p class="dy-k">CONGRATULATIONS</p>'
			+ '<p class="dy-medal" aria-hidden="true">★</p><h2>' + esc(big.key === 'all' ? '全国図鑑' : big.name + 'の図鑑') + '<br>コンプリート</h2>'
			+ '<p>おめでとう　' + big.t + ' 種類ぜんぶ捕まえました'
			+ (list.length > 1 ? '<br><small>' + list.filter(function (r) { return r !== big; }).map(function (r) { return esc(r.key === 'all' ? '全国' : r.name); }).join('・') + 'もコンプリート</small>' : '') + '</p>'
			+ '<button type="button" class="dy-ok">やったね</button></div>';
		host.appendChild(w);
		var close = function () { w.classList.add('out'); setTimeout(function () { w.remove(); }, 300); };
		w.querySelector('.dy-ok').addEventListener('click', close);
		w.addEventListener('click', function (e) { if (e.target === w) close(); });
		w.querySelector('.dy-ok').focus();
	}
	/* 色違い：ふつうの絵の色を、ROM の色違いのパレットの色に置きかえる（assets/shiny.js は色違いを使うときだけ） */
	var SH = null, shCache = {};
	var needShiny = lazy('assets/shiny.js?v=eaaa4f28', function () { SH = window.BB2_SHINY || {}; return SH; });
	function shinySrc(k, cb) {
		if (shCache[k]) return cb(shCache[k]);
		needShiny(function () {
			var im = new Image();
			im.onload = function () {
				var c = document.createElement('canvas'), x = c.getContext('2d');
				c.width = im.naturalWidth; c.height = im.naturalHeight;
				x.drawImage(im, 0, 0);
				var d = x.getImageData(0, 0, c.width, c.height), px = d.data, map = {}, h = SH[k] || '';
				for (var i = 0; i + 12 <= h.length; i += 12) map[parseInt(h.substr(i, 6), 16)] = parseInt(h.substr(i + 6, 6), 16);
				for (var j = 0; j < px.length; j += 4) {
					if (!px[j + 3]) continue;
					var v = map[(px[j] << 16) | (px[j + 1] << 8) | px[j + 2]];
					if (v !== undefined) { px[j] = v >> 16; px[j + 1] = (v >> 8) & 255; px[j + 2] = v & 255; }
				}
				x.putImageData(d, 0, 0);
				shCache[k] = c.toDataURL();
				cb(shCache[k]);
			};
			im.src = 'img/p/' + k + '.png';
		});
	}
	function paintShiny(root) { $$('img[data-shiny]', root).forEach(function (im) { shinySrc(im.dataset.shiny, function (u) { im.src = u; }); }); }
	var FMCOL = { gmax: ['#ff4f7b', '#6e0b2a'], alola: ['#ffb347', '#e8417e'], galar: ['#8d7bff', '#2d1b69'], hisui: ['#6fd8b0', '#1d5e49'], paldea: ['#ffcc4d', '#c2185b'] };
	var FMOF = [['キョダイマックス', 'gmax', 'キ'], ['アローラ', 'alola', 'ア'], ['ガラル', 'galar', 'ガ'], ['ヒスイ', 'hisui', 'ヒ'], ['パルデア', 'paldea', 'パ']];
	function fname(n) {
		var m = n.match(/^(.*?)\s*[（(](.*)[）)]\s*$/), f = null;
		if (!m) return { n: n, f: null };
		FMOF.forEach(function (x) { if (!f && m[2].indexOf(x[0]) === 0 && m[2].indexOf('キャップ') < 0) f = x; });   /* アローラキャップなどの服は地方のすがたではない */
		return { n: m[1], f: f };
	}
	function fnameHtml(n) {
		var o = fname(n);
		return esc(o.n) + (o.f ? '<i class="fm fm-' + o.f[1] + '" title="' + esc(o.f[0]) + '">' + o.f[2] + '</i>' : '');
	}
	function monImg(k, sh, extra) { return '<img src="img/p/' + k + '.png"' + (sh ? ' data-shiny="' + k + '"' : '') + ' alt=""' + (extra || '') + '>'; }
	/* 技も使う機能は、技を登録しているときだけ learn.js を待つ */
	function needData(cb) {
		needMons(function () {
			var P = party(), w = [];
			if (P.some(function (p) { return p.m.length; })) w.push(needLearn);
			if (P.some(function (p) { return p.i; })) w.push(needItems);
			(function next() { var f = w.shift(); if (f) f(next); else cb(D); })();
		});
	}
	function effv(a, ts) { var x = 1, r = D.eff[a]; ts.forEach(function (d) { x *= r[2].indexOf(d) >= 0 ? 0 : r[0].indexOf(d) >= 0 ? 2 : r[1].indexOf(d) >= 0 ? .5 : 1; }); return x; }
	function best(atk, ts) { var m = 0; atk.forEach(function (a) { m = Math.max(m, effv(a, ts)); }); return m; }
	/* 手持ち 1 匹：タイプと、攻めに使うタイプ（技を登録していれば攻撃技のタイプ、なければ自分のタイプ） */
	function member(p) {
		var m = D.by[p.k];
		if (!m) return null;
		var atk = [];
		if (L && p.m.length) p.m.forEach(function (id) { var v = L.moves[id]; if (v && v[2] !== 0 && atk.indexOf(v[1]) < 0) atk.push(v[1]); });
		return { k: m[0], n: m[1], t: m[2], atk: atk.length ? atk : m[2], mv: p.m };
	}
	function members() { return party().map(member).filter(Boolean); }
	/* 自分と相手（タイプ・技のタイプ）：こちらの技の通りやすさと、相手の技の受けやすさ */
	function vs(me, o) { return { off: best(me.atk, o.t), def: best(o.mv && o.mv.length ? o.t.concat(o.mv) : o.t, me.t) }; }
	function tchip(t) { return '<span class="type" style="--t:' + D.types[t][1] + '">' + esc(D.types[t][0]) + '</span>'; }
	function nm(m) { return esc(m.n); }
	var mdlg = document.getElementById('me'), mq = mdlg && mdlg.querySelector('.me-q'), mvbox = mdlg && mdlg.querySelector('.me-mv'), mvAt = -1;
	function analysis(P) {
		var ms = P.map(member).filter(Boolean);
		if (!ms.length) return '<div class="me-empty">ポケモンを追加すると<br>弱点とばつぐんなしを表示</div>';
		var h = '', weak = [];
		D.types.forEach(function (t, a) {
			var w = 0, r = 0;
			ms.forEach(function (m) { var e = effv(a, m.t); if (e >= 2) w++; else if (e < 1) r++; });
			if (w >= 2 && w > r) weak.push([a, w, r]);
		});
		weak.sort(function (x, y) { return (y[1] - y[2]) - (x[1] - x[2]); });
		h += '<section class="me-sec"><h3>弱点</h3>' + (weak.length
			? '<ul class="me-weak">' + weak.slice(0, 6).map(function (w) { return '<li>' + tchip(w[0]) + '<span>' + w[1] + '匹弱点</span></li>'; }).join('') + '</ul>'
			: '<p class="me-note">なし</p>') + '</section>';
		/* ばつぐんなし：手持ちの攻めのタイプで、ばつぐんを取れない相手のタイプ */
		var atk = [];
		ms.forEach(function (m) { m.atk.forEach(function (a) { if (atk.indexOf(a) < 0) atk.push(a); }); });
		var miss = D.types.map(function (t, d) { return d; }).filter(function (d) { return best(atk, [d]) < 2; });
		h += '<section class="me-sec"><h3>ばつぐんなし<small>' + (ms.some(function (m) { return m.mv.length; }) ? '技のタイプで判定（技なしはポケモンのタイプ）' : 'ポケモンのタイプで判定') + '</small></h3>'
			+ (miss.length ? '<ul class="me-weak me-miss">' + miss.map(function (d) { return '<li>' + tchip(d) + '</li>'; }).join('') + '</ul>' : '<p class="me-note">なし</p>') + '</section>';
		return h;
	}
	function mvchip(id) {
		var v = L && L.moves[id];
		return v ? '<span class="mvc" style="--t:' + D.types[v[1]][1] + '">' + esc(v[0]) + '</span>' : '';
	}
	function itchip(id) {
		var v = I && id && I.by[id];
		return v ? '<span class="mp-it" title="' + esc(v[1]) + '"><img src="' + v[2] + '" alt="' + esc(v[1]) + '"></span>' : '';
	}
	function renderMe() {
		if (!mdlg) return;
		paintMe();
		renderDexRate();
		var P = party(), h = '';
		mdlg.querySelector('.me-cnt').textContent = P.length + ' / 6';
		if (P.length) mdlg.querySelector('.me-nudge').hidden = true;
		mdlg.querySelector('.me-clear').hidden = !P.length;
		mdlg.querySelector('.me-tip').hidden = !P.length;
		for (var i = 0; i < 6; i++) {
			var m = P[i] && D.by[P[i].k];
			h += m ? '<li class="mp' + (i === mvAt ? ' on' : '') + '"><button type="button" class="mp-x" data-party-del="' + i + '" aria-label="' + esc(m[1]) + ' を外す">×</button>'
				+ '<button type="button" class="mp-b" data-party-moves="' + i + '" aria-label="' + esc(m[1]) + ' の技を登録">' + itchip(P[i].i) + (P[i].s ? '<span class="mp-sh" title="色違い">★</span>' : '') + monImg(m[0], P[i].s, ' loading="lazy"') + '<b>' + fnameHtml(m[1]) + '</b><span class="mp-ty">' + m[2].map(tchip).join('') + '</span>'
				+ '<span class="mp-mv">' + (P[i].m.length ? P[i].m.map(mvchip).join('') : '<i>技を登録</i>') + '</span></button></li>'
				: '<li class="mp mp-empty"><button type="button" data-party-focus aria-label="ポケモンを追加">＋</button></li>';
		}
		mdlg.querySelector('.me-party').innerHTML = h;
		mdlg.querySelector('.me-ana').innerHTML = analysis(P);
		renderMv();
		paintShiny(mdlg.querySelector('.me-party'));
	}
	/* 技の登録：覚える技から 4 つまで */
	function renderMv() {
		var P = party(), p = P[mvAt];
		if (!p || !L || !I) { mvbox.hidden = true; mvbox.innerHTML = ''; mvAt = p ? mvAt : -1; return; }
		var m = D.by[p.k], q = mvbox.querySelector('.mv-q'), qv = q ? q.value : '', iq = mvbox.querySelector('.it-q'), iv = iq ? iq.value : '';
		var slots = '';
		for (var i = 0; i < 4; i++) {
			var id = p.m[i], v = id && L.moves[id];
			slots += v ? '<button type="button" class="mv-slot" data-move-del="' + i + '" style="--t:' + D.types[v[1]][1] + '" aria-label="' + esc(v[0]) + ' を外す"><b>' + esc(v[0]) + '</b><small>' + esc(D.types[v[1]][0]) + '・' + esc(L.cats[v[2]]) + (v[3] > 1 ? '・' + v[3] : '') + '</small><i>×</i></button>'
				: '<span class="mv-slot mv-none">技 ' + (i + 1) + '</span>';
		}
		var it = p.i && I.by[p.i];
		mvbox.innerHTML = '<div class="mv-head">' + monImg(m[0], p.s) + '<b>' + fnameHtml(m[1]) + '</b><button type="button" class="sh-tg" data-shiny-toggle aria-pressed="' + (p.s ? 'true' : 'false') + '"><span aria-hidden="true">★</span>色違い</button><button type="button" class="mv-done" data-move-close>決定</button></div>'
			+ '<div class="ed-sec"><div class="ed-lab"><b>持ち物</b></div>'
			+ (it ? '<button type="button" class="it-cur" data-item-del aria-label="' + esc(it[1]) + ' を外す"><img src="' + it[2] + '" alt=""><b>' + esc(it[1]) + '</b><i>×</i></button>'
				: '<div class="it-add"><input type="search" class="it-q" placeholder="持ち物を検索" aria-label="持ち物を探す" autocomplete="off"><ul class="it-sug"></ul></div>')
			+ '</div><div class="ed-sec"><div class="ed-lab"><b>技</b><small>' + p.m.length + ' / 4</small>'
			+ (p.m.length ? '<button type="button" class="mv-clear" data-move-clear>技をクリア</button>' : '') + '</div>'
			+ '<div class="mv-slots">' + slots + '</div>'
			+ (p.m.length < 4 ? '<input type="search" class="mv-q" placeholder="技を検索（名前・タイプ）" aria-label="技を探す" autocomplete="off"><ul class="mv-list"></ul>' : '<p class="mv-full">4 つ登録済み　外すと選び直せます</p>') + '</div>';
		var nq = mvbox.querySelector('.mv-q');
		if (nq) { nq.value = qv; listMv(); }
		var ni = mvbox.querySelector('.it-q');
		if (ni) { ni.value = iv; listIt(); }
		mvbox.hidden = false;
		paintShiny(mvbox);
	}
	/* 持ち物の候補：前から一致を先に 8 個 */
	function listIt() {
		var box = mvbox.querySelector('.it-q'), ul = mvbox.querySelector('.it-sug');
		if (!box) return;
		var q = kata(box.value.trim());
		if (!q) { ul.innerHTML = ''; return; }
		var a = [], b = [];
		I.list.forEach(function (x) { var n = kata(x[1]), at = n.indexOf(q); if (at === 0) a.push(x); else if (at > 0) b.push(x); });
		ul.innerHTML = a.concat(b).slice(0, 8).map(function (x) {
			return '<li><button type="button" data-item-add="' + x[0] + '"><img src="' + x[2] + '" alt="" loading="lazy"><b>' + esc(x[1]) + '</b></button></li>';
		}).join('') || '<li class="me-none">該当なし</li>';
	}
	function listMv() {
		var p = party()[mvAt];
		if (!p) return;
		var q = kata(mvbox.querySelector('.mv-q').value.trim()), ids = (L.learn[p.k] || []).slice();
		ids = ids.filter(function (id) {
			var v = L.moves[id];
			return v && p.m.indexOf(id) < 0 && (!q || kata(v[0]).indexOf(q) >= 0 || D.types[v[1]][0] === mvbox.querySelector('.mv-q').value.trim());
		});
		/* タイプごとに分ける（自分のタイプが先）　中はレベルで覚える技をレベル順、ほかの技はその下にあいうえお順 */
		var me = D.by[p.k][2], all = L.learn[p.k] || [], lv = (L.lvs && L.lvs[p.k]) || [], lvOf = {};
		lv.forEach(function (l, n) { lvOf[all[n]] = l; });
		var order = me.concat(D.types.map(function (t, n) { return n; }).filter(function (n) { return me.indexOf(n) < 0; }));
		var groups = {};
		ids.forEach(function (id) { var t = L.moves[id][1]; (groups[t] = groups[t] || []).push(id); });
		var h = '';
		order.forEach(function (t) {
			var g = groups[t];
			if (!g) return;
			g.sort(function (a, b) {
				var la = lvOf[a], lb = lvOf[b];
				if (la !== undefined && lb !== undefined) return la - lb;
				if (la !== undefined) return -1;
				if (lb !== undefined) return 1;
				return kata(L.moves[a][0]).localeCompare(kata(L.moves[b][0]), 'ja');
			});
			h += '<li class="mv-grp" style="--t:' + D.types[t][1] + '"><span class="type" style="--t:' + D.types[t][1] + '">' + esc(D.types[t][0]) + '</span><i>' + g.length + '</i><span class="mv-hd">分類</span><span class="mv-hd">威力</span></li>' + g.map(function (id) {
				var v = L.moves[id], l = lvOf[id];
				return '<li><button type="button" data-move-add="' + id + '">' + (l !== undefined ? '<span class="mv-lv">Lv ' + (l || 1) + '</span>' : '<span class="mv-lv mv-etc">ほか</span>')
					+ '<b>' + esc(v[0]) + '</b><span class="mv-cat mc' + v[2] + '">' + esc(L.cats[v[2]]) + '</span><span class="mv-pw">' + (v[3] > 1 ? v[3] : '−') + '</span></button></li>';
			}).join('');
		});
		mvbox.querySelector('.mv-list').innerHTML = h || '<li class="me-none">該当なし</li>';
	}
	function kata(s) { return s.replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); }
	function suggest() {
		var q = kata(mq.value.trim()), ul = mdlg.querySelector('.me-sug');
		if (!q) { ul.innerHTML = ''; return; }
		var a = [], b = [];
		D.mons.forEach(function (m) { var n = kata(m[1]), x = n.indexOf(q); if (x === 0) a.push(m); else if (x > 0) b.push(m); });
		ul.innerHTML = a.concat(b).slice(0, 8).map(function (m) {
			return '<li><button type="button" data-party-add="' + m[0] + '" title="' + esc(m[1]) + '"><img src="img/p/' + m[0] + '.png" alt="" loading="lazy"><b>' + fnameHtml(m[1]) + '</b><span class="mp-ty">' + m[2].map(tchip).join('') + '</span></button></li>';
		}).join('') || '<li class="me-none">該当なし</li>';
	}
	function openMe() {
		if (!mdlg) return;
		closeSettings();
		needData(function () {
			renderMe();
			if (!mdlg.open) { if (mdlg.showModal) mdlg.showModal(); else mdlg.setAttribute('open', ''); }
			/* 中身が増えたので、前の版のチュートリアルを見た人にももう一度出す */
			if (!load('tour-me2')) setTimeout(function () { if (mdlg.open) startTour(METOUR, 'tour-me2', mdlg); }, 380);
		});
	}
	function closeMe() { if (mdlg && mdlg.open) { if (mdlg.close) mdlg.close(); else mdlg.removeAttribute('open'); } }
	function changed() { renderMe(); vsAll(); }
	if (mdlg) {
		mq.addEventListener('input', function () { needMons(suggest); });
		mq.addEventListener('keydown', function (e) {
			if (e.key !== 'Enter' || e.isComposing) return;
			e.preventDefault();
			needMons(function () {
				var q = kata(mq.value.trim()), hit = null;
				D.mons.forEach(function (m) { if (!hit && kata(m[1]) === q) hit = m; });
				var P = party();
				if (!hit) return;
				if (P.length >= 6) { mq.value = ''; mq.placeholder = '手持ちがいっぱい（6匹まで）'; suggest(); return; }
				P.push({ k: hit[0], m: [] }); setParty(P);
				mq.value = ''; suggest(); changed();
			});
		});
		mdlg.addEventListener('input', function (e) { if (e.target.classList.contains('mv-q')) listMv(); else if (e.target.classList.contains('it-q')) listIt(); });
		mdlg.addEventListener('keydown', function (e) {
			if (e.key !== 'Enter' || e.isComposing) return;
			if (e.target.classList.contains('it-q')) {
				e.preventDefault();
				var T = party(), pt = T[mvAt], qi = kata(e.target.value.trim()), hit = null;
				if (!pt || !qi) return;
				I.list.forEach(function (x) { if (!hit && kata(x[1]) === qi) hit = x; });
				if (hit) { pt.i = hit[0]; setParty(T); changed(); }
				return;
			}
			if (!e.target.classList.contains('mv-q')) return;
			e.preventDefault();
			var R = party(), p = R[mvAt], q = kata(e.target.value.trim());
			if (!p || !q || p.m.length >= 4) return;
			var id = (L.learn[p.k] || []).filter(function (x) { var v = L.moves[x]; return v && p.m.indexOf(x) < 0 && kata(v[0]) === q; })[0];
			if (id === undefined) return;
			p.m.push(id); setParty(R); changed();
			var nq = mvbox.querySelector('.mv-q'); if (nq) { nq.value = ''; listMv(); nq.focus(); }
		});
		/* 枠をつかんで別の枠に落とすと、その 2 匹を入れかえる */
		var drag = null, PARTY = mdlg.querySelector('.me-party');
		PARTY.addEventListener('pointerdown', function (e) {
			var li = e.target.closest('.mp:not(.mp-empty)');
			if (!li || e.target.closest('.mp-x') || e.button > 0) return;
			drag = { li: li, from: $$('.mp', PARTY).indexOf(li), x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
		});
		function dragTarget(e) {
			drag.ghost.style.visibility = 'hidden';
			var el = document.elementFromPoint(e.clientX, e.clientY);
			drag.ghost.style.visibility = '';
			var li = el && el.closest('.me-party .mp:not(.mp-empty)');
			return li ? $$('.mp', PARTY).indexOf(li) : -1;
		}
		addEventListener('pointermove', function (e) {
			if (!drag || e.pointerId !== drag.id) return;
			if (!drag.on) {
				if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
				drag.on = true;
				var r = drag.li.getBoundingClientRect(), g = drag.li.cloneNode(true);
				g.className += ' mp-ghost'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
				drag.dx = drag.x - r.left; drag.dy = drag.y - r.top;
				mdlg.appendChild(g); drag.ghost = g; drag.li.classList.add('mp-src'); PARTY.classList.add('dragging');
			}
			e.preventDefault();
			drag.ghost.style.left = (e.clientX - drag.dx) + 'px'; drag.ghost.style.top = (e.clientY - drag.dy) + 'px';
			var to = dragTarget(e);
			$$('.mp', PARTY).forEach(function (x, i) { x.classList.toggle('mp-drop', i === to && i !== drag.from); });
		}, { passive: false });
		function dragEnd(e) {
			if (!drag || e.pointerId !== drag.id) return;
			var d = drag; drag = null;
			if (!d.on) return;
			var to = e.type === 'pointerup' ? (d.ghost.style.visibility = 'hidden', dropAt(e)) : -1;
			d.ghost.remove(); PARTY.classList.remove('dragging');
			$$('.mp', PARTY).forEach(function (x) { x.classList.remove('mp-drop', 'mp-src'); });
			/* 落としたあとの click で技の画面が開かないようにする */
			var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
			addEventListener('click', kill, true); setTimeout(function () { removeEventListener('click', kill, true); }, 0);
			if (to < 0 || to === d.from) return;
			var P = party(), a = P[d.from]; P[d.from] = P[to]; P[to] = a;
			if (mvAt === d.from) mvAt = to; else if (mvAt === to) mvAt = d.from;
			setParty(P); changed();
		}
		function dropAt(e) {
			var el = document.elementFromPoint(e.clientX, e.clientY), li = el && el.closest('.me-party .mp:not(.mp-empty)');
			return li ? $$('.mp', PARTY).indexOf(li) : -1;
		}
		addEventListener('pointerup', dragEnd);
		addEventListener('pointercancel', dragEnd);
		mdlg.addEventListener('close', function () { mvAt = -1; if (tour && tour.box === mdlg) tourEnd(false); });
		mdlg.addEventListener('click', function (e) {
			if (e.target === mdlg) return closeMe();
			var a = e.target.closest('[data-party-add]');
			if (a) {
				var P = party();
				if (P.length >= 6) mq.placeholder = '手持ちがいっぱい（6匹まで）';
				else P.push({ k: a.dataset.partyAdd, m: [] });
				setParty(P);
				mq.value = ''; suggest(); changed();
				return;
			}
			var d = e.target.closest('[data-party-del]');
			if (d) {
				var Q = party(), i = +d.dataset.partyDel;
				Q.splice(i, 1); setParty(Q);
				if (mvAt === i) mvAt = -1; else if (mvAt > i) mvAt--;
				mq.placeholder = 'ポケモンを追加'; changed(); return;
			}
			if (e.target.closest('[data-party-clear]')) {
				if (confirm('手持ちをクリアしますか')) { setParty([]); mvAt = -1; mq.placeholder = 'ポケモンを追加'; changed(); }
				return;
			}
			var mvb = e.target.closest('[data-party-moves]');
			if (mvb) {
				var n = +mvb.dataset.partyMoves;
				mvAt = mvAt === n ? -1 : n;
				needEdit(function () { renderMe(); if (mvAt >= 0) mvbox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
				return;
			}
			var ma = e.target.closest('[data-move-add]');
			if (ma) {
				var R = party(), p = R[mvAt];
				if (p && p.m.length < 4) { p.m.push(+ma.dataset.moveAdd); setParty(R); mvbox.querySelector('.mv-q').value = ''; changed(); }
				return;
			}
			var md = e.target.closest('[data-move-del]');
			if (md) { var S = party(), ps = S[mvAt]; if (ps) { ps.m.splice(+md.dataset.moveDel, 1); setParty(S); changed(); } return; }
			if (e.target.closest('[data-move-close]')) { mvAt = -1; renderMe(); return; }
			if (e.target.closest('[data-shiny-toggle]')) { var Z = party(); if (Z[mvAt]) { Z[mvAt].s = Z[mvAt].s ? 0 : 1; setParty(Z); changed(); } return; }
			if (e.target.closest('[data-move-clear]')) { var C = party(); if (C[mvAt]) { C[mvAt].m = []; setParty(C); changed(); } return; }
			var ia = e.target.closest('[data-item-add]');
			if (ia) { var G = party(); if (G[mvAt]) { G[mvAt].i = +ia.dataset.itemAdd; setParty(G); changed(); } return; }
			if (e.target.closest('[data-item-del]')) { var H = party(); if (H[mvAt]) { H[mvAt].i = 0; setParty(H); changed(); } return; }
			if (e.target.closest('[data-party-focus]')) mq.focus();
		});
	}

	/* ---------- 自慢の手持ち：手持ち 6 匹を、ゲームの手持ち画面のような 1600×900 の画像にする ---------- */
	var bdlg = document.getElementById('brag'), bcv = bdlg && bdlg.querySelector('.br-cv');
	var BR = { bg: load('brag-bg') || 'night', fx: load('brag-fx') || 'sparkle', moves: load('brag-moves') !== '0', item: load('brag-item') !== '0', trainer: load('brag-trainer') !== '0', form: load('brag-form') !== '0', dex: load('brag-dex') !== '0' };
	/* 背景ごとの色：パネル・文字・アクセント */
	var THEMES = {
		night: { dark: 1, ink: '#ffffff', sub: 'rgba(255,255,255,.72)', panel: 'rgba(8,12,32,.62)', line: '#38e8ff', acc: '#ff3fa4' },
		flame: { dark: 1, ink: '#ffffff', sub: 'rgba(255,240,220,.8)', panel: 'rgba(40,6,0,.55)', line: '#ffb03b', acc: '#ffe066' },
		ocean: { dark: 1, ink: '#ffffff', sub: 'rgba(220,245,255,.8)', panel: 'rgba(0,30,60,.5)', line: '#7fe3ff', acc: '#ffffff' },
		pink: { dark: 0, ink: '#5a2346', sub: 'rgba(90,35,70,.7)', panel: 'rgba(255,255,255,.72)', line: '#ff8cc6', acc: '#ff5fa8' },
		candy: { dark: 0, ink: '#3b2a5a', sub: 'rgba(59,42,90,.7)', panel: 'rgba(255,255,255,.75)', line: '#8fd3ff', acc: '#ff8a5c' },
		cosmos: { dark: 1, ink: '#ffffff', sub: 'rgba(235,225,255,.78)', panel: 'rgba(20,6,40,.55)', line: '#c69bff', acc: '#7ef9ff' },
		aurora: { dark: 1, ink: '#ffffff', sub: 'rgba(225,255,245,.78)', panel: 'rgba(4,20,30,.5)', line: '#6dffc4', acc: '#c7a6ff' },
		retro: { dark: 0, ink: '#0f380f', sub: 'rgba(15,56,15,.75)', panel: 'rgba(155,188,15,.55)', line: '#306230', acc: '#0f380f', pixel: 1 }
	};
	function rnd(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
	function rr(x, c, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
	function star(x, cx, cy, r) { x.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .28 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); }
	function heart(x, cx, cy, r) { x.beginPath(); x.moveTo(cx, cy + r * .9); x.bezierCurveTo(cx - r * 1.6, cy - r * .2, cx - r * .6, cy - r * 1.3, cx, cy - r * .4); x.bezierCurveTo(cx + r * .6, cy - r * 1.3, cx + r * 1.6, cy - r * .2, cx, cy + r * .9); }
	function drawBg(x, W, H, k) {
		var g, R = rnd(7), i;
		if (k === 'night') {
			g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b0f2e'); g.addColorStop(.6, '#1a0b3a'); g.addColorStop(1, '#2a0630');
			x.fillStyle = g; x.fillRect(0, 0, W, H);
			x.save(); x.globalAlpha = .18; x.strokeStyle = '#38e8ff'; x.lineWidth = 2;
			for (i = -H; i < W; i += 60) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H * .6, 0); x.stroke(); }
			x.restore();
			[[W * .85, H * .1, 420, 'rgba(255,63,164,.35)'], [W * .1, H * .9, 460, 'rgba(56,232,255,.28)']].forEach(function (c) { var r = x.createRadialGradient(c[0], c[1], 0, c[0], c[1], c[2]); r.addColorStop(0, c[3]); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H); });
		} else if (k === 'flame') {
			g = x.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#ff7a18'); g.addColorStop(.45, '#c2161d'); g.addColorStop(1, '#2b0505');
			x.fillStyle = g; x.fillRect(0, 0, W, H);
			for (i = 0; i < 70; i++) { var ex = R() * W, ey = R() * H, er = 2 + R() * 6; x.fillStyle = 'rgba(255,' + (160 + R() * 90 | 0) + ',60,' + (.3 + R() * .6) + ')'; x.beginPath(); x.arc(ex, ey, er, 0, 7); x.fill(); }
			x.save(); x.globalAlpha = .25; x.fillStyle = '#ffcf5a';
			for (i = 0; i < 12; i++) { var fx0 = i * W / 11; x.beginPath(); x.moveTo(fx0 - 90, H); x.quadraticCurveTo(fx0 + 20, H - 180 - R() * 160, fx0 + 90, H); x.fill(); }
			x.restore();
		} else if (k === 'ocean') {
			g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#36c5f0'); g.addColorStop(.5, '#1060b0'); g.addColorStop(1, '#06204a');
			x.fillStyle = g; x.fillRect(0, 0, W, H);
			x.save(); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 3;
			for (i = 0; i < 9; i++) { x.beginPath(); for (var wx = 0; wx <= W; wx += 20) x.lineTo(wx, 120 + i * 95 + Math.sin(wx / 90 + i) * 14); x.stroke(); }
			for (i = 0; i < 45; i++) { x.beginPath(); x.arc(R() * W, R() * H, 4 + R() * 16, 0, 7); x.stroke(); }
			x.restore();
		} else if (k === 'pink') {
			g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffd6ec'); g.addColorStop(.5, '#e9d4ff'); g.addColorStop(1, '#c9ecff');
			x.fillStyle = g; x.fillRect(0, 0, W, H);
			for (i = 0; i < 40; i++) { x.fillStyle = ['rgba(255,140,198,.45)', 'rgba(200,160,255,.45)', 'rgba(255,255,255,.7)'][i % 3]; heart(x, R() * W, R() * H, 10 + R() * 22); x.fill(); }
			x.fillStyle = 'rgba(255,255,255,.5)'; for (i = 0; i < 60; i++) { star(x, R() * W, R() * H, 4 + R() * 8); x.fill(); }
		} else if (k === 'candy') {
			x.fillStyle = '#fff4d6'; x.fillRect(0, 0, W, H);
			var cs = ['#ffb3c7', '#a8e6ff', '#c8f7b0', '#ffe08a', '#d9b8ff'];
			x.save(); x.globalAlpha = .55; for (i = -H; i < W + H; i += 70) { x.fillStyle = cs[(i / 70 + 50 | 0) % cs.length]; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 35, 0); x.lineTo(i + 35 - H, H); x.lineTo(i - H, H); x.fill(); } x.restore();
			x.fillStyle = 'rgba(255,255,255,.65)'; for (i = 0; i < 80; i++) { x.beginPath(); x.arc(R() * W, R() * H, 6 + R() * 10, 0, 7); x.fill(); }
		} else if (k === 'cosmos') {
			x.fillStyle = '#07021a'; x.fillRect(0, 0, W, H);
			[[W * .3, H * .35, 520, 'rgba(140,60,255,.45)'], [W * .75, H * .7, 480, 'rgba(255,60,180,.3)'], [W * .6, H * .2, 380, 'rgba(60,200,255,.25)']].forEach(function (c) { var r = x.createRadialGradient(c[0], c[1], 0, c[0], c[1], c[2]); r.addColorStop(0, c[3]); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H); });
			for (i = 0; i < 260; i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + R() * .7) + ')'; x.fillRect(R() * W, R() * H, R() < .9 ? 2 : 3, R() < .9 ? 2 : 3); }
			x.fillStyle = '#fff'; for (i = 0; i < 10; i++) { star(x, R() * W, R() * H, 8 + R() * 10); x.fill(); }
			x.save(); x.strokeStyle = 'rgba(198,155,255,.35)'; x.lineWidth = 2; x.beginPath(); x.ellipse(W * .82, H * .2, 120, 34, -.3, 0, 7); x.stroke(); x.fillStyle = 'rgba(198,155,255,.55)'; x.beginPath(); x.arc(W * .82, H * .2, 48, 0, 7); x.fill(); x.restore();
		} else if (k === 'aurora') {
			x.fillStyle = '#031421'; x.fillRect(0, 0, W, H);
			x.save(); x.globalCompositeOperation = 'lighter';
			[['rgba(80,255,180,.35)', 160], ['rgba(120,140,255,.3)', 300], ['rgba(200,120,255,.22)', 420]].forEach(function (c, n) {
				x.fillStyle = c[0]; x.beginPath(); x.moveTo(0, c[1]);
				for (var ax = 0; ax <= W; ax += 40) x.lineTo(ax, c[1] + Math.sin(ax / 220 + n * 2) * 70);
				for (ax = W; ax >= 0; ax -= 40) x.lineTo(ax, c[1] + 220 + Math.sin(ax / 180 + n) * 60);
				x.closePath(); x.fill();
			});
			x.restore();
			for (i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,' + (.25 + R() * .6) + ')'; x.fillRect(R() * W, R() * H, 2, 2); }
		} else {   /* retro：むかしの携帯ゲーム機の 4 色 */
			x.fillStyle = '#9bbc0f'; x.fillRect(0, 0, W, H);
			x.fillStyle = 'rgba(48,98,48,.18)'; for (var gy = 0; gy < H; gy += 8) x.fillRect(0, gy, W, 2);
			x.fillStyle = 'rgba(15,56,15,.25)'; for (i = 0; i < 30; i++) { var rx = (R() * W / 16 | 0) * 16, ry = (R() * H / 16 | 0) * 16; x.fillRect(rx, ry, 16, 16); }
		}
	}
	function drawFx(x, W, H, k, T) {
		var R = rnd(42), i;
		if (k === 'sparkle') {
			x.save(); x.shadowColor = T.dark ? '#fff' : T.line; x.shadowBlur = 12;
			for (i = 0; i < 26; i++) { x.fillStyle = i % 3 ? 'rgba(255,255,255,.9)' : T.acc; star(x, R() * W, R() * H, 6 + R() * 14); x.fill(); }
			x.restore();
		} else if (k === 'rays') {
			x.save(); x.globalCompositeOperation = T.dark ? 'lighter' : 'source-over';
			for (i = 0; i < 9; i++) { var a = -.9 + i * .22, g = x.createLinearGradient(W / 2, -100, W / 2, H); g.addColorStop(0, 'rgba(255,255,255,' + (T.dark ? .16 : .35) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(W / 2, -100); x.lineTo(W / 2 + Math.sin(a) * 2000 - 60, H + 400); x.lineTo(W / 2 + Math.sin(a) * 2000 + 60, H + 400); x.closePath(); x.fill(); }
			x.restore();
		} else if (k === 'confetti') {
			var cs = ['#ff5f7a', '#ffd23f', '#3fd6ff', '#7cff6b', '#c48bff', '#ffffff'];
			for (i = 0; i < 120; i++) { x.save(); x.translate(R() * W, R() * H); x.rotate(R() * 6.3); x.fillStyle = cs[i % cs.length]; x.globalAlpha = .85; x.fillRect(-7, -3, 14, 6); x.restore(); }
		} else if (k === 'hearts') {
			var hc = ['#ff5f9e', '#ff8fc1', '#ffc2dc', '#ff3f7a'];
			for (i = 0; i < 34; i++) { x.save(); x.globalAlpha = .55 + R() * .4; x.fillStyle = hc[i % 4]; x.shadowColor = 'rgba(255,80,150,.6)'; x.shadowBlur = 10; heart(x, R() * W, R() * H, 10 + R() * 22); x.fill(); x.restore(); }
		} else if (k === 'snow') {
			x.save(); x.fillStyle = '#fff'; x.shadowColor = 'rgba(200,230,255,.9)'; x.shadowBlur = 8;
			for (i = 0; i < 170; i++) { var sr = R(); x.globalAlpha = .5 + sr * .5; x.beginPath(); x.arc(R() * W, R() * H, 1.5 + sr * 5, 0, 7); x.fill(); }
			x.restore();
		} else if (k === 'bubbles') {
			for (i = 0; i < 40; i++) {
				var bx = R() * W, by = R() * H, br = 8 + R() * 34, bg = x.createRadialGradient(bx - br * .35, by - br * .35, 1, bx, by, br);
				bg.addColorStop(0, 'rgba(255,255,255,.55)'); bg.addColorStop(.7, 'rgba(160,220,255,.08)'); bg.addColorStop(1, 'rgba(200,240,255,.35)');
				x.fillStyle = bg; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill();
				x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.stroke();
			}
		} else if (k === 'sakura') {
			for (i = 0; i < 60; i++) {
				x.save(); x.translate(R() * W, R() * H); x.rotate(R() * 6.3); var ps = 8 + R() * 10;
				x.globalAlpha = .7 + R() * .3; x.fillStyle = i % 3 ? '#ffc4dd' : '#ff9ec4';
				x.beginPath(); x.moveTo(0, -ps); x.quadraticCurveTo(ps, -ps * .2, 0, ps); x.quadraticCurveTo(-ps, -ps * .2, 0, -ps); x.fill();
				x.restore();
			}
		} else if (k === 'bolt') {
			x.save(); x.strokeStyle = '#fff6a8'; x.shadowColor = '#ffe14a'; x.shadowBlur = 24; x.lineCap = x.lineJoin = 'round';
			for (i = 0; i < 4; i++) {
				var lx = (i + .3 + R() * .4) * W / 4, ly = -20; x.lineWidth = 4 + R() * 3; x.beginPath(); x.moveTo(lx, ly);
				while (ly < H * (.35 + R() * .4)) { lx += (R() - .5) * 90; ly += 40 + R() * 50; x.lineTo(lx, ly); }
				x.stroke();
			}
			x.restore();
		} else if (k === 'meteor') {
			x.save(); x.lineCap = 'round';
			for (i = 0; i < 14; i++) {
				var mx = R() * W * 1.2, my = R() * H * .8 - 60, ml = 120 + R() * 220, mg = x.createLinearGradient(mx, my, mx - ml, my - ml * .45);
				mg.addColorStop(0, 'rgba(255,255,255,.95)'); mg.addColorStop(1, 'rgba(255,255,255,0)');
				x.strokeStyle = mg; x.lineWidth = 2 + R() * 3; x.beginPath(); x.moveTo(mx, my); x.lineTo(mx - ml, my - ml * .45); x.stroke();
				x.fillStyle = '#fff'; x.shadowColor = T.acc; x.shadowBlur = 16; x.beginPath(); x.arc(mx, my, 3, 0, 7); x.fill(); x.shadowBlur = 0;
			}
			x.restore();
		} else if (k === 'spot') {
			var sg = x.createRadialGradient(W / 2, H * .55, 60, W / 2, H * .55, W * .62);
			sg.addColorStop(0, 'rgba(255,255,255,' + (T.dark ? .14 : .28) + ')'); sg.addColorStop(.55, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(0,0,0,.42)');
			x.fillStyle = sg; x.fillRect(0, 0, W, H);
		} else if (k === 'scan') {
			x.fillStyle = 'rgba(0,0,0,.16)'; for (var y = 0; y < H; y += 4) x.fillRect(0, y, W, 2);
			var v = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
		}
	}
	function loadImg(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
	function monSrcP(k, sh) { return new Promise(function (ok) { if (sh) shinySrc(k, ok); else ok('img/p/' + k + '.png'); }); }
	function fit(x, text, max, size, weight) { var f = size; do { x.font = weight + ' ' + f + 'px ' + FONT; f -= 2; } while (x.measureText(text).width > max && f > 12); }
	var FONT = getComputedStyle(document.body).fontFamily;
	var bragJob = 0;
	function drawBrag() {
		if (!bcv) return;
		var job = ++bragJob, P = party(), x = bcv.getContext('2d'), W = 1600, H = 900, T = THEMES[BR.bg] || THEMES.night;
		bdlg.querySelector('.br-wait').hidden = false;
		needData(function () {
			P = P.filter(function (p) { return D.by[p.k]; });   /* 図鑑にないものは詰める */
			var need = P.some(function (p) { return p.s; }) ? needShiny : function (f) { f(); };
			need(function () {
				var av = load('avatar') || '';
				Promise.all([av ? loadImg('img/a/' + av + '.png') : null].concat(P.map(function (p) { return monSrcP(p.k, p.s).then(loadImg); }))
					.concat(P.map(function (p) { var it = I && p.i && I.by[p.i]; return it ? loadImg(it[2]) : null; }))).then(function (ims) {
					if (job !== bragJob) return;
					var avIm = ims[0], mons = ims.slice(1, 1 + P.length), its = ims.slice(1 + P.length);
					x.clearRect(0, 0, W, H);
					x.imageSmoothingEnabled = false;
					drawBg(x, W, H, BR.bg);
					/* 見出し */
					var nm = BR.trainer ? (load('player') || '').trim().slice(0, 6) : '', top = 44;
					{
						x.save(); x.beginPath(); x.arc(96, 92, 50, 0, 7); x.fillStyle = T.panel; x.fill(); x.lineWidth = 5; x.strokeStyle = T.line; x.stroke(); x.clip();
						if (avIm) x.drawImage(avIm, 46, 42, 100, 100);
						x.restore();
						x.fillStyle = T.sub; x.font = '800 22px ' + FONT; x.fillText('TRAINER', 166, 76);
						x.fillStyle = T.ink; fit(x, nm || 'トレーナー', 560, 50, '900'); x.fillText(nm || 'トレーナー', 164, 126);
						if (BR.dex) {   /* 名前の右に「図鑑 ○%」 */
							var dr = dexRate().all, dx0 = 164 + x.measureText(nm || 'トレーナー').width + 24, comp = dr.p === 100;
							var lab = comp ? '図鑑コンプリート' : '図鑑 ' + pctTxt(dr.p);
							x.font = '900 26px ' + FONT; var dw = x.measureText(lab).width + 40;
							rr(x, null, dx0, 86, dw, 46, 23);
							if (comp) { var cg = x.createLinearGradient(dx0, 0, dx0 + dw, 0); cg.addColorStop(0, '#ffd84a'); cg.addColorStop(1, '#ff8a3d'); x.fillStyle = cg; }
							else x.fillStyle = T.panel;
							x.fill(); x.lineWidth = 3; x.strokeStyle = comp ? '#ffe9a0' : T.line; x.stroke();
							if (!comp) { x.save(); rr(x, null, dx0, 86, dw, 46, 23); x.clip(); x.fillStyle = T.line; x.globalAlpha = .28; x.fillRect(dx0, 86, dw * dr.p / 100, 46); x.restore(); }
							x.fillStyle = comp ? '#3a2200' : T.ink; x.fillText(lab, dx0 + 20, 118);
						}
					}
					x.textAlign = 'right';
					x.fillStyle = T.ink; x.font = '900 40px ' + FONT; x.fillText('Boundless Black 2 FOR JP', W - 48, 96);
					x.fillStyle = T.line; x.font = '800 22px ' + FONT; x.fillText('MY BEST TEAM', W - 48, 128);
					x.textAlign = 'left';
					/* 並べ方：匹数に合わせて、すき間ができないように行ごとに分ける（6 匹ならゲームと同じ横 2 × 縦 3） */
					var ROWS = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [2, 2, 2] }[P.length] || [];
					var L0 = 48, T0 = 170, AW = W - 96, AH = 690, G = 22, rowH = (AH - G * (ROWS.length - 1)) / ROWS.length, k = 0;
					ROWS.forEach(function (nr, r) {
						var w = (AW - G * (nr - 1)) / nr;
						for (var c = 0; c < nr; c++, k++) drawCard(x, T, L0 + c * (w + G), T0 + r * (rowH + G), w, rowH, P[k], mons[k], its[k], true);
					});
					drawFx(x, W, H, BR.fx, T);
					x.fillStyle = T.sub; x.font = '700 18px ' + FONT; x.textAlign = 'right'; x.fillText('BB2 日本語攻略ガイド', W - 48, H - 14); x.textAlign = 'left';
					bdlg.querySelector('.br-wait').hidden = true;
				});
			});
		});
	}

	/* 1 匹ぶんの枠：横長なら絵を左に、縦長なら絵を上に */
	function drawCard(x, T, l, t, w, h, p, im, it, lux) {
		var m = D.by[p.k], c0 = D.types[m[2][0]][1], c1 = D.types[m[2][1] === undefined ? m[2][0] : m[2][1]][1];
		rr(x, null, l, t, w, h, 26); x.fillStyle = T.panel; x.fill();
		if (lux) {
			/* タイプの色をうっすら重ねて、図鑑番号を大きく透かしで入れる */
			x.save(); x.clip();
			var tg = x.createLinearGradient(l, t, l + w, t + h); tg.addColorStop(0, c0 + '40'); tg.addColorStop(.6, c1 + '14'); tg.addColorStop(1, c1 + '38');
			x.fillStyle = tg; x.fillRect(l, t, w, h);
			var no = 'No.' + ('000' + p.k.split('-')[0]).slice(-4), fs = Math.min(h * .42, w * .2);
			x.font = 'italic 900 ' + fs + 'px ' + FONT; x.textAlign = 'right'; x.fillStyle = T.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)';
			x.fillText(no, l + w - 14, t + h - 14); x.textAlign = 'left';
			/* 光の帯 */
			x.globalAlpha = T.dark ? .07 : .18; x.fillStyle = '#fff';
			x.beginPath(); x.moveTo(l + w * .55, t); x.lineTo(l + w * .7, t); x.lineTo(l + w * .45, t + h); x.lineTo(l + w * .3, t + h); x.fill();
			x.restore();
			rr(x, null, l, t, w, h, 26);
			var bg2 = x.createLinearGradient(l, t, l + w, t + h); bg2.addColorStop(0, p.s ? T.acc : c0); bg2.addColorStop(1, p.s ? '#ffd84a' : c1);
			x.save(); x.shadowColor = p.s ? T.acc : c0; x.shadowBlur = 22; x.lineWidth = 5; x.strokeStyle = bg2; x.stroke(); x.restore();
			/* 角の飾り */
			x.save(); x.strokeStyle = T.dark ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.95)'; x.lineWidth = 4; x.lineCap = 'round';
			[[l + 14, t + 14, 1, 1], [l + w - 14, t + h - 14, -1, -1]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1] + 34 * q[3]); x.lineTo(q[0], q[1]); x.lineTo(q[0] + 34 * q[2], q[1]); x.stroke(); });
			x.restore();
		} else {
			x.lineWidth = 4; x.strokeStyle = p.s ? T.acc : T.line; x.stroke();
		}
		var fn = fname(m[1]), title = (p.n || '').trim() || fn.n, fm = BR.form ? fn.f : null, hasIt = BR.item && it;
		var mv = BR.moves && L ? p.m.map(function (id) { return L.moves[id]; }).filter(Boolean) : [];
		var horiz = w / h >= 2.2, t0 = D.types[m[2][0]][1];
		function sprite(cx, cy, box) {
			if (lux) {
				var rayG = x.createRadialGradient(cx, cy, box * .12, cx, cy, box * .58); rayG.addColorStop(0, t0 + '55'); rayG.addColorStop(1, t0 + '00');
				x.save(); x.translate(cx, cy); x.globalAlpha = T.dark ? .55 : .6; x.fillStyle = rayG;
				for (var a = 0; a < 12; a++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(box * .58, -box * .035); x.lineTo(box * .58, box * .035); x.fill(); }
				x.restore();
				x.save(); x.globalAlpha = .45; var pg = x.createRadialGradient(cx, cy + box * .4, 2, cx, cy + box * .4, box * .34); pg.addColorStop(0, '#fff'); pg.addColorStop(1, 'rgba(255,255,255,0)');
				x.fillStyle = pg; x.beginPath(); x.ellipse(cx, cy + box * .4, box * .34, box * .08, 0, 0, 7); x.fill(); x.restore();
			}
			var rg = x.createRadialGradient(cx, cy, 10, cx, cy, box / 2); rg.addColorStop(0, t0 + 'aa'); rg.addColorStop(1, t0 + '00');
			x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, box / 2, 0, 7); x.fill();
			/* 3 倍以上は整数倍でくっきり、それより小さいときは枠いっぱいまで（大きい絵が 1 倍のまま小さくならないように） */
			if (im) { var fr = Math.min((box - 10) / im.width, (box - 10) / im.height), sc = fr >= 3 ? Math.floor(fr) : fr; x.drawImage(im, cx - im.width * sc / 2, cy - im.height * sc / 2, im.width * sc, im.height * sc); }
			if (p.s) shinyFx(cx, cy, box);
		}
		/* 色違い：金色の後光と、絵のまわりに散るキラキラ */
		function shinyFx(cx, cy, box) {
			var SR = rnd(p.k.length * 97 + box | 0);
			x.save(); x.globalCompositeOperation = T.dark ? 'lighter' : 'source-over';
			var hg = x.createRadialGradient(cx, cy, box * .2, cx, cy, box * .55); hg.addColorStop(0, 'rgba(255,216,74,0)'); hg.addColorStop(.75, 'rgba(255,216,74,.22)'); hg.addColorStop(1, 'rgba(255,216,74,0)');
			x.fillStyle = hg; x.beginPath(); x.arc(cx, cy, box * .55, 0, 7); x.fill();
			x.restore();
			x.save(); x.shadowColor = '#ffd84a'; x.shadowBlur = 12;
			var spots = [[-.38, -.3, .11], [.36, -.36, .085], [.42, .12, .06], [-.42, .2, .07], [.05, -.46, .055], [-.2, .42, .05], [.28, .38, .065]];
			spots.forEach(function (q, n) {
				var r = box * q[2] * (.85 + SR() * .3);
				x.fillStyle = n % 3 === 1 ? '#ffffff' : '#ffe27a'; star(x, cx + box * q[0], cy + box * q[1], r); x.fill();
				x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + box * q[0], cy + box * q[1], r * .16, 0, 7); x.fill();
			});
			x.restore();
		}
		/* 名前（ニックネーム）・すがたのアイコン・持ち物を 1 行に */
		function shinyTag(tx, ty) {
			x.save(); x.font = '900 22px ' + FONT; var tw = x.measureText('★ SHINY').width + 28;
			rr(x, null, tx, ty, tw, 36, 18); var sg = x.createLinearGradient(tx, ty, tx + tw, ty); sg.addColorStop(0, '#ffd84a'); sg.addColorStop(1, '#ff8a3d');
			x.fillStyle = sg; x.shadowColor = '#ffb13d'; x.shadowBlur = 14; x.fill(); x.shadowBlur = 0; x.fillStyle = '#3a2200'; x.fillText('★ SHINY', tx + 14, ty + 26); x.restore();
		}
		function titleRow(x0, base, maxW, size, center) {
			var ex = (fm ? size * 1.2 : 0) + (hasIt ? size * 1.3 : 0);
			fit(x, title, maxW - ex, size, '900');
			var nw = x.measureText(title).width, sx = center ? x0 - (nw + ex) / 2 : x0;
			x.fillStyle = T.ink; x.fillText(title, sx, base);
			var nx = sx + nw, q = size * .9;
			if (fm) {
				var fc = FMCOL[fm[1]], fg = x.createLinearGradient(nx + 10, base - q, nx + 10 + q, base);
				fg.addColorStop(0, fc[0]); fg.addColorStop(1, fc[1]);
				rr(x, null, nx + 10, base - q * .92, q, q, q * .26); x.fillStyle = fg; x.fill();
				x.fillStyle = '#fff'; x.font = '900 ' + Math.round(q * .58) + 'px ' + FONT; x.textAlign = 'center'; x.fillText(fm[2], nx + 10 + q / 2, base - q * .2); x.textAlign = 'left';
				nx += q + 10;
			}
			if (hasIt) { var iz = size * 1.05; x.drawImage(it, nx + 8, base - size * .5 - iz / 2, iz, iz); }
		}
		function typesRow(x0, y, center) {
			x.font = '800 22px ' + FONT;
			var ws = m[2].map(function (tt) { return x.measureText(D.types[tt][0]).width + 28; }), tot = ws.reduce(function (a, b) { return a + b + 8; }, -8), tx = center ? x0 - tot / 2 : x0;
			m[2].forEach(function (tt, n) { rr(x, null, tx, y, ws[n], 34, 17); x.fillStyle = D.types[tt][1]; x.fill(); x.fillStyle = '#fff'; x.fillText(D.types[tt][0], tx + 14, y + 25); tx += ws[n] + 8; });
		}
		function movesGrid(x0, y, width) {
			var cw = (width - 10) / 2;
			mv.forEach(function (v, n) {
				var mx = x0 + (n % 2) * (cw + 10), my = y + (n / 2 | 0) * 44;
				rr(x, null, mx, my, cw, 38, 10); x.fillStyle = D.types[v[1]][1]; x.globalAlpha = T.dark ? .9 : .85; x.fill(); x.globalAlpha = 1;
				x.fillStyle = '#fff'; fit(x, v[0], cw - 22, 22, '800'); x.fillText(v[0], mx + 12, my + 27);
			});
		}
		var mh = mv.length ? 14 + Math.ceil(mv.length / 2) * 44 - 6 : 0;
		if (w > 1000 && h > 500) {   /* 1 匹だけ：大きな絵と、大きな名前・技 */
			var hb = h - 60, hcx = l + 40 + hb / 2, hcy = t + h / 2;
			x.save(); x.strokeStyle = t0; x.globalAlpha = .35;
			for (var ri = 0; ri < 3; ri++) { x.lineWidth = 6 - ri * 2; x.beginPath(); x.arc(hcx, hcy, hb / 2 - 4 + ri * 26, 0, 7); x.stroke(); }
			x.restore();
			sprite(hcx, hcy, hb);
			if (p.s) { x.save(); x.fillStyle = T.acc; x.shadowColor = T.acc; x.shadowBlur = 20; star(x, hcx + hb * .36, t + 70, 30); x.fill(); x.restore(); }
			var hx = l + hb + 110, hw = l + w - 50 - hx, hm = mv.length ? Math.ceil(mv.length / 2) * 74 - 14 : 0;
			var hy = t + (h - (34 + 20 + 92 + 24 + 50 + (hm ? 40 + hm : 0))) / 2;
			x.fillStyle = T.line; x.font = '900 30px ' + FONT; x.fillText('MY PARTNER', hx, hy + 28);
			titleRow(hx, hy + 54 + 80, hw, 92, false);
			x.save(); x.translate(hx, hy + 170); x.scale(1.45, 1.45); typesRow(0, 0, false); x.restore();
			if (mv.length) {
				var mcw = (Math.min(hw, 900) - 16) / 2;
				mv.forEach(function (v, n) {
					var mx = hx + (n % 2) * (mcw + 16), my = hy + 264 + (n / 2 | 0) * 74;
					rr(x, null, mx, my, mcw, 60, 14); x.fillStyle = D.types[v[1]][1]; x.globalAlpha = T.dark ? .92 : .87; x.fill(); x.globalAlpha = 1;
					x.fillStyle = '#fff'; fit(x, v[0], mcw - 36, 32, '900'); x.fillText(v[0], mx + 20, my + 41);
				});
			}
		} else if (horiz) {
			var box = Math.min(h - 16, 240), cx = l + 14 + box / 2;
			sprite(cx, t + h / 2, box);
			if (p.s) { x.save(); x.fillStyle = T.acc; x.shadowColor = T.acc; x.shadowBlur = 14; star(x, l + box, t + 30, 18); x.fill(); x.restore(); }
			var tx = l + box + 34, tw = l + w - 26 - tx, ns = Math.min(46, Math.max(30, h * .19));
			var y0 = t + (h - (ns + 14 + 34 + mh)) / 2;
			titleRow(tx, y0 + ns * .86, tw, ns, false);
			typesRow(tx, y0 + ns + 12, false);
			if (mv.length) movesGrid(tx, y0 + ns + 12 + 34 + 14, Math.min(tw, 560));
		} else if (w / h >= 1.2) {   /* 中くらい：絵と名前を上に並べて、技は下に横いっぱい */
			var mh3 = mv.length ? Math.ceil(mv.length / 2) * 44 - 6 : 0, pad = 20;
			var bx3 = Math.min(h - pad * 2 - (mh3 ? mh3 + 12 : 0), w * .45, 260), cy3 = t + pad + bx3 / 2;
			sprite(l + pad + bx3 / 2, cy3, bx3);
			if (p.s) { x.save(); x.fillStyle = T.acc; x.shadowColor = T.acc; x.shadowBlur = 14; star(x, l + pad + bx3 - 8, t + pad + 18, 18); x.fill(); x.restore(); }
			var tx3 = l + pad + bx3 + 16, ns3 = Math.min(40, Math.max(28, w * .07));
			titleRow(tx3, cy3 - 8, l + w - pad - tx3, ns3, false);
			typesRow(tx3, cy3 + 6, false);
			if (mv.length) movesGrid(l + pad, t + h - pad - mh3, w - pad * 2);
		} else {
			var ns2 = Math.min(50, Math.max(30, w * .075)), info = ns2 + 14 + 34 + mh, bx = Math.min(w - 40, h - info - 50, 360);
			var top = t + (h - (bx + 16 + info)) / 2, cx2 = l + w / 2;
			sprite(cx2, top + bx / 2, bx);
			if (p.s) { x.save(); x.fillStyle = T.acc; x.shadowColor = T.acc; x.shadowBlur = 14; star(x, cx2 + bx / 2 - 10, top + 24, 20); x.fill(); x.restore(); }
			var yy = top + bx + 16;
			titleRow(cx2, yy + ns2 * .86, w - 40, ns2, true);
			typesRow(cx2, yy + ns2 + 12, true);
			if (mv.length) { var mw = Math.min(w - 40, 560); movesGrid(cx2 - mw / 2, yy + ns2 + 12 + 34 + 14, mw); }
		}
		if (p.s) { x.font = '900 22px ' + FONT; shinyTag(l + w - (x.measureText('★ SHINY').width + 28) - 18, t + 14); }
	}
	function paintBragOpts() {
		$$('[data-brag-bg]', bdlg).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.bragBg === BR.bg ? 'true' : 'false'); });
		$$('[data-brag-fx]', bdlg).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.bragFx === BR.fx ? 'true' : 'false'); });
		$$('[data-brag-opt]', bdlg).forEach(function (b) { b.setAttribute('aria-pressed', BR[b.dataset.bragOpt] ? 'true' : 'false'); });
	}
	/* ニックネームの上限：登録できるポケモンの名前（（）を除く）でいちばん長いものに合わせる */
	var NICK_MAX = 9;
	function nickMax() {
		if (D && !nickMax.done) { nickMax.done = 1; NICK_MAX = D.mons.reduce(function (a, m) { return Math.max(a, fname(m[1]).n.length); }, 6); }
		return NICK_MAX;
	}
	function paintNicks() {
		var box = bdlg.querySelector('.br-nicks'), nmax = nickMax();
		box.innerHTML = party().filter(function (p) { return D && D.by[p.k]; }).map(function (p, i) {
			var nm0 = fname(D.by[p.k][1]).n;
			return '<label class="br-nick">' + monImg(p.k, p.s) + '<input type="text" maxlength="' + nmax + '" data-nick=""' + i + '" placeholder="' + esc(nm0) + '" value="' + esc(p.n || '') + '" aria-label="' + esc(nm0) + ' のニックネーム" autocomplete="off"></label>';
		}).join('');
		paintShiny(box);
	}
	var nickT = 0;
	function openBrag() {
		if (!bdlg) return;
		if (!party().length) { nudgeParty(); return; }
		closeMe();
		paintBragOpts();
		bdlg.querySelector('[data-brag-share]').hidden = !(navigator.canShare && window.File && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
		if (!bdlg.open) { if (bdlg.showModal) bdlg.showModal(); else bdlg.setAttribute('open', ''); }
		needMons(paintNicks);
		drawBrag();
		if (!load('tour-brag')) setTimeout(function () { if (bdlg.open) startTour(BRAGTOUR, 'tour-brag', bdlg); }, 420);
	}
	var BRAGTOUR = [
		{ s: ['#brag .br-view'], t: 'マイ・ベストチーム', d: '手持ちがこの画像になります\n匹数に合わせて並び方が変わります' },
		{ s: ['#brag .br-bgs'], t: '背景', d: 'かっこいい・かわいい・ふしぎなど\n8 種類から選べます' },
		{ s: ['#brag .br-opt .br-fxs'], t: 'エフェクト', d: 'キラキラやさくら、ながれぼしなど\n画像の上にかかる飾りです' },
		{ s: ['#brag .br-shows'], t: '表示', d: '技・持ち物・名前・すがたのアイコンを\n出すかどうか選べます\n名前をオフにすると「トレーナー」になります' },
		{ s: ['#brag .br-nicks'], t: 'ニックネーム', d: '画像に出る名前を変えられます' },
		{ s: ['#brag [data-brag-save]'], t: '画像を保存', d: 'できた画像を保存します\nスマホではシェアからそのまま投稿もできます', last: 'わかった' }
	];
	function bragBlob(cb) { bcv.toBlob(function (b) { cb(b); }, 'image/png'); }
	/* 手持ちがいないときは、登録をうながす */
	function nudgeParty() {
		var n = mdlg.querySelector('.me-nudge'), add = mdlg.querySelector('.me-add');
		n.hidden = false; add.classList.remove('nudge'); void add.offsetWidth; add.classList.add('nudge');
		mq.focus();
		clearTimeout(nudgeParty.t); nudgeParty.t = setTimeout(function () { add.classList.remove('nudge'); }, 1600);
	}
	if (bdlg) {
		bdlg.addEventListener('input', function (e) {
			var k = e.target.dataset && e.target.dataset.nick;
			if (k === undefined) return;
			/* 図鑑にない手持ちを詰めた番号なので、同じ並びで元の手持ちに書きもどす */
			var all = party(), j = -1; all.forEach(function (p) { if (D.by[p.k]) { j++; if (j === +k) p.n = e.target.value.trim(); } });
			setParty(all);
			clearTimeout(nickT); nickT = setTimeout(drawBrag, 200);
		});
		bdlg.addEventListener('close', function () { if (tour && tour.box === bdlg) tourEnd(false); openMe(); });
		bdlg.addEventListener('click', function (e) {
			if (e.target === bdlg || e.target.closest('[data-close-brag]')) { if (bdlg.close) bdlg.close(); else { bdlg.removeAttribute('open'); openMe(); } return; }
			var b = e.target.closest('[data-brag-bg]');
			if (b) { BR.bg = b.dataset.bragBg; save('brag-bg', BR.bg); paintBragOpts(); drawBrag(); return; }
			var f = e.target.closest('[data-brag-fx]');
			if (f) { BR.fx = f.dataset.bragFx; save('brag-fx', BR.fx); paintBragOpts(); drawBrag(); return; }
			var o = e.target.closest('[data-brag-opt]');
			if (o) { var k = o.dataset.bragOpt; BR[k] = !BR[k]; save('brag-' + k, BR[k] ? '1' : '0'); paintBragOpts(); drawBrag(); return; }
			if (e.target.closest('[data-brag-save]')) {
				bragBlob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'bb2-my-team.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); });
				return;
			}
			if (e.target.closest('[data-brag-share]')) {
				bragBlob(function (bl) { navigator.share({ files: [new File([bl], 'bb2-my-team.png', { type: 'image/png' })], text: 'Boundless Black 2 のマイ・ベストチーム #BB2' }).catch(function () {}); });
			}
		});
	}
	/* アイコン・名前だけを変える画面（閉じたらトレーナーカードに戻る） */
	var pdlg = document.getElementById('prof');
	function openProf() { closeMe(); if (pdlg && !pdlg.open) { paintMe(); if (pdlg.showModal) pdlg.showModal(); else pdlg.setAttribute('open', ''); } }
	if (pdlg) {
		pdlg.addEventListener('close', function () { openMe(); });
		pdlg.addEventListener('click', function (e) {
			if (e.target === pdlg || e.target.closest('[data-close-prof]')) { if (pdlg.close) pdlg.close(); else { pdlg.removeAttribute('open'); openMe(); } }
		});
	}
	document.addEventListener('click', function (e) {
		if (!e.target.closest) return;
		if (e.target.closest('[data-open-prof]')) { e.preventDefault(); openProf(); return; }
		if (e.target.closest('[data-open-brag]')) { e.preventDefault(); openBrag(); return; }
		if (e.target.closest('[data-open-me]')) { e.preventDefault(); openMe(); }
		else if (e.target.closest('[data-close-me]')) closeMe();
	});
	/* トレーナー・ボスのカードに「相性」（トレーナーは開いたときに出す） */
	function vsRow(opps, ms) {
		var good = [], bad = [];
		ms.forEach(function (m) {
			var g = 0, d = 0;
			opps.forEach(function (o) { var v = vs(m, o); if (v.off >= 2) g++; if (v.def >= 2) d++; });
			if (g > d) good.push([g - d, m]); else if (d > g) bad.push([d - g, m]);
		});
		good.sort(function (x, y) { return y[0] - x[0]; });
		bad.sort(function (x, y) { return y[0] - x[0]; });
		var pic = function (x) { return '<span class="vm"><img src="img/p/' + x[1].k + '.png" alt="" loading="lazy">' + esc(x[1].n) + '</span>'; };
		return '<span class="vs-lab">相性</span><span class="vs-g"><em>有利</em>' + (good.length ? good.slice(0, 3).map(pic).join('') : '<span class="vs-none">なし</span>') + '</span>'
			+ (bad.length ? '<span class="vs-b"><em>不利</em>' + bad.slice(0, 3).map(pic).join('') + '</span>' : '');
	}
	function oppsOf(a) {
		var o = [];
		$$('.poke', a).forEach(function (p) {
			if (p.closest('[data-v][hidden]')) return;   /* 最初のポケモン・難易度で隠れている手持ちだけ外す（クリア後のタブなどは数える） */
			var ts = $$('.types .type', p).map(function (x) { return D.tn[x.textContent.trim()]; }).filter(function (x) { return x !== undefined; });
			var mv = $$('.pmoves .dot', p).map(function (x) { return D.tn[x.getAttribute('title')]; }).filter(function (x) { return x !== undefined; });
			if (ts.length) o.push({ t: ts, mv: mv });
		});
		return o;
	}
	var vsMs = null;
	function vsOne(a) {
		if (!vsMs) return;
		var o = oppsOf(a), row = a.querySelector(':scope > .vsme');
		if (!o.length) { if (row) row.remove(); return; }
		if (!row) { row = document.createElement('div'); row.className = 'vsme'; a.appendChild(row); }
		row.innerHTML = vsRow(o, vsMs);
	}
	function vsAll() {
		if (!party().length) { vsMs = null; $$('.vsme').forEach(function (x) { x.remove(); }); return; }
		needData(function () {
			vsMs = members();
			$$('.vsme').forEach(function (x) { x.remove(); });
			/* トレーナーのページは開いているものだけ（閉じているものは開いたときに作る） */
			$$('article.trainer').forEach(function (a) { if (!a.classList.contains('fold')) vsOne(a); });
			$$('.bosscard').forEach(function (c) {
				var b = null;
				D.boss.forEach(function (x) { if (x.i === +c.dataset.stage) b = x; });
				if (!b) return;
				var row = document.createElement('div'); row.className = 'vsme';
				c.querySelector('.bc-head').insertAdjacentElement('afterend', row);
				row.innerHTML = vsRow(b.party.map(function (o) { return { t: o[2], mv: o[3] }; }), vsMs);
			});
		});
	}
	/* トレーナーを開いたら、その人の相性を出す */
	new MutationObserver(function (list) {
		if (!vsMs) return;
		list.forEach(function (r) { var a = r.target; if (a.matches && a.matches('article.trainer') && !a.classList.contains('fold') && !a.querySelector(':scope > .vsme')) vsOne(a); });
	}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
	document.addEventListener('click', function (e) {
		if (e.target.closest && e.target.closest('[data-starter-pick], [data-mode-pick], .vchip')) setTimeout(vsAll, 0);
	});
	vsAll();

	/* 設定の小窓：はじめて来たときに出す　あとはヘッダーの「設定」から */
	var sdlg = document.getElementById('settings');
	function openSettings() { closeMe(); if (sdlg && !sdlg.open) { if (sdlg.showModal) sdlg.showModal(); else sdlg.setAttribute('open', ''); } }
	function closeSettings() { if (sdlg && sdlg.open) { if (sdlg.close) sdlg.close(); else sdlg.removeAttribute('open'); } }
	if (sdlg) {
		sdlg.addEventListener('close', function () { save('setup', '1'); setTimeout(function () { pageTour(); }, 250); });
		sdlg.addEventListener('click', function (e) { if (e.target === sdlg) closeSettings(); });   /* 外側を押したら閉じる */
		document.addEventListener('click', function (e) {
			if (e.target.closest('[data-open-settings]')) { e.preventDefault(); openSettings(); }
			else if (e.target.closest('[data-close-settings]')) closeSettings();
		});
		if (location.hash === '#settings') openSettings();
		else if (PKEY === 'faq' || PKEY === 'urls') { /* Discord などから直接来た人には、最初の案内や設定を出さない。あとで別のページへ進んでも出ないよう、見たことにしておく */ save('tour', '1'); save('setup', '1'); }
		else if (!load('tour')) startTour();
		else if (!load('setup')) openSettings();
		else setTimeout(function () { pageTour(); }, 400);
	}
	/* ネタバレよけ：設定でオン・オフ　隠れているところは押すと見られる */
	function nospoil(on) {
		save('nospoil', on ? '1' : '0');
		if (on) document.documentElement.dataset.nospoil = ''; else delete document.documentElement.dataset.nospoil;
		$$('[data-nospoil-pick]').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.nospoilPick === '1') === on ? 'true' : 'false'); });
	}
	nospoil(load('nospoil') === '1');
	document.addEventListener('click', function (e) {
		var b = e.target.closest('[data-nospoil-pick]');
		if (b) {
			nospoil(b.dataset.nospoilPick === '1');
			/* オンにしたら進み具合も選んでもらう */
			var row = b.dataset.nospoilPick === '1' && document.querySelector('#settings [data-stage-row]');
			if (row) {
				row.classList.toggle('ask', false); void row.offsetWidth; row.classList.add('ask');
				row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
				var sel = row.querySelector('select'); if (sel) sel.focus();
			}
			return;
		}
		var s = e.target.closest('[data-st]');
		if (s && !s.classList.contains('unspoil') && getComputedStyle(s, '::after').content.indexOf('ネタバレ') >= 0) {
			e.preventDefault(); s.classList.add('unspoil');
		}
	}, true);

	/* 今日のバトル施設：曜日と季節（1 月から 1 か月ごとに はる・なつ・あき・ふゆ） */
	var vmain = document.getElementById('venues');
	if (vmain) {
		var now = new Date(), wd = now.getDay(), WD = '日月火水木金土', SEASON = ['はる', 'なつ', 'あき', 'ふゆ'][now.getMonth() % 4];
		var items = [];
		$$('section.venue', vmain).forEach(function (sec) {
			var name = (sec.querySelector('h2') || {}).textContent || '';
			var day = $$('.week .day', sec)[wd];
			if (day) {
				day.classList.add('today');
				items.push('<a href="#' + sec.id + '"><b>' + esc(name) + '</b><span>' + esc(day.querySelector('span').textContent) + '</span></a>');
			}
			$$('h3.sport', sec).forEach(function (h) {
				var sm = h.querySelector('small'), t = h.firstChild ? h.firstChild.textContent.trim() : '';
				var days = sm ? sm.textContent.split('（')[0] : '';
				var hit = (days && days.indexOf(WD[wd]) >= 0) || t === SEASON;
				if (hit) h.insertAdjacentHTML('beforeend', '<em class="today-tag">今日</em>');
				if (t === SEASON) items.push('<a href="#' + sec.id + '"><b>' + esc(name) + '</b><span>いまの季節：' + esc(t) + '</span></a>');
			});
		});
		if (items.length) {
			var tb = document.createElement('div');
			tb.className = 'todaybox';
			tb.innerHTML = '<p class="tdb-h"><span>TODAY</span>今日は<b>' + WD[wd] + '曜日</b></p><div class="tdb-list">' + items.join('') + '</div>';
			var vt = vmain.querySelector('.vtiles');
			vmain.insertBefore(tb, vt || vmain.firstChild);
		}
	}

	/* 野生のページの捕獲チェック（図鑑と同じ記録） */
	var wmain = document.getElementById('wild');
	if (wmain && wmain.querySelector('.wball')) {
		var CK = 'bb2g:caught', got = {};
		try { (JSON.parse(localStorage.getItem(CK) || '[]') || []).forEach(function (k) { got[k] = 1; }); } catch (er) {}
		var paint = function () {
			var any = Object.keys(got).length > 0;
			$$('li[data-k]', wmain).forEach(function (li) {
				var on = !!got[li.dataset.k];
				li.classList.toggle('is-caught', on);
				var b = li.querySelector('.wball');
				b.setAttribute('aria-pressed', on ? 'true' : 'false');
				b.title = on ? '捕獲済み（押すと解除）' : '捕獲済みにする';
			});
			$$('section.wr', wmain).forEach(function (sec) {
				var left = {};
				$$('li[data-k]', sec).forEach(function (li) { if (!got[li.dataset.k]) left[li.dataset.k] = 1; });
				var n = Object.keys(left).length, h = sec.querySelector('header'), tag = h && h.querySelector('.wleft');
				if (!h) return;
				if (!tag) { tag = document.createElement('span'); tag.className = 'wleft'; h.insertBefore(tag, h.querySelector('.wcount')); }
				tag.hidden = !any;
				tag.textContent = n ? '未捕獲 ' + n : 'コンプリート';
				tag.classList.toggle('done', !n);
			});
		};
		wmain.addEventListener('click', function (e) {
			var b = e.target.closest('.wball');
			if (!b) return;
			e.preventDefault();
			var k = b.closest('li').dataset.k;
			if (got[k]) delete got[k]; else got[k] = 1;
			try { localStorage.setItem(CK, JSON.stringify(Object.keys(got))); } catch (er) {}
			paint();
			checkDexDone();
		});
		paint();
	}

	/* 野生・トレーナー・バトル施設のポケモン：絵か名前を押すと図鑑のそのポケモンを開く */
	var DEXHIT = '.wmons li .wi img, .wmons li .wn b, .poke .pic img, .poke .pname, .secret .lg-top h2, .cmons li > img, .cmons .cm-n';
	function dexKey(el) {
		var box = el.closest('.wmons li, .poke, .secret, .cmons li'), img = box && box.querySelector('img[src*="img/p/"]');
		var m = img && img.getAttribute('src').match(/img\/p\/([^\/]+?)\.png$/);
		return m ? m[1] : '';
	}
	$$(DEXHIT).forEach(function (x) { x.classList.add('todex'); x.title = '図鑑で見る'; });
	$$('.secret .lg-pic').forEach(function (x) { x.title = '図鑑で見る'; });
	document.addEventListener('click', function (e) {
		var t = e.target.closest && e.target.closest(DEXHIT);
		if (!t || e.target.closest('.wball, button, a')) return;
		var k = dexKey(t);
		if (!k) return;
		e.preventDefault(); e.stopPropagation();
		var url = 'dex.html#dex/' + k;
		if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(url, '_blank'); else location.href = url;
	}, true);

	/* 作者の小窓：ヘッダーの「作者」とページの下から */
	var adlg = document.getElementById('about');
	if (adlg) {
		var aclose = function () { if (adlg.open) { if (adlg.close) adlg.close(); else adlg.removeAttribute('open'); } };
		adlg.addEventListener('click', function (e) { if (e.target === adlg) aclose(); });
		document.addEventListener('click', function (e) {
			if (e.target.closest('[data-open-about]')) { e.preventDefault(); if (!adlg.open) { if (adlg.showModal) adlg.showModal(); else adlg.setAttribute('open', ''); } }
			else if (e.target.closest('[data-close-about]')) aclose();
		});
	}

	/* 使い方の小窓：ヘッダーの「使い方」から */
	var hdlg = document.getElementById('howto');
	if (hdlg) {
		var hclose = function () { if (hdlg.open) { if (hdlg.close) hdlg.close(); else hdlg.removeAttribute('open'); } };
		hdlg.addEventListener('click', function (e) { if (e.target === hdlg) hclose(); });
		document.addEventListener('click', function (e) {
			if (e.target.closest('[data-open-howto]')) { e.preventDefault(); if (!hdlg.open) { if (hdlg.showModal) hdlg.showModal(); else hdlg.setAttribute('open', ''); } }
			else if (e.target.closest('[data-close-howto]')) hclose();
		});
	}
	var rin = document.querySelector('[data-rival-input]');
	if (rin) {
		rin.value = load('rival') || '';
		rin.addEventListener('input', function () { rival(rin.value); });
		var rre = document.querySelector('[data-rival-reset]');
		if (rre) rre.addEventListener('click', function () { rin.value = ''; rival(''); });
	}
	if ($$('[data-season-pick]').length) season(load('season') || '0');

	/* ---------- トレーナー：ふだんは手持ちのアイコンだけ、押すとくわしく ---------- */
	var tpage = document.body.classList.contains('pg-trainers');
	function minis() {
		$$('article.trainer.tf').forEach(function (a) {
			var box = a.querySelector('.tmini');
			var h = '';
			$$('.party-grid .poke', a).forEach(function (p) {
				if (p.closest('[hidden]')) return;
				var img = p.querySelector('.top .pic img'), lv = p.querySelector('.plv');
				h += '<span class="tm"><img src="' + (img ? img.getAttribute('src') : '') + '" alt="" loading="lazy"><i>' + (lv ? 'Lv' + lv.textContent.replace('Lv', '').trim() : '') + '</i></span>';
			});
			box.innerHTML = h;
		});
	}
	if (tpage) {
		var BOSS = /ジムリーダー|してんのう|四天王|チャンピオン|ライバル|leader|elite four|champion|rival/i;
		$$('article.trainer').forEach(function (a) {
			a.classList.add('tf');
			var boss = BOSS.test(a.dataset.q || '');
			if (boss) a.classList.add('tboss'); else a.classList.add('fold');
			var who = a.querySelector('.who');
			var m = document.createElement('button');
			m.type = 'button'; m.className = 'tmini'; m.setAttribute('aria-label', '手持ちをくわしく見る');
			who.parentNode.insertBefore(m, who.nextSibling);
			var t = document.createElement('button');
			t.type = 'button'; t.className = 'tfold'; t.setAttribute('aria-label', 'ひらく／とじる');
			a.appendChild(t);
		});
		minis();
		document.addEventListener('click', function (e) {
			var b = e.target.closest && e.target.closest('.tmini, .tfold, .tf .who');
			if (b && !e.target.closest('.vchip')) b.closest('article.trainer').classList.toggle('fold');
			if (e.target.closest && e.target.closest('[data-starter-pick], [data-mode-pick], .vchip')) setTimeout(minis, 0);
		});
		var ctl = document.querySelector('.controls');
		if (ctl) {
			var all = document.createElement('button');
			all.type = 'button'; all.className = 'tall'; all.textContent = 'すべて開く';
			all.addEventListener('click', function () {
				var open = all.textContent === 'すべて開く';
				$$('article.trainer.tf').forEach(function (a) { a.classList.toggle('fold', !open); });
				all.textContent = open ? 'すべて閉じる' : 'すべて開く';
			});
			ctl.appendChild(all);
		}
	}
	refilter();
	/* リンクの ?q= で来て 1 件も無いとき：別のランクにいるなら、そのランクに切り替える（スタジアム・コート） */
	if (q && q.value && /[?&]q=/.test(location.search) && hits && /^0 /.test(hits.textContent)) {
		var qw = norm(q.value.trim());
		var hid = $$('main.list [data-tier-only]').filter(function (x) { return x.hidden && textOf(x).indexOf(qw) >= 0; })[0];
		var tb = hid && $$('[data-tier-pick]', hid.closest('.venue')).filter(function (x) { return x.dataset.tierPick === hid.dataset.tierOnly; })[0];
		if (tb) tier(tb);
	}
	/* リンクの ?q= で来て、今の時期では 1 件も無いときは「すべて」にする（クリア後だけのトレーナーなど） */
	if (q && q.value && /[?&]q=/.test(location.search) && hits && /^0 /.test(hits.textContent)
		&& document.querySelector('[data-phase-pick="all"]') && (load('phase') || 'pre') !== 'all') {
		phase('all', true);
		if (location.hash) { var tg = document.getElementById(location.hash.slice(1)); if (tg) setTimeout(function () { tg.scrollIntoView(); }, 0); }
	}
	/* ---------- よくある質問：目次やメニューから来たら、その質問を開く ---------- */
	function openFaq() {
		var t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
		var d = t && t.matches && t.matches('.fq') && t.querySelector('details');
		if (d) { d.open = true; t.scrollIntoView(); }
	}
	if (document.getElementById('faq')) {
		openFaq();
		addEventListener('hashchange', openFaq);
		$$('.railnav a, .side a[href*="faq.html#"]').forEach(function (a) { a.addEventListener('click', function () { setTimeout(openFaq, 0); }); });
	}
	syncRail();
})();
