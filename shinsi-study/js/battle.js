/* 신시 학습 모드 — 전투 훈련 (5문제 한 판)
 * 낱말을 풀면 기가 모이고, 문제를 맞히면 영웅이 적을 벤다. 틀리면 적이 반격한다.
 * 기록 · 점수 · 오답 노트는 SS.engine 을 그대로 쓴다(한 문제씩 풀기와 같은 기록). */
(function (SS) {
  'use strict';
  var h = SS.h;
  var A = '../shinsi-R41/assets/';

  var RULES = {
    questions: 5,
    hearts: 5,            // 틀린 시도 · 시간 초과마다 1개
    foeHp: 100,           // 첫 시도 정답 20 + 콤보마다 +5 → 다섯 중 넷은 맞혀야 쓰러진다
    dmgFirst: 20, dmgRetry: 10, comboBonus: 5,
    timerSec: 25,         // 설정에서 켰을 때만, 문제(2단) 단계에만
    reviveHearts: 3,
    starTalisman: 1, starTalismanDailyCap: 3
  };

  function hero(p, atk) { return { idle: p + '_idle.webp', atk: atk.map(function (a) { return p + '_' + a + '.webp'; }), hit: p + '_hit.webp' }; }
  var CAST = {
    unit_01: { hero: hero('hero/era1_hunter', ['atk1', 'atk2', 'atk3']), foe: { name: '동굴의 큰곰', idle: 'mob/era1_bear_idle.webp', atk: 'mob/era1_bear_atk.webp' } },
    unit_02: { hero: hero('hero/era2_hero', ['atk1', 'atk2', 'heavy_cleave']), foe: { name: '한나라 원정군 장수', idle: 'boss/era2_hanwu_idle.webp', atk: 'boss/era2_hanwu_slash.webp', hit: 'boss/era2_hanwu_hit.webp' } },
    unit_03: { hero: hero('hero/st04_hero', ['atk1', 'atk2', 'atk4_heavy']), foe: { name: '바다 건너온 왜구', idle: 'mob/era3_wa_raider_idle.webp', atk: 'mob/era3_wa_raider_atk.webp' } },
    unit_04: { hero: hero('hero/st05_hero', ['atk1', 'atk3', 'atk5_fin']), foe: { name: '거란 장수', idle: 'boss/st04_boss_khitan_idle.webp', atk: 'boss/st04_boss_khitan_slash.webp', hit: 'boss/st04_boss_khitan_hit.webp' } }
  };
  var FX = { slash: 'fx/r41_fx_combo3_arc.webp', big: 'fx/r41_fx_combo5_crater.webp', spark: 'fx/r40_hit_spark.webp' };
  var HEART = 'ui/r41_heart_ruby.webp';
  var SFX = {
    slash: 'sfx/sfx_sword_slash_01.mp3', hit: 'sfx/sfx_sword_cut_hit.mp3', combo: 'sfx/sfx_combo5_burst_01.mp3',
    hurt: 'sfx/sfx_hero_hit_light_01.mp3', guard: 'sfx/sfx_guard_deflect_01.mp3', charge: 'sfx/sfx_r41_culture_pulse.mp3',
    ko: 'sfx/sfx_boss_general_death_01.mp3', win: 'sfx/mission_clear_gong.wav', revive: 'sfx/sfx_r41_relic_manifest.mp3'
  };
  var CHO = '①②③④';

  /* ── 설정(이 기기) ── */
  var PREF = { sound: 'shinsi_study_sound', timer: 'shinsi_study_battle_timer' };
  function pref(k, def) { try { var v = localStorage.getItem(PREF[k]); return v == null ? def : v === '1'; } catch (e) { return def; } }
  function setPref(k, on) { try { localStorage.setItem(PREF[k], on ? '1' : '0'); } catch (e) {} }

  /* ── 효과음 ── */
  var sound = {
    cache: {},
    play: function (k, vol) {
      if (!pref('sound', true) || !SFX[k]) return;
      try {
        var base = sound.cache[k] || (sound.cache[k] = new Audio(A + SFX[k]));
        var a = base.cloneNode();
        a.volume = vol == null ? 0.7 : vol;
        var p = a.play(); if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    },
    preload: function () {
      if (!pref('sound', true)) return;
      Object.keys(SFX).forEach(function (k) { if (!sound.cache[k]) { var a = new Audio(A + SFX[k]); a.preload = 'auto'; sound.cache[k] = a; } });
    }
  };

  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* ── 문제 고르기: 처음 보는 문제 → 아직 못 맞힌 문제 → 오답 1개 섞기 → 나머지 무작위 ── */
  function pickList(key) {
    var wq = SS.store.wrongQueue().filter(function (x) { return SS.data.qById[x.qid]; });
    if (key === 'review') return wq.slice(0, RULES.questions).map(function (x) { return SS.data.qById[x.qid]; });
    var u = SS.data.unitById[key];
    if (!u) return [];
    var rec = (SS.store.progress().units[key] || { q: {} }).q;
    var inQ = {}; wq.forEach(function (x) { inQ[x.qid] = true; });
    var fresh = [], unsolved = [], wrong = [], rest = [];
    u.questions.forEach(function (q) {
      var r = rec[q.qid];
      if (inQ[q.qid]) wrong.push(q);
      else if (!r) fresh.push(q);
      else if (!r.solved || !(r.pts > 0)) unsolved.push(q);
      else rest.push(q);
    });
    var pick = fresh.concat(unsolved, SS.engine.shuffle(rest)).slice(0, RULES.questions);
    if (wrong.length) {
      if (pick.length >= RULES.questions) pick[Math.min(2, pick.length - 1)] = wrong[0];
      else pick = pick.concat(wrong).slice(0, RULES.questions);
    }
    return pick.map(function (q) { return { unitId: key, q: q }; });
  }

  var run = null;
  var kit = function () { return SS.ui; };

  function start(key) {
    stopTimer();
    var list = pickList(key);
    if (!list.length) { kit().toast(key === 'review' ? '오답 노트가 비었어요. 멋져!' : '풀 문제가 없어요', 'ok'); return kit().go(key === 'review' ? 'home' : 'unit/' + key); }
    var unitId = key === 'review' ? list[0].unitId : key;
    var cast = CAST[unitId] || CAST.unit_01;
    run = {
      key: key, unitId: unitId, cast: cast, list: list, i: 0, st: null,
      hearts: RULES.hearts, foeHp: RULES.foeHp, combo: 0, maxCombo: 0, firstOk: 0, points: 0,
      ko: false, revived: false, down: false, over: false, openVid: null, opt: null, tLeft: 0, timer: null, dom: {}
    };
    sound.preload();
    [cast.hero.idle, cast.hero.hit, cast.foe.idle, cast.foe.atk, cast.foe.hit, FX.slash, FX.big, FX.spark].concat(cast.hero.atk)
      .forEach(function (p) { if (p) { var im = new Image(); im.src = A + p; } });
    SS.emit('battle:start', { key: key, unitId: unitId, count: list.length });
    renderShell();
    beginQuestion();
  }

  function beginQuestion() {
    var it = run.list[run.i];
    run.st = SS.engine.startQuestion(it.unitId, it.q, run.key === 'review' ? 'review' : 'normal');
    run.openVid = run.st.targets[0] || null;
    run.opt = null;
    if (run.st.phase === 'quiz') startTimer();
    updateHud();
    renderPanel();
  }

  /* ── 화면 뼈대: 전장(고정) + 문제판 ── */
  function renderShell() {
    var K = kit();
    var s = K.screen('battle');
    var back = run.key === 'review' ? 'home' : 'unit/' + run.key;
    var soundBtn = h('button.snd', { 'aria-label': '소리 켜기/끄기', 'data-testid': 'battle-sound', onclick: function () {
      var on = !pref('sound', true); setPref('sound', on); soundBtn.textContent = on ? '🔊' : '🔇'; if (on) sound.preload();
    } }, pref('sound', true) ? '🔊' : '🔇');
    var title = h('h1');
    var top = K.topbar('', back, h('span.tb-extra', soundBtn, K.talismanBadge()));
    top.replaceChild(title, top.querySelector('h1'));
    s.appendChild(top);

    var d = run.dom = { title: title };
    var heroImg = d.heroImg = img(run.cast.hero.idle, 'hero-spr');
    var foeImg = d.foeImg = img(run.cast.foe.idle, 'foe-spr');
    d.hearts = h('div.hearts');
    d.hpFill = h('i');
    d.hpNum = h('small');
    d.combo = h('div.combo');
    d.fx = h('div.fx');
    d.charge = h('div.charge', h('i'));
    var arena = d.arena = h('section.arena', { 'data-testid': 'battle-arena' },
      h('div.side.me', d.hearts, h('div.spr-box', heroImg, d.charge)),
      d.combo,
      h('div.side.foe', h('div.foe-name', h('b', run.cast.foe.name), d.hpNum), h('div.hp', d.hpFill), h('div.spr-box', foeImg)),
      d.fx);
    d.timer = h('div.timer', h('i'));
    d.panel = h('section.bpanel', { 'data-testid': 'battle-panel' });
    s.appendChild(h('div.battle-grid', h('div.stage', arena, d.timer), d.panel));
  }

  function img(p, cls) {
    var el = h('img.' + cls, { src: A + p, alt: '', draggable: 'false' });
    el.onerror = function () { el.style.visibility = 'hidden'; };
    return el;
  }

  function updateHud() {
    var d = run.dom;
    if (!d.title) return;
    var u = SS.data.unitById[run.unitId];
    d.title.textContent = (run.key === 'review' ? '오답 전투' : u.meta.unit_number + '단원 전투') + ' · ' + Math.min(run.i + 1, run.list.length) + ' / ' + run.list.length;
    SS.clear(d.hearts);
    for (var k = 0; k < Math.max(RULES.hearts, run.hearts); k++) {
      var on = k < run.hearts;
      var hi = h('img.heart' + (on ? '' : '.off'), { src: A + HEART, alt: on ? '♥' : '♡' });
      d.hearts.appendChild(hi);
    }
    var pct = Math.max(0, run.foeHp) * 100 / RULES.foeHp;
    d.hpFill.style.width = pct + '%';
    d.hpNum.textContent = Math.max(0, run.foeHp) + ' / ' + RULES.foeHp;
    d.combo.textContent = run.combo >= 2 ? '콤보 ×' + run.combo : '';
    d.combo.classList.toggle('on', run.combo >= 2);
    var st = run.st;
    var n = st ? st.targets.length : 0, got = st ? st.targets.filter(function (t) { return st.decoded[t]; }).length : 0;
    d.charge.firstChild.style.width = (n ? got * 100 / n : 100) + '%';
    d.charge.classList.toggle('full', !n || got === n);
  }

  /* ── 연출 ── */
  function pulse(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, ms || 600); }
  function floatText(text, cls, side) {
    var t = h('div.float.' + cls + '.' + side, text);
    run.dom.fx.appendChild(t);
    setTimeout(function () { t.remove(); }, 1100);
  }
  function heroAttack(dmg, big) {
    var d = run.dom, c = run.cast;
    var atk = c.hero.atk[Math.min(c.hero.atk.length - 1, Math.max(0, run.combo - 1)) % c.hero.atk.length];
    d.heroImg.src = A + atk;
    pulse(d.heroImg, 'lunge', 520);
    sound.play('slash');
    setTimeout(function () {
      var fx = h('img.slashfx' + (big ? '.big' : ''), { src: A + (big ? FX.big : FX.slash), alt: '' });
      var sp = h('img.spark', { src: A + FX.spark, alt: '' });
      d.fx.appendChild(fx); d.fx.appendChild(sp);
      setTimeout(function () { fx.remove(); sp.remove(); }, 650);
      if (c.foe.hit) d.foeImg.src = A + c.foe.hit;
      pulse(d.foeImg, 'hurt', 450);
      sound.play(big ? 'combo' : 'hit', 0.8);
      floatText('-' + dmg, 'dmg', 'foe');
      updateHud();
    }, 220);
    setTimeout(function () {
      if (!run || run.dom !== d) return;
      d.heroImg.src = A + c.hero.idle;
      if (run.ko) { if (!run.koShown) { run.koShown = true; d.foeImg.classList.add('ko'); sound.play('ko', 0.8); floatText('격파!', 'ko', 'foe'); } }
      else d.foeImg.src = A + c.foe.idle;
    }, 650);
  }
  function foeAttack(label) {
    var d = run.dom, c = run.cast;
    d.foeImg.src = A + c.foe.atk;
    pulse(d.foeImg, 'lunge-l', 520);
    setTimeout(function () {
      d.heroImg.src = A + c.hero.hit;
      pulse(d.heroImg, 'hurt', 450);
      pulse(d.arena, 'shake', 380);
      sound.play('hurt');
      floatText(label || '♥ -1', 'ouch', 'me');
      updateHud();
    }, 200);
    setTimeout(function () { if (!run || run.dom !== d) return; d.heroImg.src = A + c.hero.idle; if (!run.ko) d.foeImg.src = A + c.foe.idle; }, 650);
  }

  /* ── 시간 제한(설정에서 켰을 때만) ── */
  function startTimer() {
    stopTimer();
    var bar = run.dom.timer;
    if (!pref('timer', false)) { bar.style.display = 'none'; return; }
    bar.style.display = '';
    run.tLeft = RULES.timerSec * 1000;
    var last = Date.now(), me = run;
    run.timer = setInterval(function () {
      if (run !== me || !bar.isConnected) { clearInterval(me.timer); return; }
      if (run.down || run.st.phase !== 'quiz') return;
      var t = Date.now(); run.tLeft -= t - last; last = t;
      bar.firstChild.style.width = Math.max(0, run.tLeft * 100 / (RULES.timerSec * 1000)) + '%';
      bar.classList.toggle('low', run.tLeft < 6000);
      if (run.tLeft <= 0) {
        run.tLeft = RULES.timerSec * 1000;
        loseHeart('시간 초과!');
        renderPanel();
      }
    }, 100);
  }
  function stopTimer() { if (run && run.timer) { clearInterval(run.timer); run.timer = null; } }

  function loseHeart(label) {
    run.hearts = Math.max(0, run.hearts - 1);
    run.combo = 0;
    foeAttack(label ? label + ' ♥ -1' : null);
    if (run.hearts === 0) run.down = true;
  }

  /* ── 문제판 ── */
  function renderPanel() {
    var p = run.dom.panel;
    SS.clear(p);
    if (run.over) return renderResult(p);
    var st = run.st, q = st.q;
    p.appendChild(h('div.bmeta',
      h('span.chip.d-' + q.difficulty, { easy: '쉬움', medium: '보통', hard: '어려움' }[q.difficulty] || q.difficulty),
      h('span.chip', st.phase === 'decode' ? '⚡ 기 모으기' : st.phase === 'quiz' ? '⚔ 공격!' : '결과'),
      run.key === 'review' ? h('span.chip', SS.data.unitById[st.unitId].meta.title) : null));

    if (st.phase === 'decode') {
      p.appendChild(h('p.bhelp', '빛나는 낱말을 눌러 뜻을 맞히면 기가 모여요'));
      p.appendChild(promptView(st, true));
      var box = h('div.picker');
      p.appendChild(box);
      if (run.openVid && !st.decoded[run.openVid]) picker(box, run.openVid);
    } else {
      p.appendChild(promptView(st, false));
      if (q.step1_decode.easy_translation) p.appendChild(h('details.bease', h('summary', '단비의 쉬운 풀이 보기'), h('p', q.step1_decode.easy_translation)));
      p.appendChild(h('h3.bq', q.step2_quiz.question));
      var grid = h('div.bchoices');
      q.step2_quiz.choices.forEach(function (c, i) {
        var cls = 'bchoice';
        if (st.quizWrong.indexOf(i) >= 0) cls += '.wrong';
        if (st.phase === 'result' && i === q.step2_quiz.answer_index) cls += '.right';
        grid.appendChild(h('button.' + cls, { 'data-i': i, disabled: st.phase !== 'quiz' || run.down || st.quizWrong.indexOf(i) >= 0, onclick: function () { onQuiz(i); } },
          h('span.no', CHO.charAt(i)), h('span', c)));
      });
      p.appendChild(grid);
      if (st.phase === 'quiz' && st.quizWrong.length) p.appendChild(h('div.bubble.hint', kit().danbi('sm'), h('p', h('b', '단비의 힌트 '), q.step2_quiz.danbi_hint)));
      if (st.phase === 'result') p.appendChild(feedback(st));
    }
    if (run.down) p.appendChild(downBox());
  }

  function promptView(st, live) {
    var pEl = h('p.prompt.bprompt' + (live ? '' : '.sm'));
    st.parts.forEach(function (part) {
      if (part.vid) {
        var done = !!st.decoded[part.vid];
        if (live) {
          pEl.appendChild(h('button.vword' + (done ? '.done' : '') + (run.openVid === part.vid && !done ? '.open' : ''), {
            'data-vid': part.vid, onclick: function () { if (!done) { run.openVid = part.vid; run.opt = null; renderPanel(); } }
          }, part.text, done ? h('span.tick', '✓') : null));
        } else {
          var v = SS.data.vocabById[part.vid];
          pEl.appendChild(h('span.vword.done', { title: v ? v.easy_meaning : '' }, clue(st, part)));
        }
      } else pEl.appendChild(live ? document.createTextNode(part.text) : clue(st, part));
    });
    return pEl;
  }
  function clue(st, part) {
    var frag = document.createDocumentFragment();
    if (!st.clues.length) { frag.appendChild(document.createTextNode(part.text)); return frag; }
    var buf = '', flag = null;
    function inClue(pos) { return st.clues.some(function (c) { return pos >= c.start && pos < c.end; }); }
    function flush() { if (buf) frag.appendChild(flag ? h('mark.clue', buf) : document.createTextNode(buf)); buf = ''; }
    for (var i = part.start; i < part.end; i++) { var f = inClue(i); if (flag !== null && f !== flag) flush(); flag = f; buf += part.text.charAt(i - part.start); }
    flush();
    return frag;
  }

  function picker(box, vid) {
    var v = SS.data.vocabById[vid];
    if (!v) return;
    if (!run.opt || run.opt.vid !== vid) run.opt = { vid: vid, opts: SS.engine.decodeOptions(run.st, vid), wrong: [] };
    var last = v.word.charCodeAt(v.word.length - 1) - 0xAC00;
    var josa = last >= 0 && last < 11172 ? (last % 28 ? '은' : '는') : '은(는)';
    box.appendChild(h('p.ask', '「', h('b', v.word), '」' + josa + ' 무슨 뜻?'));
    var g = h('div.opts.bopts');
    run.opt.opts.forEach(function (o, i) {
      var wrong = run.opt.wrong.indexOf(i) >= 0;
      g.appendChild(h('button.opt' + (wrong ? '.wrong' : ''), { 'data-correct': o.correct ? '1' : '0', disabled: wrong, onclick: function () { onDecode(vid, o, i, g); } }, o.text));
    });
    box.appendChild(g);
    if (run.opt.wrong.length && v.danbi_tip) box.appendChild(h('div.bubble.hint', kit().danbi('sm'), h('p', h('b', '단비의 귀띔 '), v.danbi_tip)));
  }

  function onDecode(vid, o, i, g) {
    var r = SS.engine.answerDecode(run.st, vid, o.correct);
    if (r.ignored) return;
    if (r.ok) {
      sound.play('charge', 0.55);
      pulse(run.dom.heroImg, 'glow', 700);
      run.opt = null;
      run.openVid = run.st.targets.filter(function (t) { return !run.st.decoded[t]; })[0] || null;
      if (r.complete) { floatText('기 충전!', 'charge', 'me'); startTimer(); }
    } else {
      sound.play('guard', 0.6);
      run.opt.wrong.push(i);
      pulse(g, 'shake', 380);
    }
    updateHud();
    renderPanel();
  }

  function onQuiz(i) {
    if (run.down) return;
    var r = SS.engine.answerQuiz(run.st, i);
    if (r.ignored) return;
    if (r.retry) {
      loseHeart();
    } else if (r.ok) {
      var dmg;
      if (r.first) { run.combo++; run.firstOk++; dmg = RULES.dmgFirst + RULES.comboBonus * (run.combo - 1); }
      else { run.combo = 0; dmg = RULES.dmgRetry; }
      run.maxCombo = Math.max(run.maxCombo, run.combo);
      run.foeHp -= dmg;
      run.lastDmg = dmg;
      if (run.foeHp <= 0 && !run.ko) run.ko = true;
      run.points += (r.result && r.result.points) || 0;
      heroAttack(dmg, run.combo >= 3 || run.ko);
    } else {
      loseHeart();
    }
    if (run.st.phase === 'result') stopTimer();
    SS.emit('battle:answer', { ok: !!r.ok, first: !!r.first, retry: !!r.retry, hearts: run.hearts, foeHp: run.foeHp, combo: run.combo });
    renderPanel();
    var me = run;
    setTimeout(function () {   /* 공격 연출을 본 뒤 해설 · 힌트가 보이게 */
      if (run !== me) return;
      var el = me.dom.panel.querySelector('.bfeed, .bdown, .bubble.hint');
      if (el && el.getBoundingClientRect().bottom > window.innerHeight) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 750);
  }

  function feedback(st) {
    var r = st.result, q = st.q;
    var last = run.i >= run.list.length - 1;
    var head = r.ok
      ? (r.first ? '정답! ' + (run.combo >= 2 ? '콤보 ×' + run.combo + ' · ' : '') + run.lastDmg + ' 피해' : '정답! 끝까지 해냈어 · ' + run.lastDmg + ' 피해')
      : '아쉬워! 정답은 ' + CHO.charAt(q.step2_quiz.answer_index) + '번';
    return h('div.bfeed.' + (r.ok ? 'ok' : 'no'), { 'data-testid': 'battle-feedback' },
      h('b.fhead', head),
      r.points ? h('span.gain', ' +' + r.points + '점') : null,
      h('p.explain', q.step2_quiz.explanation),
      !r.first ? h('small.note', '오답 노트에 담았어요') : null,
      run.down ? null : h('div.nav-row', h('button.cta', { 'data-testid': 'battle-next', onclick: next }, last ? '결과 보기' : '다음 문제 ›')));
  }

  function downBox() {
    var have = SS.talisman.get();
    var canRevive = !run.revived && have >= 1;
    return h('div.bdown', { 'data-testid': 'battle-down' },
      h('b', '쓰러졌다…!'),
      h('p', canRevive ? '단비의 부활 부적을 쓰면 다시 일어날 수 있어요.' : run.revived ? '부활은 한 판에 한 번만 할 수 있어요.' : '부활 부적이 없어요. 문제를 맞혀서 모아 보자!'),
      h('div.nav-row',
        canRevive ? h('button.cta', { 'data-testid': 'battle-revive', onclick: revive }, '부적 1장으로 일어나기 (보유 ' + have + ')') : null,
        h('button.cta.ghost', { 'data-testid': 'battle-giveup', onclick: function () { finish(true); } }, '결과 보기')));
  }

  function revive() {
    if (!SS.talisman.spend(1, 'study-battle-revive')) return renderPanel();
    run.revived = true; run.down = false; run.hearts = RULES.reviveHearts;
    sound.play('revive', 0.7);
    pulse(run.dom.heroImg, 'glow', 900);
    floatText('부활!', 'charge', 'me');
    if (run.st.phase === 'quiz') run.tLeft = RULES.timerSec * 1000;
    updateHud();
    renderPanel();
  }

  function next() {
    if (run.i >= run.list.length - 1) return finish(false);
    run.i++;
    beginQuestion();
    var top = run.dom.panel.getBoundingClientRect().top;
    if (top < 0) run.dom.panel.scrollIntoView({ block: 'start' });
  }

  /* ── 결과 ── */
  function finish(defeated) {
    stopTimer();
    run.over = true; run.down = false;
    var solved = defeated ? run.i : run.list.length;
    var s1 = !defeated, s2 = s1 && run.ko, s3 = s1 && run.firstOk === run.list.length;
    run.stars = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0);
    run.starFlags = [s1, s2, s3];
    run.reward = 0;
    if (run.stars === 3) {
      var p = SS.store.progress();
      var day = today(), rec = p.stats.battleStar || { day: day, n: 0 };
      if (rec.day !== day) rec = { day: day, n: 0 };
      if (rec.n < RULES.starTalismanDailyCap) {
        rec.n++; p.stats.battleStar = rec; SS.store.saveProgress(p);
        SS.talisman.grant(RULES.starTalisman, 'study-battle-3star');
        run.reward = RULES.starTalisman;
      }
    }
    sound.play(run.stars ? 'win' : 'hurt', 0.6);
    SS.emit('battle:end', { key: run.key, unitId: run.unitId, stars: run.stars, firstOk: run.firstOk, count: run.list.length, solved: solved, maxCombo: run.maxCombo, points: run.points, ko: run.ko, defeated: defeated, reward: run.reward });
    updateHud();
    renderPanel();
    run.dom.panel.scrollIntoView({ block: 'start' });
  }

  function renderResult(p) {
    var K = kit();
    var wq = SS.store.wrongQueue().filter(function (x) { return SS.data.qById[x.qid]; }).length;
    var names = ['끝까지 버티기', '적 쓰러뜨리기', '한 번도 안 틀리기'];
    var title = run.stars === 3 ? '완벽한 승리!' : run.ko ? '승리!' : run.stars ? '잘 버텼어!' : '다음엔 꼭 이기자!';
    p.appendChild(h('div.bresult', { 'data-testid': 'battle-result', 'data-stars': run.stars },
      h('h2', title),
      h('div.stars', [0, 1, 2].map(function (k) { return h('span.star' + (run.starFlags[k] ? '.on' : ''), '★'); })),
      h('ul.star-list', names.map(function (n, k) { return h('li' + (run.starFlags[k] ? '.on' : ''), (run.starFlags[k] ? '★ ' : '☆ ') + n); })),
      h('p.bsum', '첫 시도 정답 ' + run.firstOk + ' / ' + run.list.length + ' · 최대 콤보 ' + run.maxCombo + (run.points ? ' · +' + run.points + '점' : '')),
      run.reward ? h('p.gain', '★★★ 보상 — 단비의 부활 부적 +' + run.reward) : run.stars === 3 ? h('p.note', '오늘 별 보상은 다 받았어요 (하루 ' + RULES.starTalismanDailyCap + '번)') : h('p.note', '별 3개면 부활 부적 +' + RULES.starTalisman + ' (하루 ' + RULES.starTalismanDailyCap + '번)'),
      h('div.nav-row.wrap',
        h('button.cta', { 'data-testid': 'battle-again', onclick: function () { start(run.key); } }, run.key === 'review' ? '오답 전투 한 번 더' : '다음 5문제 ⚔'),
        run.key !== 'review' && wq ? h('button.cta.ghost', { onclick: function () { K.go('battle/review'); } }, '오답 전투 (' + wq + ')') : null,
        h('button.cta.ghost', { onclick: function () { K.go(run.key === 'review' ? 'home' : 'unit/' + run.key); } }, run.key === 'review' ? '홈으로' : '단원으로'))));
  }

  SS.battle = {
    RULES: RULES, CAST: CAST,
    view: function (key) { start(key || 'review'); },
    pref: pref, setPref: setPref,
    _run: function () { return run; },
    _pick: pickList
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
