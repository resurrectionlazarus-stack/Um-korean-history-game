/* 신시 학습 모드 — 핵심 학습 엔진 (화면과 분리된 순수 로직)
 * 한 문항 = (선택) 낱말 뜻 보기 → 퀴즈 → 결과. st.maxTries 로 기회 수를 정한다(한 판 = 1번).
 * 이벤트 버스(SS.on / SS.emit)로 보상 · 퍼즐 · 본편 연동 모듈이 끼어든다. */
(function (SS) {
  'use strict';

  /* ── 이벤트 버스 ── */
  var handlers = {};
  SS.on = function (evt, fn) { (handlers[evt] = handlers[evt] || []).push(fn); return function () { SS.off(evt, fn); }; };
  SS.off = function (evt, fn) { handlers[evt] = (handlers[evt] || []).filter(function (f) { return f !== fn; }); };
  SS.emit = function (evt, payload) {
    (handlers[evt] || []).slice().forEach(function (fn) {
      try { fn(payload); } catch (e) { console.error('[study] 이벤트 처리 오류 ' + evt, e); }
    });
    (handlers['*'] || []).slice().forEach(function (fn) { try { fn(evt, payload); } catch (e) {} });
  };

  function shuffle(a, rng) {
    a = a.slice(); rng = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function now() { return Date.now(); }

  /* ── 기록 갱신 ── */
  function unitRec(p, unitId) { return p.units[unitId] = p.units[unitId] || { q: {}, last: null }; }

  function markVocab(vid, ok, firstTry) {
    var all = SS.store.vocab();
    var r = all[vid] || { state: 'undecoded', right: 0, wrong: 0, at: 0 };
    if (ok) { r.right++; if (firstTry) r.state = 'decoded'; }
    else { r.wrong++; r.state = 'undecoded'; }
    r.at = now();
    all[vid] = r;
    SS.store.saveVocab(all);
    return r;
  }

  function queueAdd(qid, unitId) {
    var q = SS.store.wrongQueue();
    var hit = q.filter(function (x) { return x.qid === qid; })[0];
    if (hit) { hit.misses = (hit.misses || 1) + 1; hit.at = now(); }
    else q.push({ qid: qid, unit: unitId, misses: 1, at: now() });
    SS.store.saveWrongQueue(q);
  }
  function queueRemove(qid) {
    var q = SS.store.wrongQueue();
    var n = q.filter(function (x) { return x.qid !== qid; });
    if (n.length !== q.length) SS.store.saveWrongQueue(n);
    return n.length !== q.length;
  }

  /* ── 문항 상태 ── */
  function startQuestion(unitId, q, mode) {
    var r = SS.data.renderPrompt(q.step1_decode.prompt_context);
    var targets = q.step1_decode.target_vocab_ids.slice();
    var st = {
      unitId: unitId, q: q, mode: mode || 'normal',
      parts: r.parts, text: r.text,
      clues: SS.data.clueSpans(r.text, q.step1_decode.clue_highlight_phrases),
      targets: targets,
      decoded: {},          // vid → true
      decodeMiss: {},       // vid → 오답 수
      phase: targets.length ? 'decode' : 'quiz',
      quizTries: 0,
      quizWrong: [],        // 틀린 보기 index
      result: null,         // { ok, first, points }
      startedAt: now()
    };
    SS.emit('question:start', { unitId: unitId, q: q, mode: st.mode });
    return st;
  }

  /* 뜻 보기: 정답 1 + 오답 뜻들을 섞는다. 이미 틀린 보기는 빼지 않고 UI 가 흐리게 처리. */
  function decodeOptions(st, vid, rng) {
    var v = SS.data.vocabById[vid];
    if (!v) return [];
    var opts = [{ text: v.easy_meaning, correct: true }].concat(
      (v.distractor_meanings || []).map(function (t) { return { text: t, correct: false }; }));
    return shuffle(opts, rng);
  }

  function answerDecode(st, vid, correct) {
    if (st.phase !== 'decode' || st.decoded[vid]) return { ok: false, ignored: true };
    var first = !st.decodeMiss[vid];
    if (correct) {
      st.decoded[vid] = true;
      markVocab(vid, true, first);
      SS.emit('decode:right', { st: st, vid: vid, first: first });
      if (st.targets.every(function (t) { return st.decoded[t]; })) {
        st.phase = 'quiz';
        SS.emit('decode:complete', { st: st });
      }
      return { ok: true, first: first, complete: st.phase === 'quiz' };
    }
    st.decodeMiss[vid] = (st.decodeMiss[vid] || 0) + 1;
    markVocab(vid, false, false);
    SS.emit('decode:wrong', { st: st, vid: vid });
    return { ok: false };
  }

  /* 2단 퀴즈: 첫 오답 → 힌트 + 한 번 더 / 두 번째 오답 → 정답 공개. 점수는 첫 시도 정답만. */
  var MAX_QUIZ_TRIES = 2;
  function answerQuiz(st, idx) {
    if (st.phase !== 'quiz' || st.quizWrong.indexOf(idx) >= 0) return { ignored: true };
    st.quizTries++;
    var ok = idx === st.q.step2_quiz.answer_index;
    var first = st.quizTries === 1;
    SS.emit('quiz:answer', { st: st, index: idx, ok: ok, first: first });
    if (!ok) {
      st.quizWrong.push(idx);
      if (first) queueAdd(st.q.qid, st.unitId);
      if (st.quizTries < (st.maxTries || MAX_QUIZ_TRIES)) return { ok: false, hint: st.q.step2_quiz.danbi_hint, retry: true };
    }
    resolve(st, ok, ok && first);
    return { ok: ok, first: first, retry: false, result: st.result };
  }

  function resolve(st, ok, firstOk) {
    st.phase = 'result';
    var p = SS.store.progress();
    var u = unitRec(p, st.unitId);
    var rec = u.q[st.q.qid] || { solved: false, first: null, pts: 0, tries: 0, at: 0 };
    var gained = 0;
    rec.tries++;
    if (rec.first === null) rec.first = firstOk;           // 처음 만난 결과는 그대로 남긴다
    if (ok) rec.solved = true;
    if (firstOk && rec.pts === 0) {                         // 점수는 문항당 한 번만(복습으로 만회 가능)
      rec.pts = st.q.points || 0;
      gained = rec.pts;
      p.stats.firstTry = (p.stats.firstTry || 0) + 1;
    }
    rec.at = now();
    u.q[st.q.qid] = rec;
    u.last = st.q.qid;
    SS.store.saveProgress(p);

    var dequeued = firstOk ? queueRemove(st.q.qid) : false;
    st.result = { ok: ok, first: firstOk, points: gained, dequeued: dequeued };
    SS.emit('question:resolved', { unitId: st.unitId, q: st.q, ok: ok, first: firstOk, points: gained, mode: st.mode });

    var s = unitSummary(st.unitId);
    if (s.solved === s.total && !u.clearedAt) {
      p = SS.store.progress(); unitRec(p, st.unitId).clearedAt = now(); SS.store.saveProgress(p);
      SS.emit('unit:cleared', { unitId: st.unitId, summary: s });
    }
  }

  /* ── 요약 · 세션 ── */
  function unitSummary(unitId) {
    var u = SS.data.unitById[unitId];
    var rec = (SS.store.progress().units[unitId] || { q: {} }).q;
    var s = { total: u.questions.length, solved: 0, firstOk: 0, attempted: 0, points: 0, maxPoints: u.totalPoints, last: null };
    u.questions.forEach(function (q) {
      var r = rec[q.qid];
      if (!r) return;
      s.attempted++;
      if (r.solved) s.solved++;
      if (r.pts > 0) { s.firstOk++; s.points += r.pts; }
    });
    s.last = (SS.store.progress().units[unitId] || {}).last || null;
    return s;
  }

  function questionStatus(unitId, qid) {
    var r = ((SS.store.progress().units[unitId] || { q: {} }).q)[qid];
    var inQ = SS.store.wrongQueue().some(function (x) { return x.qid === qid; });
    if (!r) return inQ ? 'wrong' : 'new';
    if (inQ) return 'wrong';
    if (r.pts > 0) return 'gold';
    return r.solved ? 'solved' : 'wrong';
  }

  /* 이어 풀기: 마지막으로 푼 문항 다음의 미해결 문항부터. 모두 풀었으면 처음. */
  function nextIndex(unitId) {
    var u = SS.data.unitById[unitId];
    var rec = (SS.store.progress().units[unitId] || { q: {} }).q;
    for (var i = 0; i < u.questions.length; i++) if (!rec[u.questions[i].qid]) return i;
    for (i = 0; i < u.questions.length; i++) if (!(rec[u.questions[i].qid] || {}).solved) return i;
    return 0;
  }

  /* 세션 = 풀 문항 목록. mode 'normal' (단원 순서) | 'review' (오답 큐) */
  function createSession(mode, opts) {
    opts = opts || {};
    var list;
    if (mode === 'review') {
      list = SS.store.wrongQueue()
        .filter(function (x) { return SS.data.qById[x.qid] && (!opts.unitId || x.unit === opts.unitId); })
        .map(function (x) { return { unitId: SS.data.qById[x.qid].unitId, qid: x.qid }; });
    } else {
      var u = SS.data.unitById[opts.unitId];
      list = u.questions.map(function (q) { return { unitId: u.id, qid: q.qid }; });
    }
    var start = opts.start != null ? opts.start : (mode === 'review' ? 0 : nextIndex(opts.unitId));
    return { mode: mode, unitId: opts.unitId || null, list: list, idx: Math.min(start, Math.max(0, list.length - 1)) };
  }
  function sessionCurrent(sess) {
    var it = sess.list[sess.idx];
    return it ? SS.data.qById[it.qid] : null;
  }

  SS.engine = {
    shuffle: shuffle,
    startQuestion: startQuestion,
    decodeOptions: decodeOptions,
    answerDecode: answerDecode,
    answerQuiz: answerQuiz,
    unitSummary: unitSummary,
    questionStatus: questionStatus,
    nextIndex: nextIndex,
    createSession: createSession,
    sessionCurrent: sessionCurrent,
    markVocab: markVocab,
    MAX_QUIZ_TRIES: MAX_QUIZ_TRIES
  };
})(window.ShinsiStudy = window.ShinsiStudy || {});
