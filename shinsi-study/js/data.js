/* 신시 학습 모드 — v2.0 JSON 로더 · 파서 · 무결성 검사
 * data/study/manifest.json 의 units 목록을 읽어 unit_XX.json 을 순서대로 불러온다.
 * 새 단원은 파일을 넣고 manifest 에 이름만 더하면 된다. */
(function (SS) {
  'use strict';

  var MARK = /\[\[(V\d+)\]\]/g;
  var D = {
    units: [],          // [{ id, meta, disclaimer, vocab:[...], questions:[...] }]
    unitById: {},
    vocabById: {},      // 전 단원 통합(vid 는 단원 사이에서 겹치지 않는다)
    qById: {},          // qid → { q, unitId }
    warnings: [],
    disclaimer: ''
  };

  function warn(msg) { D.warnings.push(msg); console.warn('[study:data] ' + msg); }

  /* prompt_context 를 조각으로 나눈다: [{ text, vid|null }] + 치환된 전체 문자열 */
  function renderPrompt(raw) {
    var parts = [], last = 0, m, text = '';
    MARK.lastIndex = 0;
    while ((m = MARK.exec(raw))) {
      if (m.index > last) parts.push({ text: raw.slice(last, m.index), vid: null });
      var v = D.vocabById[m[1]];
      parts.push({ text: v ? v.word : m[1], vid: m[1] });
      last = m.index + m[0].length;
    }
    if (last < raw.length) parts.push({ text: raw.slice(last), vid: null });
    var pos = 0;
    parts.forEach(function (p) { p.start = pos; pos += p.text.length; text += p.text; p.end = pos; });
    return { parts: parts, text: text };
  }

  /* 단서 구절의 [시작, 끝) 범위. 못 찾으면 null(검사에서 경고). */
  function clueSpans(text, clues) {
    return (clues || []).map(function (c) {
      var i = text.indexOf(c);
      return i < 0 ? null : { start: i, end: i + c.length, phrase: c };
    }).filter(Boolean);
  }

  function checkUnit(u) {
    var seen = {};
    u.questions.forEach(function (q) {
      var s1 = q.step1_decode || {}, s2 = q.step2_quiz || {};
      var found = [];
      String(s1.prompt_context || '').replace(MARK, function (_, vid) { found.push(vid); return _; });
      var tv = s1.target_vocab_ids || [];
      if (found.length !== tv.length || found.some(function (v) { return tv.indexOf(v) < 0; }))
        warn(q.qid + ': 마커 ' + found.join(',') + ' ≠ target ' + tv.join(','));
      tv.forEach(function (v) { if (!D.vocabById[v]) warn(q.qid + ': 모르는 어휘 ' + v); });
      if (tv.length < 1 || tv.length > 3) warn(q.qid + ': target_vocab_ids ' + tv.length + '개(UX 상한 1~3)');
      if (MARK.test(s1.easy_translation || '')) warn(q.qid + ': easy_translation 마커 유출');
      MARK.lastIndex = 0;
      var r = renderPrompt(s1.prompt_context || '');
      (s1.clue_highlight_phrases || []).forEach(function (c) {
        if (r.text.indexOf(c) < 0) warn(q.qid + ': 단서 구절 불일치 「' + c + '」');
      });
      if (!Array.isArray(s2.choices) || s2.choices.length !== 4) warn(q.qid + ': 보기 4개 아님');
      if (!(s2.answer_index >= 0 && s2.answer_index < (s2.choices || []).length)) warn(q.qid + ': answer_index 범위 밖');
      if (seen[q.qid]) warn(q.qid + ': 단원 안 중복');
      seen[q.qid] = 1;
    });
    u.vocab.forEach(function (v) {
      if (v.hanja !== '-' && v.hanja_breakdown && v.hanja_breakdown.length !== v.hanja.length) warn(v.vid + ': 한자 분해 길이 불일치');
      if (!Array.isArray(v.distractor_meanings) || v.distractor_meanings.length < 1) warn(v.vid + ': 오답 뜻 없음');
    });
  }

  function addUnit(id, json) {
    if (!json || json.schema_version !== '2.0') warn(id + ': schema_version ' + (json && json.schema_version) + ' (2.0 기대)');
    var meta = json.unit_meta || {};
    var u = {
      id: meta.unit_id || id,
      meta: meta,
      disclaimer: json.disclaimer || '',
      program: json.program_name || '',
      vocab: json.vocab_items || [],
      questions: (json.questions || []).slice().sort(function (a, b) { return a.number - b.number; })
    };
    u.vocab.forEach(function (v) {
      if (D.vocabById[v.vid]) warn(v.vid + ': 단원 사이 중복 (' + u.id + ')');
      D.vocabById[v.vid] = Object.assign({ unitId: u.id }, v);
    });
    u.questions.forEach(function (q) {
      if (D.qById[q.qid]) warn(q.qid + ': 단원 사이 중복');
      D.qById[q.qid] = { q: q, unitId: u.id };
    });
    u.totalPoints = u.questions.reduce(function (s, q) { return s + (q.points || 0); }, 0);
    SS.store.adoptKeys(meta.storage_keys, u.id);
    if (!D.disclaimer && u.disclaimer) D.disclaimer = u.disclaimer;
    D.units.push(u);
    D.unitById[u.id] = u;
    return u;
  }

  function fetchJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' → HTTP ' + r.status);
      return r.json();
    });
  }

  D.load = function (base) {
    base = base || 'data/study/';
    return fetchJSON(base + 'manifest.json').then(function (man) {
      var ids = man.units || [];
      return Promise.all(ids.map(function (id) {
        return fetchJSON(base + id + '.json').then(function (j) { return { id: id, j: j }; }, function (e) {
          warn('단원 불러오기 실패: ' + id + ' (' + e.message + ')');
          return null;
        });
      }));
    }).then(function (list) {
      list.filter(Boolean).forEach(function (x) { addUnit(x.id, x.j); });
      D.units.forEach(checkUnit);
      return D;
    });
  };

  D.renderPrompt = renderPrompt;
  D.clueSpans = clueSpans;
  D.addUnit = addUnit;       // 테스트 · 외부 주입용
  D.checkUnit = checkUnit;

  SS.data = D;
})(window.ShinsiStudy = window.ShinsiStudy || {});
