/* 신시 학습 모드 — 미니 퍼즐 3종 (등록식 인터페이스)
 * 새 퍼즐은 SS.puzzles.register({ id, title, desc, available(pool), mount(el, ctx) }) 하나로 붙는다.
 * ctx = { pool:{ vocab:[...], questions:[{ q, unitId }] }, rng, done({ score, max, misses, perfect }) }
 * done 을 부르면 화면 쪽이 'puzzle:result' 이벤트를 낸다(보상은 rewards.js 가 처리). */
(function (SS) {
  'use strict';
  var h = SS.h;
  var list = [];

  function register(def) {
    ['id', 'title', 'mount'].forEach(function (k) { if (!def[k]) throw new Error('puzzle.' + k + ' 필요'); });
    list = list.filter(function (p) { return p.id !== def.id; }).concat([def]);
  }

  function makePool(unitIds) {
    var units = SS.data.units.filter(function (u) { return !unitIds || unitIds.indexOf(u.id) >= 0; });
    var vocab = [], questions = [];
    units.forEach(function (u) {
      u.vocab.forEach(function (v) { vocab.push(SS.data.vocabById[v.vid]); });
      u.questions.forEach(function (q) { questions.push({ q: q, unitId: u.id }); });
    });
    return { vocab: vocab, questions: questions, unitIds: units.map(function (u) { return u.id; }) };
  }

  /* 미해독 어휘를 먼저, 나머지는 섞어서 */
  function pickVocab(pool, n, rng, filter) {
    var m = SS.store.vocab();
    var cand = pool.vocab.filter(filter || function () { return true; });
    var weak = SS.engine.shuffle(cand.filter(function (v) { return (m[v.vid] || {}).state === 'undecoded'; }), rng);
    var rest = SS.engine.shuffle(cand.filter(function (v) { return (m[v.vid] || {}).state !== 'undecoded'; }), rng);
    return weak.concat(rest).slice(0, n);
  }

  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  /* ① 먹빛 짝맞추기 — word ↔ easy_meaning */
  register({
    id: 'ink_match', title: '먹빛 짝맞추기', icon: '墨',
    desc: '낱말과 뜻을 짝지어 먹물을 걷어 내세요.',
    available: function (pool) { return pool.vocab.length >= 4; },
    mount: function (el, ctx) {
      var picks = pickVocab(ctx.pool, 4, ctx.rng);
      var misses = 0, found = 0, sel = null, bad = {};   // bad: 한 번이라도 잘못 짝지은 낱말 → 익힘으로 안 올린다
      var words = SS.engine.shuffle(picks, ctx.rng), means = SS.engine.shuffle(picks, ctx.rng);
      var colL = h('div.pz-col'), colR = h('div.pz-col');
      function pick(btn, side, v) {
        if (btn.classList.contains('done')) return;
        if (!sel || sel.side === side) {
          if (sel) sel.btn.classList.remove('sel');
          sel = { btn: btn, side: side, v: v }; btn.classList.add('sel'); return;
        }
        if (sel.v.vid === v.vid) {
          [sel.btn, btn].forEach(function (b) { b.classList.remove('sel'); b.classList.add('done'); b.disabled = true; });
          SS.engine.markVocab(v.vid, true, !bad[v.vid]);
          found++;
          if (found === picks.length) setTimeout(function () { if (!el.isConnected) return; ctx.done({ score: found, max: picks.length, misses: misses, perfect: misses === 0 }); }, 450);
        } else {
          misses++; bad[v.vid] = bad[sel.v.vid] = 1; shake(btn); shake(sel.btn); sel.btn.classList.remove('sel');
        }
        sel = null;
      }
      words.forEach(function (v) { var b = h('button.pz-tile.word', { 'data-vid': v.vid }, v.word); b.onclick = function () { pick(b, 'L', v); }; colL.appendChild(b); });
      means.forEach(function (v) { var b = h('button.pz-tile.mean', { 'data-vid': v.vid }, v.easy_meaning); b.onclick = function () { pick(b, 'R', v); }; colR.appendChild(b); });
      el.appendChild(h('div.pz-match', colL, colR));
    }
  });

  /* ② 사료 단서 짚기 — clue_highlight_phrases 영역 터치 판정 */
  register({
    id: 'clue_tap', title: '사료 단서 짚기', icon: '證',
    desc: '사료 속에서 정답의 단서가 되는 말을 찾아 눌러 보세요.',
    available: function (pool) { return pool.questions.length > 0; },
    mount: function (el, ctx) {
      var MAX_MISS = 3;
      var prog = (SS.store.progress().units || {});
      var seen = ctx.pool.questions.filter(function (x) { return ((prog[x.unitId] || { q: {} }).q[x.q.qid]); });
      var cand = SS.engine.shuffle(seen.length >= 3 ? seen : ctx.pool.questions, ctx.rng), src, r, clues = [];
      for (var ci = 0; ci < cand.length && !clues.length; ci++) {   // 단서 구절이 하나도 안 잡히는 문항은 건너뛴다(깰 수 없는 판 방지)
        src = cand[ci]; r = SS.data.renderPrompt(src.q.step1_decode.prompt_context);
        clues = SS.data.clueSpans(r.text, src.q.step1_decode.clue_highlight_phrases || []);
      }
      var got = {}, misses = 0, ended = false;
      var box = h('p.pz-clue-text');
      var tokens = [];
      var re = /\S+/g, m, last = 0;
      while ((m = re.exec(r.text))) {
        if (m.index > last) box.appendChild(document.createTextNode(r.text.slice(last, m.index)));
        var t = { start: m.index, end: m.index + m[0].length };
        t.hits = clues.map(function (c, i) { return (t.start < c.end && t.end > c.start) ? i : -1; }).filter(function (i) { return i >= 0; });
        t.el = h('span.pz-tok', m[0]);
        (function (tk) { tk.el.onclick = function () { tap(tk); }; })(t);
        box.appendChild(t.el); tokens.push(t);
        last = t.end;
      }
      var status = h('div.pz-status');
      function paint() {
        tokens.forEach(function (t) { if (t.hits.some(function (i) { return got[i]; })) t.el.classList.add('found'); });
        status.textContent = '찾은 단서 ' + Object.keys(got).length + ' / ' + clues.length + '  ·  남은 기회 ' + (MAX_MISS - misses);
      }
      function finish() {
        if (ended) return; ended = true;
        tokens.forEach(function (t) { if (t.hits.length && !t.el.classList.contains('found')) t.el.classList.add('missed'); });
        var n = Object.keys(got).length;
        setTimeout(function () { if (!el.isConnected) return; ctx.done({ score: n, max: clues.length, misses: misses, perfect: misses === 0 && n === clues.length }); }, 900);
      }
      function tap(t) {
        if (ended || t.el.classList.contains('found')) return;
        if (t.hits.length) { t.hits.forEach(function (i) { got[i] = true; }); paint(); if (Object.keys(got).length === clues.length) finish(); }
        else { misses++; t.el.classList.add('miss'); shake(t.el); paint(); if (misses >= MAX_MISS) finish(); }
      }
      paint();
      el.appendChild(h('div.pz-clue', h('div.pz-q', '문제: ' + src.q.step2_quiz.question), box, status));
    }
  });

  /* ③ 한자 어원 조립 — puzzle_hanja_eligible 의 hanja_breakdown 타일 조합 */
  register({
    id: 'hanja_build', title: '한자 어원 조립', icon: '字',
    desc: '뜻과 소리를 보고 한자 타일을 차례대로 맞춰 보세요.',
    available: function (pool) { return pool.vocab.filter(function (v) { return v.puzzle_hanja_eligible; }).length >= 3; },
    mount: function (el, ctx) {
      var ROUNDS = 3;
      var eligible = function (v) { return v.puzzle_hanja_eligible && v.hanja_breakdown && v.hanja_breakdown.length >= 2; };
      var words = pickVocab(ctx.pool, ROUNDS, ctx.rng, eligible);
      var allChars = [];
      ctx.pool.vocab.filter(eligible).forEach(function (v) { v.hanja_breakdown.forEach(function (c) { allChars.push(c); }); });
      var round = 0, misses = 0, solved = 0;
      var stage = h('div.pz-hanja');
      el.appendChild(stage);
      function next() {
        SS.clear(stage);
        if (round >= words.length) { ctx.done({ score: solved, max: words.length, misses: misses, perfect: misses === 0 }); return; }
        var v = words[round], need = v.hanja_breakdown, pos = 0, roundMiss = 0;
        var mine = need.map(function (c) { return c.char; });
        var decoys = SS.engine.shuffle(allChars.filter(function (c) { return mine.indexOf(c.char) < 0; }), ctx.rng)
          .filter(function (c, i, a) { return a.findIndex(function (x) { return x.char === c.char; }) === i; }).slice(0, 2);
        var tiles = SS.engine.shuffle(need.concat(decoys), ctx.rng);
        var slots = need.map(function () { return h('span.pz-slot', '?'); });
        stage.appendChild(h('div.pz-hj-head', h('span.pz-round', (round + 1) + ' / ' + words.length), h('b.pz-hj-word', v.word)));
        stage.appendChild(h('p.pz-hj-mean', v.easy_meaning));
        stage.appendChild(h('div.pz-slots', slots));
        var tray = h('div.pz-tray');
        tiles.forEach(function (c) {
          var b = h('button.pz-hj-tile', { 'data-char': c.char }, h('b', c.char), h('small', c.hun_eum));
          b.onclick = function () {
            if (b.disabled) return;
            if (c.char === need[pos].char) {
              slots[pos].textContent = c.char; slots[pos].classList.add('on');
              b.disabled = true; b.classList.add('used'); pos++;
              if (pos === need.length) {
                solved++;
                SS.engine.markVocab(v.vid, true, roundMiss === 0);
                stage.appendChild(h('p.pz-hj-done', v.hanja + ' — ' + need.map(function (x) { return x.hun_eum; }).join(' · ')));
                round++;
                setTimeout(function () { if (el.isConnected) next(); }, 1100);   // 떠난 화면에서 다음 판 · 결과가 뒤늦게 뜨지 않게
              }
            } else { misses++; roundMiss++; shake(b); }
          };
          tray.appendChild(b);
        });
        stage.appendChild(tray);
      }
      next();
    }
  });

  SS.puzzles = {
    register: register,
    list: function () { return list.slice(); },
    get: function (id) { return list.filter(function (p) { return p.id === id; })[0] || null; },
    makePool: makePool
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
