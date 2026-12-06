/* 신시 학습 모드 — 화면 (해시 라우팅 · 모바일 우선)
 * #home · #unit/<id> · #play/normal/<id>/<idx> · #play/review/<idx> · #dex · #puzzle[/<id>] · #settings */
(function (SS) {
  'use strict';
  var h = SS.h;
  var root, toastBox;
  var DANBI_IMG = '../shinsi-R41/assets/ui/portrait_danbi_idle.webp';
  var GAME_URL = '../shinsi-R41/';
  var DIFF = { easy: '쉬움', medium: '보통', hard: '어려움' };

  function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }
  function screen(cls) { SS.clear(root); var s = h('main.screen.' + cls); root.appendChild(s); window.scrollTo(0, 0); return s; }

  function toast(msg, kind) {
    var t = h('div.toast.' + (kind || 'info'), msg);
    toastBox.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 2200);
    setTimeout(function () { t.remove(); }, 2700);
  }

  function danbi(size) {
    var img = h('img.danbi' + (size ? '.' + size : ''), { src: DANBI_IMG, alt: '단비' });
    img.onerror = function () { img.replaceWith(h('span.danbi.fallback' + (size ? '.' + size : ''), '단비')); };
    return img;
  }
  function talismanBadge() { return h('span.talisman', { title: '단비의 부활 부적' }, '符 ', h('b', String(SS.talisman.get()))); }

  function topbar(title, back, extra) {
    return h('header.topbar',
      back ? h('button.back', { onclick: function () { go(back); }, 'aria-label': '뒤로' }, '‹') : h('span.back.ghost'),
      h('h1', title), extra || talismanBadge());
  }

  function disclaimerBox() { return h('p.disclaimer', SS.data.disclaimer); }

  /* ── 홈 ── */
  function viewHome() {
    var s = screen('home');
    s.appendChild(h('header.hero-head',
      danbi('lg'),
      h('div', h('h1.title', '단비의 역사 훈련장'), h('p.sub', '어려운 낱말을 풀고, 단서를 찾아, 문제를 맞혀 보자!')),
      talismanBadge()));

    var wq = SS.store.wrongQueue().filter(function (x) { return SS.data.qById[x.qid]; }).length;
    s.appendChild(h('nav.quick',
      h('button.q-btn' + (wq ? '.hot' : ''), { 'data-testid': 'review-battle', onclick: function () { wq ? go('battle/review') : toast('다시 풀 문제가 없어요. 멋져!', 'ok'); } }, '오답 전투', h('b', String(wq))),
      h('button.q-btn', { onclick: function () { go('dex'); } }, '어휘 도감'),
      h('button.q-btn', { onclick: function () { go('puzzle'); } }, '미니 퍼즐'),
      h('button.q-btn.small', { onclick: function () { go('settings'); }, 'aria-label': '설정' }, '설정')));
    s.appendChild(h('a.game-link', { href: GAME_URL, 'data-testid': 'to-game' }, '‹ 신시 본편(액션)으로 돌아가기'));

    var grid = h('section.units');
    SS.data.units.forEach(function (u) {
      var sm = SS.engine.unitSummary(u.id);
      var hp = SS.rewards.heroProgress(u.meta.hero_tag);
      var pct = Math.round(sm.solved * 100 / sm.total);
      grid.appendChild(h('button.unit-card', { 'data-unit': u.id, onclick: function () { go('unit/' + u.id); } },
        h('span.u-no', String(u.meta.unit_number)),
        h('span.u-body',
          h('b.u-title', u.meta.title),
          h('span.u-hero' + (hp.unlocked ? '.on' : ''), (hp.unlocked ? '★ ' : '☆ ') + hp.hero.name),
          h('span.bar', h('i', { style: { width: pct + '%' } })),
          h('span.u-stat', sm.solved + ' / ' + sm.total + '문항 · ' + sm.points + '점'))));
    });
    s.appendChild(grid);

    var heroes = h('section.heroes', h('h2', '영웅 해금'));
    var row = h('div.hero-row');
    SS.rewards.HEROES.forEach(function (hr) {
      var hp = SS.rewards.heroProgress(hr.tag);
      row.appendChild(h('div.hero-chip' + (hp.unlocked ? '.on' : '') + (hp.ready ? '' : '.later'), { title: hr.era },
        h('b', hr.name), h('small', hp.unlocked ? '해금!' : hp.ready ? '최고 ' + hp.bestPct + '점 / ' + SS.rewards.RULES.heroUnlockPoints : '준비 중')));
    });
    heroes.appendChild(row);
    s.appendChild(heroes);
    if (!SS.store.persistent) s.appendChild(h('p.warn', '이 브라우저에서는 기록이 저장되지 않아요(사생활 보호 모드).'));
    s.appendChild(disclaimerBox());
  }

  /* ── 단원 ── */
  function viewUnit(id) {
    var u = SS.data.unitById[id];
    if (!u) return go('home');
    var s = screen('unit');
    var sm = SS.engine.unitSummary(id);
    var hp = SS.rewards.heroProgress(u.meta.hero_tag);
    s.appendChild(topbar(u.meta.unit_number + '단원 · ' + u.meta.title, 'home'));
    s.appendChild(h('div.unit-head',
      h('p', '함께하는 영웅: ', h('b', hp.hero.name), hp.unlocked ? ' (해금)' : ' — 첫 시도 점수 ' + SS.rewards.RULES.heroUnlockPoints + '점이면 해금'),
      h('p.u-stat', sm.solved + ' / ' + sm.total + '문항 풀이 · 첫 시도 정답 ' + sm.firstOk + ' · ' + sm.points + ' / ' + sm.maxPoints + '점'),
      h('div.nav-row.start',
        h('button.cta.big', { 'data-testid': 'start-battle', onclick: function () { go('battle/' + id); } }, '⚔ 5문제 전투 시작'),
        h('button.cta.ghost', { onclick: function () { go('play/normal/' + id + '/' + SS.engine.nextIndex(id)); } }, sm.attempted ? '한 문제씩 이어 풀기' : '한 문제씩 풀기')),
      h('p.note', '낱말을 풀면 기가 모이고, 문제를 맞히면 적을 벤다! 별 3개면 부활 부적 +1')));
    var grid = h('div.qgrid');
    u.questions.forEach(function (q, i) {
      var st = SS.engine.questionStatus(id, q.qid);
      grid.appendChild(h('button.qcell.' + st, { 'data-qid': q.qid, title: q.topic_keyword, onclick: function () { go('play/normal/' + id + '/' + i); } },
        String(q.number), h('i.d-' + q.difficulty)));
    });
    s.appendChild(grid);
    s.appendChild(h('p.legend', h('span.qcell.gold', '★'), ' 첫 시도 정답  ', h('span.qcell.solved', '✓'), ' 다시 풀어 맞힘  ', h('span.qcell.wrong', '!'), ' 오답 노트'));
  }

  /* ── 문제 풀이 ── */
  var cur = null; // { key, sess, st }

  function viewPlay(mode, a, b) {
    var key, sess;
    if (mode === 'review') {
      var idx = parseInt(a, 10) || 0;
      if (cur && cur.sess.mode === 'review' && cur.key === 'review') sess = cur.sess;
      else sess = SS.engine.createSession('review', { start: 0 });
      if (!sess.list.length) { toast('오답 노트가 비었어요!', 'ok'); return go('home'); }
      sess.idx = Math.min(idx, sess.list.length - 1);
      key = 'review';
    } else {
      if (!SS.data.unitById[a]) return go('home');
      sess = (cur && cur.key === 'normal:' + a) ? cur.sess : SS.engine.createSession('normal', { unitId: a, start: parseInt(b, 10) || 0 });
      sess.idx = Math.max(0, Math.min(parseInt(b, 10) || 0, sess.list.length - 1));
      key = 'normal:' + a;
    }
    var item = SS.engine.sessionCurrent(sess);
    var st = (cur && cur.st && cur.st.q.qid === item.q.qid && cur.key === key) ? cur.st : SS.engine.startQuestion(item.unitId, item.q, mode);
    cur = { key: key, sess: sess, st: st };
    renderPlay();
  }

  function playHash(idx) {
    return cur.sess.mode === 'review' ? 'play/review/' + idx : 'play/normal/' + cur.sess.unitId + '/' + idx;
  }

  function renderPlay() {
    var st = cur.st, q = st.q, sess = cur.sess;
    var u = SS.data.unitById[st.unitId];
    var s = screen('play');
    var back = sess.mode === 'review' ? 'home' : 'unit/' + st.unitId;
    var label = sess.mode === 'review' ? '오답 다시 풀기 ' + (sess.idx + 1) + ' / ' + sess.list.length : u.meta.unit_number + '단원 ' + q.number + ' / ' + u.questions.length;
    s.appendChild(topbar(label, back));
    s.appendChild(h('div.meta-row',
      h('span.chip.d-' + q.difficulty, DIFF[q.difficulty] || q.difficulty), h('span.chip', q.points + '점'),
      sess.mode === 'review' ? h('span.chip', u.meta.title) : null));

    /* 1단 — 탐험 일지 */
    var card = h('section.card.journal');
    card.appendChild(h('h2.step', h('span.n', '1'), st.phase === 'decode' ? '낱말 풀기 — 빛나는 낱말을 눌러 뜻을 찾아 보자' : '낱말 풀기 완료!'));
    card.appendChild(promptView(st));
    var picker = h('div.picker');
    card.appendChild(picker);
    if (st.phase !== 'decode') card.appendChild(h('div.translate', danbi('sm'), h('p', h('b', '단비의 쉬운 풀이 '), q.step1_decode.easy_translation)));
    s.appendChild(card);

    if (st.phase === 'decode') {
      var firstOpen = st.targets.filter(function (v) { return !st.decoded[v]; })[0];
      if (st.targets.length === 1 || cur.openVid) openPicker(picker, cur.openVid && !st.decoded[cur.openVid] ? cur.openVid : firstOpen);
      s.appendChild(h('section.card.locked', h('h2.step', h('span.n', '2'), '문제는 낱말을 모두 풀면 열려요 🔒')));
      return;
    }

    /* 2단 — 퀴즈 */
    var quiz = h('section.card.quiz');
    quiz.appendChild(h('h2.step', h('span.n', '2'), q.step2_quiz.question));
    var list = h('ol.choices');
    q.step2_quiz.choices.forEach(function (c, i) {
      var cls = 'choice';
      if (st.quizWrong.indexOf(i) >= 0) cls += '.wrong';
      if (st.phase === 'result' && i === q.step2_quiz.answer_index) cls += '.right';
      list.appendChild(h('li', h('button.' + cls, {
        'data-i': i, disabled: st.phase === 'result' || st.quizWrong.indexOf(i) >= 0,
        onclick: function () { onQuiz(i); }
      }, h('span.no', '①②③④'.charAt(i)), h('span', c))));
    });
    quiz.appendChild(list);
    if (st.phase === 'quiz' && st.quizWrong.length) quiz.appendChild(h('div.bubble.hint', danbi('sm'), h('p', h('b', '단비의 힌트 '), q.step2_quiz.danbi_hint, h('br'), h('small', '한 번 더 골라 보자!'))));
    s.appendChild(quiz);

    if (st.phase === 'result') {
      var r = st.result;
      var res = h('section.card.result.' + (r.ok ? 'ok' : 'no'),
        h('h2', r.ok ? (r.first ? '정답! 단번에 맞혔어 ★' : '정답! 끝까지 해냈어') : '아쉬워! 정답은 ' + '①②③④'.charAt(q.step2_quiz.answer_index) + '번이야'),
        r.points ? h('p.gain', '+' + r.points + '점') : null,
        r.dequeued ? h('p.gain', '오답 노트에서 지웠어요') : null,
        (!r.ok || !r.first) && cur.sess.mode === 'normal' ? h('p.note', '오답 노트에 담아 두었어요. 나중에 다시 풀어 보자.') : null,
        h('p.explain', q.step2_quiz.explanation));
      var vtips = h('div.vtips');
      st.targets.forEach(function (vid) {
        var v = SS.data.vocabById[vid];
        if (v) vtips.appendChild(h('p', h('b', v.word + (v.hanja !== '-' ? ' ' + v.hanja : '')), ' — ', v.danbi_tip));
      });
      res.appendChild(vtips);
      var nav = h('div.nav-row');
      if (sess.mode === 'review') {
        var left = SS.store.wrongQueue().filter(function (x) { return SS.data.qById[x.qid]; }).length;
        nav.appendChild(h('button.cta', { onclick: function () { nextReview(); } }, left ? '다음 오답' : '오답 노트 끝!'));
      } else if (sess.idx < sess.list.length - 1) {
        nav.appendChild(h('button.cta', { onclick: function () { go(playHash(sess.idx + 1)); } }, '다음 문제 ›'));
      } else nav.appendChild(h('button.cta', { onclick: function () { go('unit/' + st.unitId); } }, '단원 마치기'));
      res.appendChild(nav);
      s.appendChild(res);
      setTimeout(function () { res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
    }
  }

  function nextReview() {
    /* 오답 큐를 새로 읽어 세션을 다시 만든다(맞힌 문항은 빠져 있다). */
    var fresh = SS.engine.createSession('review', { start: 0 });
    if (!fresh.list.length) { cur = null; toast('오답 노트를 모두 비웠어요!', 'ok'); return go('home'); }
    var at = cur.sess.idx;
    var stillHere = fresh.list.some(function (x) { return x.qid === cur.st.q.qid; });
    var idx = stillHere ? at + 1 : at;
    if (idx >= fresh.list.length) idx = 0;
    cur = { key: 'review', sess: fresh, st: null };
    go('play/review/' + idx);
  }

  /* 탐험 일지 본문: 대상 낱말 = 버튼, 해독 후 단서 구절 = 밑줄 */
  function promptView(st) {
    var p = h('p.prompt');
    var showClues = st.phase !== 'decode';
    st.parts.forEach(function (part) {
      if (part.vid) {
        var done = !!st.decoded[part.vid];
        var v = SS.data.vocabById[part.vid];
        var b = h('button.vword' + (done ? '.done' : '') + (cur.openVid === part.vid && !done ? '.open' : ''), {
          'data-vid': part.vid, title: done && v ? v.easy_meaning : '눌러서 뜻 찾기',
          onclick: function () { if (!done && st.phase === 'decode') { cur.openVid = part.vid; renderPlay(); } }
        });
        clueChunks(st, part, showClues).forEach(function (n) { b.appendChild(n); });
        if (done) b.appendChild(h('span.tick', '✓'));
        p.appendChild(b);
      } else clueChunks(st, part, showClues).forEach(function (n) { p.appendChild(n); });
    });
    return p;
  }
  function clueChunks(st, part, on) {
    if (!on || !st.clues.length) return [document.createTextNode(part.text)];
    var out = [], i = part.start, buf = '', flag = null;
    function inClue(pos) { return st.clues.some(function (c) { return pos >= c.start && pos < c.end; }); }
    for (; i < part.end; i++) {
      var f = inClue(i);
      if (flag !== null && f !== flag) { out.push(flag ? h('mark.clue', buf) : document.createTextNode(buf)); buf = ''; }
      flag = f; buf += part.text.charAt(i - part.start);
    }
    if (buf) out.push(flag ? h('mark.clue', buf) : document.createTextNode(buf));
    return out;
  }

  function openPicker(box, vid) {
    var st = cur.st, v = SS.data.vocabById[vid];
    if (!v) return;
    cur.openVid = vid;
    var opts = cur.optCache && cur.optCache.vid === vid && cur.optCache.qid === st.q.qid ? cur.optCache.opts
      : SS.engine.decodeOptions(st, vid);
    cur.optCache = { vid: vid, qid: st.q.qid, opts: opts, wrong: (cur.optCache && cur.optCache.vid === vid && cur.optCache.qid === st.q.qid) ? cur.optCache.wrong : [] };
    SS.clear(box);
    var last = v.word.charCodeAt(v.word.length - 1) - 0xAC00;
    var josa = last >= 0 && last < 11172 ? (last % 28 ? '은' : '는') : '은(는)';
    box.appendChild(h('p.ask', '「', h('b', v.word), '」' + josa + ' 무슨 뜻일까?'));
    var ul = h('div.opts');
    opts.forEach(function (o, i) {
      var wrong = cur.optCache.wrong.indexOf(i) >= 0;
      ul.appendChild(h('button.opt' + (wrong ? '.wrong' : ''), { 'data-correct': o.correct ? '1' : '0', disabled: wrong, onclick: function () { onDecode(vid, o, i); } }, o.text));
    });
    box.appendChild(ul);
    if (cur.optCache.wrong.length && v.danbi_tip) box.appendChild(h('div.bubble.hint', danbi('sm'), h('p', h('b', '단비의 귀띔 '), v.danbi_tip)));
  }

  function onDecode(vid, opt, i) {
    var r = SS.engine.answerDecode(cur.st, vid, opt.correct);
    if (r.ignored) return;
    if (r.ok) {
      cur.optCache = null;
      var nextVid = cur.st.targets.filter(function (t) { return !cur.st.decoded[t]; })[0];
      cur.openVid = nextVid || null;
      if (r.complete) toast('낱말을 모두 풀었어! 이제 문제가 열렸어', 'ok');
    } else {
      cur.optCache.wrong.push(i);
    }
    renderPlay();
  }

  function onQuiz(i) {
    var r = SS.engine.answerQuiz(cur.st, i);
    if (r.ignored) return;
    renderPlay();
  }

  /* ── 어휘 도감 ── */
  function viewDex(unitId) {
    var s = screen('dex');
    s.appendChild(topbar('어휘 도감', 'home'));
    var m = SS.store.vocab();
    var tabs = h('div.tabs');
    var unitIds = SS.data.units.map(function (u) { return u.id; });
    var sel = unitIds.indexOf(unitId) >= 0 ? unitId : unitIds[0];
    SS.data.units.forEach(function (u) {
      tabs.appendChild(h('button.tab' + (u.id === sel ? '.on' : ''), { onclick: function () { go('dex/' + u.id); } }, u.meta.unit_number + '단원'));
    });
    s.appendChild(tabs);
    var u = SS.data.unitById[sel];
    var dec = u.vocab.filter(function (v) { return (m[v.vid] || {}).state === 'decoded'; }).length;
    s.appendChild(h('p.dex-sum', u.meta.title + ' · 해독 ' + dec + ' / ' + u.vocab.length));
    var grid = h('div.dex-grid');
    u.vocab.forEach(function (v) {
      var r = m[v.vid];
      var state = r ? r.state : 'new';
      var card = h('details.dex-card.' + state, { 'data-vid': v.vid },
        h('summary', h('b', v.word), v.hanja !== '-' ? h('span.hj', v.hanja) : null,
          h('span.state', state === 'decoded' ? '해독' : state === 'undecoded' ? '미해독' : '처음')),
        h('p', v.easy_meaning),
        v.hanja_breakdown && v.hanja_breakdown.length ? h('p.hjb', v.hanja_breakdown.map(function (c) { return c.char + ' ' + c.hun_eum; }).join(' · ')) : null,
        h('p.tip', v.danbi_tip),
        r ? h('small', '맞힘 ' + r.right + ' · 틀림 ' + r.wrong) : null);
      grid.appendChild(card);
    });
    s.appendChild(grid);
  }

  /* ── 미니 퍼즐 ── */
  function viewPuzzle(id) {
    var s = screen('puzzle');
    if (!id) {
      s.appendChild(topbar('미니 퍼즐', 'home'));
      var pool = SS.puzzles.makePool();
      var grid = h('div.pz-list');
      SS.puzzles.list().forEach(function (p) {
        var ok = !p.available || p.available(pool);
        grid.appendChild(h('button.pz-card', { 'data-pz': p.id, disabled: !ok, onclick: function () { go('puzzle/' + p.id); } },
          h('span.pz-icon', p.icon || '?'), h('b', p.title), h('small', p.desc || '')));
      });
      s.appendChild(grid);
      s.appendChild(h('p.note', '무실수로 끝내면 단비의 부활 부적 +' + SS.rewards.RULES.talismanPuzzlePerfect + ' (하루 ' + SS.rewards.RULES.puzzlePerfectDailyCap + '번까지)'));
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
        var ev = Object.assign({ id: id }, res);
        SS.emit('puzzle:result', ev);
        stage.appendChild(h('div.card.result.' + (res.perfect ? 'ok' : 'no'),
          h('h2', res.perfect ? '완벽해! ★' : res.score === res.max ? '잘했어!' : '아쉬워! 한 번 더 도전해 보자'),
          h('p', res.score + ' / ' + res.max + (res.misses ? ' · 실수 ' + res.misses : '')),
          ev.rewarded ? h('p.gain', '부활 부적 +' + SS.rewards.RULES.talismanPuzzlePerfect) : null,
          h('div.nav-row', h('button.cta', { onclick: function () { route(); } }, '한 번 더'), h('button.cta.ghost', { onclick: function () { go('puzzle'); } }, '퍼즐 목록'))));
      }
    });
  }

  /* ── 설정 ── */
  function viewSettings() {
    var s = screen('settings');
    s.appendChild(topbar('설정', 'home'));
    var k = SS.store.keys();
    s.appendChild(h('section.card',
      h('h2', '안내'),
      disclaimerBox(),
      h('p', '기록은 이 기기의 브라우저에만 저장돼요. 로그인도, 서버 전송도 없어요.')));
    var B = SS.battle;
    function toggle(k, label, desc, def) {
      var on = B.pref(k, def);
      var btn = h('button.toggle' + (on ? '.on' : ''), { 'data-testid': 'pref-' + k, 'aria-pressed': on ? 'true' : 'false', onclick: function () {
        on = !on; B.setPref(k, on); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.textContent = on ? '켜짐' : '꺼짐';
      } }, on ? '켜짐' : '꺼짐');
      return h('div.pref-row', h('div', h('b', label), h('small', desc)), btn);
    }
    if (B) s.appendChild(h('section.card',
      h('h2', '전투 설정'),
      toggle('sound', '효과음', '칼 소리 · 맞는 소리 · 승리 징', true),
      toggle('timer', '시간 제한', '문제마다 ' + B.RULES.timerSec + '초 — 넘기면 하트 1개를 잃어요', false)));
    s.appendChild(h('section.card',
      h('h2', '기록 지우기'),
      h('p', '풀이 기록 · 오답 노트 · 어휘 도감 · 영웅 해금을 지워요. 부활 부적은 그대로 남아요.'),
      h('button.cta.danger', { onclick: function () {
        if (!confirm('학습 기록을 모두 지울까요? 되돌릴 수 없어요.')) return;
        SS.store.resetAll(false); cur = null; toast('기록을 지웠어요', 'info'); go('home');
      } }, '학습 기록 지우기')));
    s.appendChild(h('section.card.small',
      h('h2', '데이터'),
      h('p', SS.data.units.length + '개 단원 · ' + Object.keys(SS.data.qById).length + '문항 · ' + Object.keys(SS.data.vocabById).length + '어휘'),
      h('p', '저장 키: ' + Object.keys(k).map(function (n) { return k[n]; }).join(', ')),
      SS.data.warnings.length ? h('p.warn', '데이터 경고 ' + SS.data.warnings.length + '건 (개발자 콘솔 참고)') : h('p', '데이터 검사: 이상 없음')));
  }

  /* ── 라우터 ── */
  function route() {
    var parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    switch (parts[0]) {
      case 'unit': return viewUnit(parts[1]);
      case 'play': return viewPlay(parts[1], parts[2], parts[3]);
      case 'battle': return SS.battle ? SS.battle.view(parts[1]) : viewHome();
      case 'dex': return viewDex(parts[1]);
      case 'puzzle': return viewPuzzle(parts[1]);
      case 'settings': return viewSettings();
      default: return viewHome();
    }
  }

  /* 보상 알림 */
  SS.on('hero:unlock', function (e) { toast('★ 영웅 해금: ' + e.hero.name + '!', 'gold'); });
  SS.on('talisman:change', function (e) {
    if (e.delta > 0) toast('단비의 부활 부적 +' + e.delta + ' (보유 ' + e.after + ')', 'gold');
    document.querySelectorAll('.talisman b').forEach(function (b) { b.textContent = String(e.after); });
  });
  SS.on('unit:cleared', function () { toast('단원의 모든 문제를 풀었어! 🎉', 'gold'); });

  SS.ui = {
    start: function (el) {
      root = el;
      toastBox = h('div.toasts', { 'aria-live': 'polite' });
      document.body.appendChild(toastBox);
      window.addEventListener('hashchange', route);
      route();
    },
    go: go, route: route, toast: toast,
    screen: screen, topbar: topbar, danbi: danbi, talismanBadge: talismanBadge,
    _cur: function () { return cur; }
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
