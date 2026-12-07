/* 신시 학습 모드 — 보상 훅 (영웅 해금 · 단비 부활 부적)
 * 엔진 이벤트만 구독한다. 규칙 숫자는 RULES 한 곳에서 바꾼다.
 * 본편 연동: 부적 개수는 localStorage['shinsi_danbi_talisman_count'] 정수 문자열 —
 * 본편이 읽고 차감할 때는 ShinsiStudy.talisman.spend(1) 또는 같은 키를 직접 갱신한다. */
(function (SS) {
  'use strict';

  var RULES = {
    talismanPerFirstTry: 10,   // 첫 시도 정답(문항당 1회) 10개마다 부적 +1
    talismanUnitClear: 2,      // 단원 50문항을 모두 풀면 +2
    talismanPuzzlePerfect: 1,  // 미니 퍼즐 무실수 완주 +1 (하루 3회까지)
    puzzlePerfectDailyCap: 3,
    talismanMax: 99,
    heroUnlockPoints: 60       // 영웅 담당 단원 하나에서 첫 시도 점수 60점(100점 만점) 이상이면 해금
  };

  var HEROES = [
    { tag: 'HERO_GEUNCHOGO', name: '근초고왕', era: '백제의 전성기' },
    { tag: 'HERO_GWANGGAETO', name: '광개토대왕', era: '고구려의 정복 군주' },
    { tag: 'HERO_EULJI', name: '을지문덕', era: '살수의 명장' },
    { tag: 'HERO_GANGGAMCHAN', name: '강감찬', era: '귀주의 영웅' },
    { tag: 'HERO_SEJONG', name: '세종대왕', era: '한글의 성군' },
    { tag: 'HERO_YISUNSHIN', name: '이순신', era: '바다의 수호자' },
    { tag: 'HERO_AHNJUNGGEUN', name: '안중근', era: '하얼빈의 의사' },
    { tag: 'HERO_YUGWANSUN', name: '유관순', era: '아우내의 만세' },
    { tag: 'HERO_KIMGU', name: '김구', era: '임시 정부의 주석' }
  ];
  var heroByTag = {};
  HEROES.forEach(function (h) { heroByTag[h.tag] = h; });

  /* ── 부적 ── */
  var talisman = {
    get: function () { return SS.store.talisman(); },
    grant: function (n, reason) {
      n = Math.floor(n) || 0;
      if (n <= 0) return talisman.get();
      var before = talisman.get();
      var after = Math.min(RULES.talismanMax, before + n);
      SS.store.setTalisman(after);
      if (after !== before) SS.emit('talisman:change', { before: before, after: after, delta: after - before, reason: reason || '' });
      return after;
    },
    /* 본편 부활 때 부른다. 모자라면 false(차감 안 함). */
    spend: function (n, reason) {
      n = Math.max(1, Math.floor(n) || 1);
      var before = talisman.get();
      if (before < n) return false;
      SS.store.setTalisman(before - n);
      SS.emit('talisman:change', { before: before, after: before - n, delta: -n, reason: reason || 'spend' });
      return true;
    }
  };

  function syncFirstTryTalisman() {
    var p = SS.store.progress();
    var earned = Math.floor((p.stats.firstTry || 0) / RULES.talismanPerFirstTry);
    var given = p.stats.talismanFromFirstTry || 0;
    if (earned > given) {
      p.stats.talismanFromFirstTry = earned;
      SS.store.saveProgress(p);
      talisman.grant(earned - given, 'first-try x' + RULES.talismanPerFirstTry);
    }
  }

  /* ── 영웅 ── */
  function heroProgress(tag) {
    var units = SS.data.units.filter(function (u) { return u.meta.hero_tag === tag; });
    var best = 0, bestUnit = null, solved = 0, total = 0;
    units.forEach(function (u) {
      var s = SS.engine.unitSummary(u.id);
      var pct = s.maxPoints ? Math.round(s.points * 100 / s.maxPoints) : 0;
      if (pct > best || !bestUnit) { best = pct; bestUnit = u.id; }
      solved += s.solved; total += s.total;
    });
    var rec = SS.store.heroes()[tag] || null;
    return { tag: tag, hero: heroByTag[tag] || { tag: tag, name: tag }, units: units.map(function (u) { return u.id; }),
      bestPct: best, bestUnit: bestUnit, solved: solved, total: total, unlocked: !!(rec && rec.unlocked), rec: rec, ready: units.length > 0 };
  }

  function checkHeroes() {
    var all = SS.store.heroes(), changed = false;
    HEROES.forEach(function (h) {
      if (all[h.tag] && all[h.tag].unlocked) return;
      var hp = heroProgress(h.tag);
      if (hp.ready && hp.bestPct >= RULES.heroUnlockPoints) {
        all[h.tag] = { unlocked: true, at: Date.now(), unit: hp.bestUnit, pts: hp.bestPct };
        changed = true;
        SS.emit('hero:unlock', { tag: h.tag, hero: h, unit: hp.bestUnit, pts: hp.bestPct });
      }
    });
    if (changed) SS.store.saveHeroes(all);
  }

  /* ── 퍼즐 무실수 보상(하루 상한) ── */
  function puzzlePerfect(id) {
    var p = SS.store.progress();
    var d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);   // 한국 자정 기준(UTC 아님)
    var pz = p.stats.puzzle = p.stats.puzzle || {};
    if (pz.day !== day) { pz.day = day; pz.perfectToday = 0; }
    pz.total = (pz.total || 0) + 1;
    var give = pz.perfectToday < RULES.puzzlePerfectDailyCap;
    if (give) pz.perfectToday++;
    SS.store.saveProgress(p);
    if (give) talisman.grant(RULES.talismanPuzzlePerfect, 'puzzle:' + id);
    return give;
  }

  /* ── 엔진 이벤트 구독 ── */
  SS.on('question:resolved', function (e) {
    if (e.points > 0) syncFirstTryTalisman();
    checkHeroes();
  });
  SS.on('unit:cleared', function () { talisman.grant(RULES.talismanUnitClear, 'unit-clear'); });
  SS.on('puzzle:result', function (e) { if (e.perfect) e.rewarded = puzzlePerfect(e.id); });

  SS.rewards = { RULES: RULES, HEROES: HEROES, heroByTag: heroByTag, heroProgress: heroProgress, checkHeroes: checkHeroes };
  SS.talisman = talisman;
})(window.ShinsiStudy = window.ShinsiStudy || {});
