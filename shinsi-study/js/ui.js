/* 단비의 역사 훈련장 — 화면 (해시 라우팅 · 모바일 우선 · 한지 테마)
 * #home · #unit/<id> · #round/<unitId>[/<시작번호>] · #round/review · #round/today · #result
 * #dex[/<id>] · #vault · #puzzle[/<id>] · #settings
 * 한 판 = 10문제 · 한 번에 고르기 · 맞히면 正 도장. 8문제 이상이면 수장고에 유물 한 점. */
(function (SS) {
  'use strict';
  var h = SS.h;
  var root, toastBox;
  var GAME_URL = '../shinsi-R41/';
  var FROM_VAULT = /[?&]from=vault(&|$)/.test(location.search);   // 본편 타이틀 「수장고」로 들어옴 → 뒤로 = 본편
  var DANBI_IMG = '../shinsi-R41/assets/ui/portrait_danbi_idle.webp';
  var ROUND = 10;
  var NUMS = '①②③④';
  var BAND = ['#8A6A2F', '#8A6A2F', '#5E7A55', '#5E7A55', '#4D6A86', '#4D6A86', '#6B4E7A', '#6B4E7A', '#7C4A5A', '#7C4A5A', '#7C4A5A'];

  function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }
  /* 본편 오버레이(iframe) 안에서 열렸나 — 그러면 나가기 = 부모에게 닫아 달라고 알린다(페이지 이동 없음) */
  var EMBED = false;
  try { EMBED = !!(window.parent && window.parent !== window); } catch (e) { EMBED = true; }
  if (EMBED) { document.documentElement.classList.add('in-embed'); document.body.classList.add('in-embed'); }
  function sweepCover() { document.querySelectorAll('.leave-cover').forEach(function (c) { c.remove(); }); }
  window.addEventListener('pageshow', sweepCover);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sweepCover(); });
  /* 전장으로: 오버레이면 닫기 신호 · 단독 주소면 먹색으로 덮고 넘어간다(흰 화면 깜빡임 대신 장면 전환) */
  function leave(url) {
    if (EMBED) {
      if (SS.audio && SS.audio.halt) SS.audio.halt();
      try { window.parent.postMessage({ type: 'SHINSI_STUDY_CLOSE' }, '*'); return; } catch (e) {}
    }
    var c = h('div.leave-cover');
    document.body.appendChild(c);
    requestAnimationFrame(function () { c.classList.add('on'); });
    setTimeout(function () { location.href = url; }, 230);
  }
  /* 스크롤은 늘 즉시(behavior smooth 금지): 아이폰 iframe 안에서 부드러운 스크롤을 걸면 그 구간을 그리지 않아
     문제를 푼 뒤 한지색 빈 화면이 남았다(s20 · s21 실기기). */
  function getY() { return window.scrollY || document.documentElement.scrollTop || 0; }
  function setY(y) { window.scrollTo(0, y); }
  function screen(cls, keep) {
    var y = getY();
    if (!keep) setY(0);   // 지우기 전에 먼저 맨 위로(문서가 줄어든 뒤 남는 빈 자리 방지)
    SS.clear(root);
    var s = h('main.screen.' + cls + (keep ? '' : '.enter'));
    root.appendChild(s);
    setY(keep ? y : 0);
    return s;
  }
  function toast(msg, kind) {
    var t = h('div.toast' + (kind ? '.' + kind : ''), msg);
    toastBox.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 2200);
    setTimeout(function () { t.remove(); }, 2700);
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function topbar(title, back, aside) {
    return h('header.topbar',
      back ? h('button.back', { onclick: function () { if (back === '@game') leave(GAME_URL); else go(back); }, 'aria-label': back === '@game' ? '전장으로' : '뒤로' }, '‹') : h('span'),
      h('h1', title), aside != null ? h('span.aside', aside) : h('span'), h('span'));   // 스피커 버튼 뺌(s23) — 소리 켜고 끄기는 설정에서
  }
  function music(sc) { if (SS.audio) SS.audio.scene(sc); }
  function unitNo(u) { return two(u.meta.unit_number); }
  /* ── 손맛(s25) ── 움직임 줄이기를 켠 기기는 연출 없이 결과만 */
  function calm() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function snd(k, o) { if (SS.audio) SS.audio.sfx(k, o); }
  /* 유물 테두리 등급 = 그 단원 숙련(단번에 맞힌 점수 / 만점) · 같은 유물이 단원을 익힐수록 나무 → 청동 → 은 → 금 */
  var TIERS = [{ k: 'wood', nm: '나무', at: 0 }, { k: 'bronze', nm: '청동', at: 30 }, { k: 'silver', nm: '은', at: 60 }, { k: 'gold', nm: '금', at: 90 }];
  function unitOfNo(n) { return SS.data.units.filter(function (u) { return u.meta.unit_number === n; })[0]; }
  function tierOf(unitNumber) {
    var u = unitOfNo(unitNumber), sm = u ? SS.engine.unitSummary(u.id) : null;
    var pct = sm && sm.maxPoints ? Math.round(sm.points * 100 / sm.maxPoints) : 0, i = TIERS.length - 1;
    while (i > 0 && pct < TIERS[i].at) i--;
    return { k: TIERS[i].k, nm: TIERS[i].nm, pct: pct, next: TIERS[i + 1] || null, u: u };
  }
  /* 한 판으로 받을 수 있는 유물이 남았나(= 판 위에 「유물까지」 막대를 띄울지) */
  function relicLeft(unitNumber) { return SS.vault.unitRelics(unitNumber).filter(function (x) { return x.src !== 'game' && !SS.vault.status(x).owned; }).length; }
  /* 유물 카드: 손가락 · 마우스 따라 살짝 기울고, 열릴 때 빛이 한 번 지나간다 */
  function tiltCard(el) {
    if (calm()) return el;
    function at(e) {
      var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      el.style.transform = 'rotateX(' + (-y * 16).toFixed(1) + 'deg) rotateY(' + (x * 18).toFixed(1) + 'deg)';
      el.style.setProperty('--gx', Math.round((x + 0.5) * 100) + '%');
    }
    el.addEventListener('pointermove', at);
    el.addEventListener('pointerdown', at);
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { el.style.transform = ''; }); });
    return el;
  }
  function band(u) { return BAND[(u.meta.unit_number - 1) % BAND.length]; }
  function wrongCount() { return SS.store.wrongQueue().filter(function (x) { return SS.data.qById[x.qid]; }).length; }

  /* ── 연속 학습일 ── */
  function dayStr(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function streak() {
    var d = (SS.store.progress().stats.days) || {};
    var today = dayStr(new Date()), y = new Date(); y.setDate(y.getDate() - 1);
    return d.last === today || d.last === dayStr(y) ? (d.streak || 0) : 0;
  }
  function bumpStreak() {
    var p = SS.store.progress(), d = p.stats.days || {};
    var today = dayStr(new Date()), y = new Date(); y.setDate(y.getDate() - 1);
    if (d.last === today) return;
    d.streak = d.last === dayStr(y) ? (d.streak || 0) + 1 : 1;
    d.last = today;
    p.stats.days = d;
    SS.store.saveProgress(p);
  }

  /* 오늘 풀 단원: 아직 다 못 푼 첫 단원 → 없으면 첫 시도 정답이 덜 찬 단원 */
  function todayUnit() {
    var us = SS.data.units;
    for (var i = 0; i < us.length; i++) { var s = SS.engine.unitSummary(us[i].id); if (s.solved < s.total) return us[i]; }
    for (i = 0; i < us.length; i++) { s = SS.engine.unitSummary(us[i].id); if (s.firstOk < s.total) return us[i]; }
    return us[0];
  }

  /* ── 홈 ── */
  function viewHome() {
    var s = screen('home');
    var tu = todayUnit(), st = streak();
    var vs = SS.vault.summary();
    var vocab = SS.store.vocab();
    var learned = Object.keys(vocab).filter(function (k) { return vocab[k].state === 'decoded'; }).length;
    var wq = wrongCount();

    var face = h('img.home-face', { src: DANBI_IMG, alt: '단비', width: 96, height: 96 });
    face.onerror = function () { face.remove(); };
    s.appendChild(h('header.home-head',
      h('div',
        h('p.label', '단비의 역사 훈련장'),
        h('h1.home-title', '오늘의 한 판'),
        h('dl.kv',
          h('dt', '분량'), h('dd', '문제 ' + ROUND + '개'),
          h('dt', '단원'), h('dd', unitNo(tu) + ' ' + tu.meta.title),
          h('dt', '기록'), h('dd', st ? '연속 ' + st + '일째' : '오늘 첫 판'))),
      h('div.face-wrap', face,   // 설정 = 단비 얼굴 오른쪽 아래 배지(떠 있는 단추 없이)
        h('button.gear', { type: 'button', 'data-testid': 'settings', 'aria-label': '설정', onclick: function () { go('settings'); } }, '⚙︎'))));
    s.appendChild(h('button.btn', { 'data-testid': 'start-today', onclick: function () { go('round/' + tu.id); } }, '시작하기'));

    s.appendChild(h('nav.tools',
      h('button.tool' + (wq ? '.hot' : ''), { 'data-testid': 'review', onclick: function () { wq ? go('round/review') : toast('다시 풀 문제가 없어요'); } }, h('b', String(wq)), '오답 다시'),
      h('button.tool', { onclick: function () { go('dex/' + tu.id); } }, h('b', String(learned)), '낱말 카드'),
      h('button.tool', { 'data-testid': 'to-vault', onclick: function () { go('vault'); } }, h('b', String(vs.have)), '수장고'),
      h('button.tool', { onclick: function () { go('puzzle'); } }, h('b', String(SS.puzzles.list().length)), '퍼즐')));

    s.appendChild(h('hr.rule'));
    s.appendChild(h('p.label', '단원'));
    var list = h('section.units');
    var vm = SS.vault.mine(), vg = SS.vault.gameOwned();
    SS.data.units.forEach(function (u) {
      var sm = SS.engine.unitSummary(u.id);
      var done = sm.solved === sm.total;
      var pct = Math.round(sm.solved * 100 / sm.total);
      var rel = SS.vault.unitRelics(u.meta.unit_number), gems = h('span.gems');
      rel.forEach(function (r) { gems.appendChild(h('i' + (SS.vault.status(r, vm, vg).owned ? '.on' : ''))); });
      list.appendChild(h('button.urow', { 'data-unit': u.id, onclick: function () { go('unit/' + u.id); } },
        h('span.band', { style: { background: band(u) } }),
        h('span.num', unitNo(u)),
        h('span.nmw', h('span.nm', u.meta.title),
          h('span.meter', h('span.bar', h('i', { style: { width: pct + '%', background: band(u) } })), rel.length ? gems : null)),
        done ? h('span.pc', h('span.seal', { style: { width: '22px', height: '22px', fontSize: '12px' } }, '畢'))
          : h('span.pc', pct + '%')));
    });
    s.appendChild(list);
    if (!SS.store.persistent) s.appendChild(h('p.warn', '이 브라우저에서는 기록이 저장되지 않아요(사생활 보호 모드).'));
    s.appendChild(h('p.disclaimer', SS.data.disclaimer));
  }

  /* ── 단원 ── */
  function relicCell(r, m, g, eq, after) {
    var stt = SS.vault.status(r, m, g);
    var glyph = /^\d/.test(r.name) ? r.name.split(' ')[0] : r.name.charAt(0);
    var on = !!(eq && stt.game && eq.indexOf(r.game) >= 0);
    var art = null;
    var src = stt.owned ? SS.vault.art(r) : null;   // 가진 유물은 그림(있으면) · 없으면 글자 한 자
    if (src) { art = h('img', { src: src, alt: '' }); }
    var gl = h('span.glyph', { style: /^\d/.test(r.name) ? { fontSize: '15px' } : null }, stt.owned ? glyph : '?');
    if (art) art.onerror = function () { art.replaceWith(gl); };
    var box = h('div.rbox' + (stt.owned ? '' : '.lock') + (on ? '.eq' : ''), stt.owned ? { 'data-tier': tierOf(r.unit).k } : null,
      art || gl,
      stt.owned ? h('span.src' + (stt.game ? '.game' : ''), on ? '장착' : stt.game ? '전장' : '훈련장') : null);
    return h((stt.owned && eq ? 'button.vcell.tap' : 'div.vcell') + (stt.owned ? '' : '.lock'),
      { 'data-relic': r.id, onclick: stt.owned && eq ? function () { relicSheet(r, stt, after); } : null }, box,
      h('span.tag', r.name),
      stt.owned ? null : h('span.how', r.src === 'game' ? '전장에서' : SS.vault.NEED + '문제 이상'));
  }

  function viewUnit(id) {
    var u = SS.data.unitById[id];
    if (!u) return go('home');
    var s = screen('unit');
    var sm = SS.engine.unitSummary(id);
    s.appendChild(topbar('단원 ' + unitNo(u), 'home', sm.solved + ' / ' + sm.total));
    s.appendChild(h('h1.unit-title', u.meta.title));
    s.appendChild(h('dl.kv',
      h('dt', '푼 문제'), h('dd', sm.solved + ' / ' + sm.total),
      h('dt', '단번에'), h('dd', sm.firstOk + '문제'),
      h('dt', '점수'), h('dd', sm.points + ' / ' + sm.maxPoints)));
    s.appendChild(h('button.btn', { 'data-testid': 'start-round', onclick: function () { go('round/' + id); } }, ROUND + '문제 풀기'));

    var grid = h('div.qgrid');
    u.questions.forEach(function (q, i) {
      var st = SS.engine.questionStatus(id, q.qid);
      grid.appendChild(h('button.qcell' + (st === 'new' ? '' : '.' + st), {
        'data-qid': q.qid, 'aria-label': q.number + '번',
        onclick: function () { go('round/' + id + '/' + i); }
      }, String(q.number)));
    });
    s.appendChild(grid);
    s.appendChild(h('p.legend',
      h('span', h('i', { style: { borderColor: 'var(--seal)', background: 'var(--seal-bg)' } }), '단번에 맞힘'),
      h('span', h('i', { style: { borderColor: 'var(--ok)', background: 'var(--ok-bg)' } }), '다시 풀어 맞힘'),
      h('span', h('i', { style: { borderColor: 'var(--seal)', borderStyle: 'dashed' } }), '오답')));

    var rel = SS.vault.unitRelics(u.meta.unit_number);
    if (rel.length) {
      var m = SS.vault.mine(), g = SS.vault.gameOwned();
      var have = rel.filter(function (r) { return SS.vault.status(r, m, g).owned; }).length;
      var vg = h('div.vgrid');
      var ueq = SS.vault.equipped();
      rel.forEach(function (r) { vg.appendChild(relicCell(r, m, g, ueq, function () { viewUnit(id); })); });
      s.appendChild(h('section.vroom',
        h('div.vroom-head', { style: { gridTemplateColumns: 'minmax(0, 1fr) auto' } }, h('span.nm', '이 단원의 유물'), h('span.cnt', have + ' / ' + rel.length)), vg));
    }
    s.appendChild(h('div.foot-links', h('button', { onclick: function () { go('dex/' + id); } }, '이 단원 낱말 카드 ›'), h('span')));
  }

  /* ── 한 판 ── */
  var R = null;   // { key, title, back, unitId, items:[{unitId,q}], i, res:[bool], combo, best, st, panel, relic }

  function pickUnit(u, start) {
    var qs = u.questions, out = [];
    if (start != null) {
      for (var k = 0; k < ROUND && k < qs.length; k++) out.push(qs[(start + k) % qs.length]);   // 끝 번호에서 시작해도 10문제(앞으로 돌아와 채움)
      return out;
    }
    var rec = (SS.store.progress().units[u.id] || { q: {} }).q;
    var from = SS.engine.nextIndex(u.id);
    function add(f) {
      for (var j = 0; j < qs.length && out.length < ROUND; j++) {
        var q = qs[(from + j) % qs.length];
        if (out.indexOf(q) < 0 && f(rec[q.qid], q)) out.push(q);
      }
    }
    add(function (r) { return !r; });
    add(function (r) { return r && !r.solved; });
    add(function (r, q) { return SS.engine.questionStatus(u.id, q.qid) !== 'gold'; });
    add(function () { return true; });
    return out.sort(function (a, b) { return a.number - b.number; });
  }

  function newRound(key, items, title, back, unitId) {
    R = { key: key, title: title, back: back, unitId: unitId || null, items: items, i: 0, res: [], combo: 0, best: 0, st: null, panel: null, relic: null };
    R.goal = unitId && key !== 'retry' && key !== 'review' && items.length >= ROUND && relicLeft(SS.data.unitById[unitId].meta.unit_number) ? SS.vault.NEED : 0;
    begin();
  }
  function begin() {
    var it = R.items[R.i];
    R.st = SS.engine.startQuestion(it.unitId, it.q, R.key === 'review' ? 'review' : 'normal');
    R.st.phase = 'quiz';
    R.st.maxTries = 1;
    R.panel = null;
  }

  function viewRound(a, b) {
    if (a === 'today') return go('round/' + todayUnit().id);
    var key = b != null ? a + '/' + b : a;
    if (R && R.key === key && R.i < R.items.length) return renderRound();
    if (a === 'review') {
      var items = SS.store.wrongQueue().filter(function (x) { return SS.data.qById[x.qid]; }).slice(0, ROUND)
        .map(function (x) { var e = SS.data.qById[x.qid]; return { unitId: e.unitId, q: e.q }; });
      if (!items.length) { toast('다시 풀 문제가 없어요'); return go('home'); }
      newRound('review', items, '오답 다시', 'home');
    } else if (a === 'retry' && R && R.retry) {
      newRound('retry', R.retry, '틀린 문제 다시', R.back, R.unitId);
    } else {
      var u = SS.data.unitById[a];
      if (!u) return go('home');
      var start = b != null ? Math.max(0, Math.min(parseInt(b, 10) || 0, u.questions.length - 1)) : null;
      newRound(key, pickUnit(u, start).map(function (q) { return { unitId: u.id, q: q }; }), '단원 ' + unitNo(u), 'unit/' + u.id, u.id);
    }
    renderRound();
  }

  function renderRound(keep) {
    var cu = R.items[Math.min(R.i, R.items.length - 1)];
    music('q:' + (cu && SS.data.unitById[cu.unitId] ? SS.data.unitById[cu.unitId].meta.unit_number : 1));
    var st = R.st, q = st.q, n = R.items.length;
    var s = screen('round', keep);
    var u = SS.data.unitById[st.unitId];
    s.appendChild(topbar(R.title, R.back, (R.i + 1) + ' / ' + n));

    var bar = h('div.progress', { style: { '--n': n } });
    for (var k = 0; k < n; k++) bar.appendChild(h('i' + (k < R.res.length ? (R.res[k] ? '.ok' : '.no') : k === R.i ? '.now' : '')));
    s.appendChild(bar);
    var got = R.res.filter(Boolean).length, fresh = R.justAnswered && R.res[R.res.length - 1];
    var goal = null;
    if (R.goal) {   // 「유물까지」: 맞힐 때마다 마름모가 하나씩 차고, 다 차면 금빛(유물은 판이 끝나면 들어온다)
      goal = h('span.goal' + (got >= R.goal ? '.got' : '') + (fresh && got === R.goal ? '.flash' : ''), { 'aria-label': '유물까지 ' + Math.min(got, R.goal) + ' / ' + R.goal, 'data-testid': 'relic-goal' }, h('b', got >= R.goal ? '유물 확보' : '유물까지'));
      for (var g = 0; g < R.goal; g++) goal.appendChild(h('i' + (g < got ? '.on' : '') + (fresh && g === got - 1 ? '.pop' : '')));
    }
    s.appendChild(h('div.qmeta',
      h('span', (R.key === 'review' || R.key === 'retry' ? unitNo(u) + ' · ' : '') + q.number + '번'),   // 주제어는 정답을 알려 주므로 풀이 뒤 해설에서만
      goal,
      R.combo >= 2 ? h('span.combo' + (fresh ? '.pop' : ''), '연속 ' + R.combo) : h('span', q.points + '점')));

    s.appendChild(sourceView(st));
    var helpers = h('div.helpers',
      h('button.chipbtn' + (R.panel === 'easy' ? '.on' : ''), { onclick: function () { togglePanel('easy'); } }, '쉬운 말로'),
      st.phase !== 'result' ? h('button.chipbtn' + (R.panel === 'hint' ? '.on' : ''), { onclick: function () { togglePanel('hint'); } }, '힌트') : null);
    var words = st.targets.filter(function (vid, k) { return SS.data.vocabById[vid] && st.targets.indexOf(vid) === k; });
    if (words.length) helpers.appendChild(h('span.chipsep', { 'aria-hidden': 'true' }));
    words.forEach(function (vid) {
      helpers.appendChild(h('button.chipbtn.word' + (R.panel === 'w:' + vid ? '.on' : ''), { 'data-vid': vid, onclick: function () { togglePanel('w:' + vid); } }, SS.data.vocabById[vid].word));
    });
    s.appendChild(helpers);
    var pv = panelView(st);
    if (pv) {
      s.appendChild(pv);
      var on = helpers.querySelector('.chipbtn.on');
      if (on) {
        var x = on.getBoundingClientRect(), bx = pv.getBoundingClientRect();
        pv.style.setProperty('--tail', Math.max(14, Math.round(x.left + x.width / 2 - bx.left)) + 'px');
      }
    }

    s.appendChild(h('p.ask', q.step2_quiz.question));
    var lv = R.combo >= 10 ? '.c3' : R.combo >= 5 ? '.c2' : R.combo >= 3 ? '.c1' : '';   // 연속 정답 도장: 3 굵게 · 5 주홍 채움 · 10 금
    var list = h('ol.choices' + (fresh && R.combo >= 3 && !calm() ? '.jolt' : ''));
    var ans = q.step2_quiz.answer_index, done = st.phase === 'result';
    q.step2_quiz.choices.forEach(function (c, i) {
      var picked = st.quizWrong.indexOf(i) >= 0;
      var cls = 'choice' + (done && i === ans ? '.right' : '') + (picked ? '.wrong' : '');
      list.appendChild(h('li', h('button.' + cls, { 'data-i': i, disabled: done, onclick: function () { answer(i); } },
        h('span.no', NUMS.charAt(i)), h('span', c),
        done && i === ans ? h('span.seal.mark' + (R.justAnswered ? '.stamp-in' : '') + (st.result.ok ? lv : ''), '正') : null)));
    });
    s.appendChild(list);

    if (done) {
      var ok = st.result.ok;
      s.appendChild(h('div.explain' + (ok ? '' : '.no'),
        q.topic_keyword ? h('span.ktag', q.topic_keyword) : null,
        h('b', ok ? '정답' : '정답은 ' + NUMS.charAt(ans)), q.step2_quiz.explanation));
      var last = R.i >= n - 1;
      var nb = h('div.next-bar', h('button.btn', { 'data-testid': 'next', onclick: next }, last ? '결과 보기' : '다음 문제'));
      s.appendChild(nb);
      if (R.justAnswered) setY(document.documentElement.scrollHeight);   // 해설까지 즉시(같은 프레임 — 그리기 한 번)
    }
    R.justAnswered = false;
  }

  /* 사료: 낱말 = 눌러서 뜻 보기 · 단서 구절 = 바탕색 */
  function sourceView(st) {
    var p = h('p.source');
    st.parts.forEach(function (part) {
      if (part.vid) {
        var on = R.panel === 'w:' + part.vid;
        var b = h('button.vw' + (on ? '.on' : ''), { 'data-vid': part.vid, onclick: function () { togglePanel('w:' + part.vid); } });
        clueChunks(st, part).forEach(function (x) { b.appendChild(x); });
        p.appendChild(b);
      } else clueChunks(st, part).forEach(function (x) { p.appendChild(x); });
    });
    return p;
  }
  function clueChunks(st, part) {
    if (!st.clues.length || part.start == null) return [document.createTextNode(part.text)];
    var out = [], buf = '', flag = null;
    function inClue(pos) { return st.clues.some(function (c) { return pos >= c.start && pos < c.end; }); }
    for (var i = part.start; i < part.end; i++) {
      var f = inClue(i);
      if (flag !== null && f !== flag) { out.push(flag ? h('mark.clue', buf) : document.createTextNode(buf)); buf = ''; }
      flag = f; buf += part.text.charAt(i - part.start);
    }
    if (buf) out.push(flag ? h('mark.clue', buf) : document.createTextNode(buf));
    return out;
  }
  function panelView(st) {
    var q = st.q;
    if (!R.panel) return null;
    if (R.panel === 'easy') return h('div.panel', h('p', q.step1_decode.easy_translation));
    if (R.panel === 'hint') return h('div.panel', h('p', q.step2_quiz.danbi_hint));
    var v = SS.data.vocabById[R.panel.slice(2)];
    if (!v) return null;
    return h('div.panel',
      h('p', h('span.mk' + (R.justAnswered ? '.still' : ''), h('span.w', v.word), v.hanja && v.hanja !== '-' ? h('span.hj', v.hanja) : null)),
      h('p', v.easy_meaning),
      v.hanja_breakdown && v.hanja_breakdown.length ? h('p.hjb', v.hanja_breakdown.map(function (c) { return c.char + ' ' + c.hun_eum; }).join(' · ')) : null);
  }
  function togglePanel(p) {
    R.panel = R.panel === p ? null : p;
    if (R.panel && R.panel.slice(0, 2) === 'w:') markSeen(R.panel.slice(2));
    renderRound(true);
  }
  function markSeen(vid) {
    var all = SS.store.vocab();
    if (all[vid]) return;
    all[vid] = { state: 'seen', right: 0, wrong: 0, at: Date.now() };
    SS.store.saveVocab(all);
  }

  function answer(i) {
    var st = R.st;
    var r = SS.engine.answerQuiz(st, i);
    if (r.ignored) return;
    var ok = !!(st.result && st.result.ok);
    st.targets.forEach(function (vid) { SS.engine.markVocab(vid, ok, true); });
    R.res.push(ok);
    R.combo = ok ? R.combo + 1 : 0;
    R.best = Math.max(R.best, R.combo);
    if (SS.audio) SS.audio.sfx(ok ? 'snap' : 'brush', ok ? { semi: Math.min(R.combo - 1, 12) } : null);   // 정답 = 화투 '짝'(s28) · 연속 정답마다 반음씩 위로(한 옥타브까지)
    if (ok && R.goal && R.res.filter(Boolean).length === R.goal) setTimeout(function () { snd('equip'); }, 260);   // 「유물까지」가 다 찬 순간 — 쇠 찰칵
    R.justAnswered = true;
    renderRound(true);
  }

  function next() {
    if (R.i < R.items.length - 1) { R.i++; begin(); renderRound(); return; }
    finish();
  }

  function finish() {
    var correct = R.res.filter(Boolean).length;
    bumpStreak();
    if (R.unitId && R.key !== 'retry' && R.items.length >= ROUND) R.relic = SS.vault.award(SS.data.unitById[R.unitId].meta.unit_number, correct, { quiet: true });   // 소리는 결과 화면에서 카드가 뒤집힐 때
    R.retry = R.items.filter(function (_, k) { return !R.res[k]; });
    R.finished = { correct: correct, total: R.items.length };
    R.i = R.items.length;
    go('result');
  }

  /* ── 결과 ── */
  function viewResult() {
    if (!R || !R.finished) return go('home');
    var f = R.finished;
    var s = screen('result');
    music('result');
    if (!R.jingled) { R.jingled = 1; if (SS.audio) SS.audio.jingle(R.relic ? 'relic' : f.correct / f.total >= 0.5 ? 'good' : 'retry'); }
    s.appendChild(topbar(R.title, R.back));
    s.appendChild(h('p.label.res-label', R.key === 'review' ? '오답 다시 · 결과' : '한 판 결과'));
    var scoreEl = h('p.score', { 'data-testid': 'score' }, String(f.correct), h('small', ' / ' + f.total));
    s.appendChild(scoreEl);
    var seals = h('div.seals');
    R.res.forEach(function (ok) { seals.appendChild(ok ? h('span.seal', '正') : h('span.empty')); });
    s.appendChild(seals);
    var card = null;
    var sub = ['최고 연속 ' + R.best];
    if (R.unitId) { var sm = SS.engine.unitSummary(R.unitId); sub.push('단원 ' + unitNo(SS.data.unitById[R.unitId]) + ' 진행 ' + Math.round(sm.solved * 100 / sm.total) + '%'); }
    s.appendChild(h('p.res-sub', sub.join(' · ')));

    if (R.relic) {
      var u = SS.data.unitById[R.unitId], r = R.relic;
      s.appendChild(card = h('section.relic-new', { 'data-testid': 'relic-new' },
        h('p.label', '수장고에 들어온 유물'),
        h('div.card-stage', tiltCard(h('div.rbox.card', { 'data-tier': tierOf(r.unit).k }, relicPic(r)))),
        h('p.nm', r.name),
        h('p.where', '단원 ' + unitNo(u) + ' · ' + u.meta.title)));
    } else if (R.unitId && R.key !== 'retry' && f.total >= ROUND) {
      var left = SS.vault.unitRelics(SS.data.unitById[R.unitId].meta.unit_number).filter(function (x) { return x.src !== 'game' && !SS.vault.status(x).owned; }).length;
      s.appendChild(h('p.res-sub', left ? SS.vault.NEED + '문제 이상 맞히면 유물이 수장고에 들어와요' : '이 단원의 유물을 모두 모았어요'));
    }

    var words = [], seen = {};
    R.items.forEach(function (it, k) {
      if (R.res[k]) return;
      (it.q.step1_decode.target_vocab_ids || []).forEach(function (vid) { if (!seen[vid] && SS.data.vocabById[vid]) { seen[vid] = 1; words.push(SS.data.vocabById[vid]); } });
    });
    if (words.length) {
      s.appendChild(h('p.label', '다시 볼 낱말'));
      var wl = h('div.review-list');
      words.forEach(function (v) { wl.appendChild(h('div.review-item', h('span.w', v.word), h('span.m', v.easy_meaning))); });
      s.appendChild(wl);
    }

    if (!R.rolled) { R.rolled = 1; rollup(scoreEl, seals, card); }

    var again = R.key === 'review' ? 'round/review' : R.unitId ? 'round/' + R.unitId : 'round/' + R.key;   // 번호를 골라 시작한 판도 「한 판 더」는 안 푼 다음 문제로
    s.appendChild(h('button.btn', { 'data-testid': 'again', onclick: function () { R.finished = null; go(again); } }, '한 판 더'));
    s.appendChild(h('div.btn-row', { style: { marginTop: '8px' } },
      R.retry.length ? h('button.btn.line', { onclick: function () { go('round/retry'); } }, '틀린 것만 다시')
        : h('button.btn.line', { onclick: function () { go(R.unitId ? 'unit/' + R.unitId : 'vault'); } }, R.unitId ? '단원 보기' : '수장고'),
      h('button.btn.line', { onclick: function () { go('home'); } }, '홈')));
  }

  /* 유물 그림 한 장(없거나 못 받으면 글자 한 자) */
  function relicPic(r) {
    var gl = h('span.glyph', /^\d/.test(r.name) ? r.name.split(' ')[0] : r.name.charAt(0)), src = SS.vault.art(r);
    if (!src) return gl;
    var im = h('img', { src: src, alt: '' });
    im.onerror = function () { im.replaceWith(gl); };
    return im;
  }
  /* 결과 세기: 도장이 한 칸씩 찍히며 점수가 0 에서 올라가고(틱 소리도 반음씩 위로) · 유물이 있으면 마지막에 카드가 뒤집혀 들어온다 */
  function rollup(scoreEl, seals, card) {
    var kids = [].slice.call(seals.children), n = 0, k = 0, num = scoreEl.firstChild;
    function reveal() {
      if (!card) return;
      if (!card.isConnected) return;   // 그사이 화면을 떠났으면 소리도 없이
      card.classList.remove('pre'); card.classList.add('reveal');
      snd('relic_new');
    }
    if (calm()) { if (card) snd('relic_new'); return; }
    num.nodeValue = '0';
    kids.forEach(function (x) { x.classList.add('pre'); });
    if (card) card.classList.add('pre');
    var t = setInterval(function () {
      if (!scoreEl.isConnected) { clearInterval(t); return; }   // 화면을 떠났으면 그만
      var x = kids[k++];
      if (!x) { clearInterval(t); setTimeout(reveal, 160); return; }
      x.classList.remove('pre'); x.classList.add('in');
      if (x.classList.contains('seal')) {
        num.nodeValue = String(++n);
        scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump');
        snd('press_in', { semi: n - 1 });
      }
    }, 110);
  }

  /* ── 수장고 ── */
  function viewVault(keep) {
    var s = screen('vault', keep);
    var sum = SS.vault.summary();
    s.appendChild(topbar('수장고', FROM_VAULT ? '@game' : 'home', sum.have + ' / ' + sum.total));
    s.appendChild(h('p.pz-desc', '한 판에 ' + SS.vault.NEED + '문제 이상 맞히면 그 단원의 유물이 들어와요. 전장에서 얻은 성물도 함께 보관돼요.'));
    s.appendChild(h('div.vault-legend',
      h('span', h('i', { style: { background: '#E8DFC9' } }), '훈련장'),
      h('span', h('i', { style: { background: 'var(--seal-bg)' } }), '전장')));
    var m = SS.vault.mine(), g = SS.vault.gameOwned(), eq = SS.vault.equipped();
    s.appendChild(equipBar(g, eq));
    SS.data.units.forEach(function (u) {
      var rel = SS.vault.unitRelics(u.meta.unit_number);
      if (!rel.length) return;
      var have = rel.filter(function (r) { return SS.vault.status(r, m, g).owned; }).length;
      var vg = h('div.vgrid');
      rel.forEach(function (r) { vg.appendChild(relicCell(r, m, g, eq)); });
      s.appendChild(h('section.vroom', { 'data-unit': u.id },
        h('div.vroom-head', h('span.num', unitNo(u)), h('span.nm', u.meta.title), h('span.cnt', have + ' / ' + rel.length)), vg));
    });
  }

  /* 전장 장착 칸 — 끼운 성물은 시대와 상관없이 전장의 모든 스테이지에서 효과를 낸다 */
  function equipBar(g, eq) {
    var n = SS.vault.slots(), haveGame = Object.keys(g).length;
    var row = h('div.eq-slots', { style: { gridTemplateColumns: 'repeat(' + n + ', minmax(0, 1fr))' } });
    for (var i = 0; i < n; i++) {
      var gid = eq[i], r = gid ? SS.vault.RELICS.filter(function (x) { return x.game === gid; })[0] : null;
      row.appendChild(r ? h('button.eq-slot.on', { 'data-eq': gid, onclick: (function (rr) { return function () { relicSheet(rr, SS.vault.status(rr)); }; })(r) },
          h('img', { src: SS.vault.gameArt(gid), alt: '' }), h('span', r.name))
        : h('div.eq-slot', h('span.empty', '빈 칸')));
    }
    return h('section.eq-bar', { 'data-testid': 'equip-bar' },
      h('div.eq-head', h('b', '전장에 끼운 성물'), h('span', eq.length + ' / ' + n + '칸')),
      row,
      h('p.eq-hint', haveGame ? '전장 성물을 누르면 효과를 보고 끼우거나 뺄 수 있어요. 끼운 성물은 전장 타이틀 「캠페인」으로 출격할 때만 효과를 내요(스토리 모드는 성물 없이). 칸 수: 성물 4개 또는 균열 봉인 3곳 → 2칸 · 성물 8개 또는 봉인 8곳 → 3칸'
        : '전장(스토리 모드)에서 스테이지를 깨면 성물이 들어와요. 여기서 끼우고 「캠페인」으로 출격하면 효과를 내요.'));
  }
  function relicSheet(r, stt, after) {
    var gid = stt.game ? r.game : null;
    var eq = SS.vault.equipped(), on = gid && eq.indexOf(gid) >= 0, full = gid && !on && eq.length >= SS.vault.slots();
    var bg = h('div.sheet-bg', { onclick: function (e) { if (e.target === bg) close(); } });
    function close() { bg.classList.add('out'); setTimeout(function () { bg.remove(); }, 180); }
    var tr = tierOf(r.unit);
    var art = relicPic(r);
    var body = h('div.sheet', { role: 'dialog', 'aria-label': r.name },
      h('div.card-stage.big', tiltCard(h('div.rbox.card.reveal', { 'data-tier': tr.k }, art))),
      h('h2.sheet-name', r.name),
      h('p.sheet-src', gid ? '전장 성물' + (stt.study ? ' · 훈련장에서도 받음' : '') : '훈련장 유물'),
      h('p.tier-line', { 'data-testid': 'tier' }, h('b.tier-' + tr.k, tr.nm + ' 테두리'),   // 다음 등급까지 남은 숙련 = 다시 풀 이유
        tr.next ? ' · 단원 ' + two(r.unit) + ' 숙련 ' + tr.pct + '% → ' + tr.next.at + '%면 ' + tr.next.nm : ' · 단원 ' + two(r.unit) + ' 숙련 ' + tr.pct + '% · 최고 등급'),
      gid ? h('div.sheet-eff', h('b', '전장 효과 · 캠페인에서만'), h('span', SS.vault.GAME_EFF[gid] || '')) : h('p.sheet-note', '한 판에 ' + SS.vault.NEED + '문제 이상 맞혀서 받은 유물이에요.'),
      gid ? h('button.btn' + (on ? '.line' : ''), { 'data-testid': 'equip-toggle', disabled: !!full, onclick: function () {
        var res = SS.vault.toggleEquip(gid);
        if (!res.ok) { toast(res.why === 'full' ? '칸이 가득 찼어요. 하나를 먼저 빼 주세요' : '바꾸지 못했어요'); return; }
        close();
        toast(res.on ? r.name + ' — 전장에 끼웠어요' : r.name + ' — 뺐어요', res.on ? 'gold' : null);
        (after || function () { viewVault(true); })();
      } }, on ? '빼기' : full ? '칸이 가득 찼어요' : '끼우기') : null,
      h('button.sheet-close', { onclick: close }, '닫기'));
    bg.appendChild(body);
    document.body.appendChild(bg);
  }

  /* ── 낱말 카드 ── */
  var STATE = { decoded: '익힘', undecoded: '다시 보기', seen: '봄' };
  function viewDex(unitId) {
    var s = screen('dex');
    s.appendChild(topbar('낱말 카드', 'home'));
    var m = SS.store.vocab();
    var ids = SS.data.units.map(function (u) { return u.id; });
    var sel = ids.indexOf(unitId) >= 0 ? unitId : ids[0];
    var tabs = h('div.tabs');
    SS.data.units.forEach(function (u) {
      tabs.appendChild(h('button.tab' + (u.id === sel ? '.on' : ''), { onclick: function () { go('dex/' + u.id); } }, unitNo(u)));
    });
    s.appendChild(tabs);
    var u = SS.data.unitById[sel];
    var dec = u.vocab.filter(function (v) { return (m[v.vid] || {}).state === 'decoded'; }).length;
    s.appendChild(h('p.dex-sum', u.meta.title + ' · 익힌 낱말 ' + dec + ' / ' + u.vocab.length));
    u.vocab.forEach(function (v) {
      var r = m[v.vid], state = r ? r.state : 'new';
      s.appendChild(h('details.dex-card', { 'data-vid': v.vid },
        h('summary', h('span', h('span.w', v.word), v.hanja && v.hanja !== '-' ? h('span.hj', v.hanja) : null),
          h('span.state' + (state === 'decoded' ? '.seen' : ''), STATE[state] || '처음')),
        h('div.body',
          h('p', v.easy_meaning),
          v.hanja_breakdown && v.hanja_breakdown.length ? h('p.hjb', v.hanja_breakdown.map(function (c) { return c.char + ' ' + c.hun_eum; }).join(' · ')) : null,
          v.danbi_tip ? h('p.tip', v.danbi_tip) : null)));
    });
  }

  /* ── 퍼즐 ── */
  function viewPuzzle(id) {
    var s = screen('puzzle');
    if (!id) {
      s.appendChild(topbar('퍼즐', 'home'));
      var pool = SS.puzzles.makePool();
      var grid = h('div.pz-list');
      SS.puzzles.list().forEach(function (p) {
        var ok = !p.available || p.available(pool);
        grid.appendChild(h('button.pz-card', { 'data-pz': p.id, disabled: !ok, onclick: function () { go('puzzle/' + p.id); } },
          h('span.pz-icon', p.icon || '?'), h('b', p.title), h('small', ok ? (p.desc || '') : '문제를 더 풀면 열려요')));
      });
      s.appendChild(grid);
      return;
    }
    var def = SS.puzzles.get(id);
    if (!def) return go('puzzle');
    s.appendChild(topbar(def.title, 'puzzle'));
    s.appendChild(h('p.pz-desc', def.desc || ''));
    var stage = h('div.pz-stage');
    s.appendChild(stage);
    def.mount(stage, {
      pool: SS.puzzles.makePool(), rng: Math.random,
      done: function (res) {
        SS.emit('puzzle:result', Object.assign({ id: id }, res));
        var card = h('div.card',
          h('h2', res.perfect ? '실수 없이 끝!' : res.score === res.max ? '모두 맞혔어요' : '한 번 더 해 볼까요'),
          h('p.res-sub', res.score + ' / ' + res.max + (res.misses ? ' · 실수 ' + res.misses : '')),
          h('div.btn-row', h('button.btn', { onclick: function () { route(); } }, '한 번 더'), h('button.btn.line', { onclick: function () { go('puzzle'); } }, '퍼즐 목록')));
        stage.appendChild(card);
        setTimeout(function () { card.scrollIntoView({ block: 'nearest' }); }, 60);
      }
    });
  }

  /* ── 설정 ── */
  function viewSettings() {
    var s = screen('settings');
    s.appendChild(topbar('설정', 'home'));
    s.appendChild(h('section.set-sec', h('h2', '안내'),
      h('p', '사료를 읽고 문제를 풀며 우리 역사를 익히는 곳이에요. 한 판에 10문제, 8문제 이상 맞히면 수장고에 유물이 들어와요.'),
      h('p', SS.data.disclaimer),
      h('p', '기록은 이 기기의 브라우저에만 저장돼요. 로그인도, 서버 전송도 없어요.')));
    if (SS.audio) s.appendChild(h('section.set-sec', h('h2', '소리'),
      h('div.set-row', h('p', '배경 음악 · 효과음'), SS.audio.button())));
    s.appendChild(h('section.set-sec', h('h2', '기록 지우기'),
      h('p', '푼 문제 · 오답 · 낱말 카드 · 훈련장 유물을 지워요. 전장에서 얻은 성물은 그대로예요.'),
      h('button.btn.danger', { onclick: function () {
        if (!confirm('훈련장 기록을 모두 지울까요? 되돌릴 수 없어요.')) return;
        SS.store.resetAll(false);
        try { window.localStorage.removeItem(SS.vault.KEY); } catch (e) {}
        R = null; toast('기록을 지웠어요'); go('home');
      } }, '훈련장 기록 지우기')));
    s.appendChild(h('section.set-sec', h('h2', '데이터'),
      h('p', SS.data.units.length + '개 단원 · ' + Object.keys(SS.data.qById).length + '문제 · ' + Object.keys(SS.data.vocabById).length + '낱말 · 유물 ' + SS.vault.RELICS.length + '점'),
      SS.data.warnings.length ? h('p.warn', '데이터 경고 ' + SS.data.warnings.length + '건 (개발자 콘솔 참고)') : h('p', '데이터 검사: 이상 없음')));
  }

  /* ── 아래 고정 탭바(앱처럼) — 문제 풀이 · 결과 · 퍼즐 푸는 중에는 숨긴다 ── */
  var TABS = [['home', '家', '홈'], ['vault', '庫', '수장고'], ['dex', '字', '낱말'], ['puzzle', '謎', '퍼즐'], ['@game', '戰', '전장으로']];
  var tabEl = null;   // body 에 하나(화면을 다시 그려도 남는다)
  function tabbar(p) {
    var cur = p[0] === 'unit' || p[0] === 'settings' || !TABS.some(function (t) { return t[0] === p[0]; }) ? 'home' : p[0];
    var show = !(p[0] === 'round' || p[0] === 'result' || (p[0] === 'puzzle' && p[1]));
    document.body.classList.toggle('has-tabbar', show);
    if (tabEl) { tabEl.remove(); tabEl = null; }
    if (!show) return;
    tabEl = h('nav.app-tabbar', { 'data-testid': 'tabbar', 'aria-label': '메뉴' });
    TABS.forEach(function (t) {
      var on = t[0] === cur;
      tabEl.appendChild(h('button.tb' + (on ? '.on' : ''), {
        type: 'button', 'aria-label': t[2], 'data-tab': t[0], 'data-testid': t[0] === '@game' ? 'to-game' : 'tab-' + t[0], 'aria-current': on ? 'page' : null,
        onclick: function () {
          if (t[0] === '@game') leave(GAME_URL);
          else if (t[0] === 'dex') { if (!on) go('dex/' + todayUnit().id); }
          else go(t[0]);
        }
      }, h('i', { 'aria-hidden': 'true' }, t[1]), h('span', t[2])));
    });
    document.body.appendChild(tabEl);
  }

  /* ── 라우터 ── */
  function route() {
    var p = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    var out = view(p);
    tabbar(p);
    return out;
  }
  function view(p) {
    document.body.classList.toggle('land-free', p[0] === 'vault');   // 수장고는 가로로 봐도 된다
    if (p[0] !== 'round' && p[0] !== 'result') music(p[0] === 'vault' || p[0] === 'puzzle' ? p[0] : 'home');
    switch (p[0]) {
      case 'unit': return viewUnit(p[1]);
      case 'round': return viewRound(p[1], p[2]);
      case 'result': return viewResult();
      case 'vault': return viewVault();
      case 'dex': return viewDex(p[1]);
      case 'puzzle': return viewPuzzle(p[1]);
      case 'settings': return viewSettings();
      default: return viewHome();
    }
  }

  /* 키보드: 1~4 고르기 · Enter 다음 */
  function onKey(e) {
    if (!R || !R.st || !/^#round/.test(location.hash) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (R.st.phase === 'quiz' && /^[1-4]$/.test(e.key)) { answer(+e.key - 1); e.preventDefault(); }
    else if (R.st.phase === 'result' && e.key === 'Enter') { next(); e.preventDefault(); }
  }

  SS.on('unit:cleared', function (e) {
    var u = SS.data.unitById[e.unitId];
    if (u) toast('단원 ' + unitNo(u) + '의 문제를 모두 풀었어요', 'gold');
  });

  SS.ui = {
    start: function (el) {
      root = el;
      toastBox = h('div.toasts', { 'aria-live': 'polite' });
      document.body.appendChild(toastBox);
      window.addEventListener('hashchange', route);
      document.addEventListener('keydown', onKey);
      route();
    },
    go: go, route: route, toast: toast, screen: screen, topbar: topbar,
    _round: function () { return R; }
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
