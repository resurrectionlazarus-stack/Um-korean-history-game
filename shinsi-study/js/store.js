/* 신시 학습 모드 — 저장소 계층 (localStorage 전용 · 서버 전송 없음)
 * 키 이름은 unit_meta.storage_keys 를 따른다. localStorage 를 못 쓰면(사파리 사생활 보호 등) 메모리에만 둔다. */
(function (SS) {
  'use strict';

  var DEFAULT_KEYS = {
    progress: 'shinsi_study_progress_v2',
    wrong_queue: 'shinsi_wrong_queue_v2',
    vocab_mastery: 'shinsi_vocab_mastery_v2',
    hero_unlocks: 'shinsi_hero_unlocks_v2',
    revive_talisman: 'shinsi_danbi_talisman_count'
  };
  var keys = Object.assign({}, DEFAULT_KEYS);
  var mem = {};
  var LS = (function () {
    try {
      var t = '__shinsi_study_probe';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch (e) { return null; }
  })();

  function rawGet(k) { return LS ? LS.getItem(k) : (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null); }
  function rawSet(k, v) {
    try { if (LS) { LS.setItem(k, v); return true; } } catch (e) { /* 용량 초과 등 */ }
    mem[k] = v; return false;
  }
  function rawDel(k) { try { if (LS) LS.removeItem(k); } catch (e) {} delete mem[k]; }

  function readJSON(k, make, ok) {
    var s = rawGet(k);
    if (s == null) return make();
    try { var v = JSON.parse(s); if (ok(v)) return v; } catch (e) {}
    console.warn('[study] 저장값 형식이 달라 새로 시작:', k);
    return make();
  }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  var Store = {
    persistent: !!LS,

    /* unit_meta.storage_keys 를 받아 키 이름을 맞춘다(단원끼리 다르면 첫 값 유지 + 경고). */
    adoptKeys: function (sk, unitId) {
      if (!isObj(sk)) return;
      Object.keys(DEFAULT_KEYS).forEach(function (name) {
        if (!sk[name]) return;
        if (Store._adopted && sk[name] !== keys[name]) {
          console.warn('[study] ' + unitId + ' storage_keys.' + name + ' = ' + sk[name] + ' (기존 ' + keys[name] + ' 유지)');
          return;
        }
        keys[name] = sk[name];
      });
      Store._adopted = true;
    },
    keys: function () { return Object.assign({}, keys); },

    /* progress = { v:2, units:{ unit_01:{ q:{ qid:{ solved, first, pts, tries, at } }, last } }, stats:{ firstTry, talismanFromFirstTry } } */
    progress: function () {
      return readJSON(keys.progress, function () { return { v: 2, units: {}, stats: { firstTry: 0, talismanFromFirstTry: 0 } }; },
        function (v) { return isObj(v) && v.v === 2 && isObj(v.units) && isObj(v.stats); });
    },
    saveProgress: function (p) { rawSet(keys.progress, JSON.stringify(p)); },

    /* wrong_queue = [ { qid, unit, misses, at } ] — 같은 qid 는 한 칸 */
    wrongQueue: function () {
      return readJSON(keys.wrong_queue, function () { return []; },
        function (v) { return Array.isArray(v) && v.every(function (x) { return isObj(x) && typeof x.qid === 'string'; }); });
    },
    saveWrongQueue: function (q) { rawSet(keys.wrong_queue, JSON.stringify(q)); },

    /* vocab_mastery = { vid:{ state:'decoded'|'undecoded', right, wrong, at } } */
    vocab: function () {
      return readJSON(keys.vocab_mastery, function () { return {}; }, isObj);
    },
    saveVocab: function (v) { rawSet(keys.vocab_mastery, JSON.stringify(v)); },

    /* hero_unlocks = { HERO_X:{ unlocked, at, unit, pts } } */
    heroes: function () {
      return readJSON(keys.hero_unlocks, function () { return {}; }, isObj);
    },
    saveHeroes: function (h) { rawSet(keys.hero_unlocks, JSON.stringify(h)); },

    /* 부활 부적은 본편이 그대로 읽을 수 있게 정수 문자열 하나로 둔다. */
    talisman: function () {
      var n = parseInt(rawGet(keys.revive_talisman), 10);
      return isFinite(n) && n > 0 ? n : 0;
    },
    setTalisman: function (n) { rawSet(keys.revive_talisman, String(Math.max(0, Math.floor(n) || 0))); },

    /* 학습 기록만 지운다. 부활 부적은 본편 재화라 withTalisman 일 때만. */
    resetAll: function (withTalisman) {
      Object.keys(keys).forEach(function (n) {
        if (n === 'revive_talisman' && !withTalisman) return;
        rawDel(keys[n]);
      });
    }
  };

  SS.store = Store;
})(window.ShinsiStudy = window.ShinsiStudy || {});
