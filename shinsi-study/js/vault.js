/* 단비의 역사 훈련장 — 수장고 (유물 수집)
 * 훈련장: 한 판 10문제 중 8개 이상 맞히면 그 단원의 유물 한 점.
 * 본편: localStorage['shinsi.save.v1'].unlockedRelics 를 읽기만 한다(본편 저장은 절대 고치지 않음).
 * src: 'study' 훈련장에서만 · 'game' 본편에서만 · 'both' 어느 쪽에서 얻어도 같은 칸. game = 본편 성물 id. */
(function (SS) {
  'use strict';
  var KEY = 'shinsi_study_relics_v1';
  var GAME_KEY = 'shinsi.save.v1';
  var NEED = 8;

  var RELICS = [
    { id: 'r_axe', unit: 1, name: '주먹도끼', src: 'game', game: 'axe' },
    { id: 'r_pottery', unit: 1, name: '빗살무늬 토기', src: 'both', game: 'pottery' },
    { id: 'r_bandal', unit: 1, name: '반달 돌칼', src: 'study' },
    { id: 'r_bipa', unit: 1, name: '비파형 동검', src: 'both', game: 'bipa' },
    { id: 'r_bell', unit: 2, name: '팔주령', src: 'game', game: 'bell' },
    { id: 'r_sehyeong', unit: 2, name: '세형 동검', src: 'study' },
    { id: 'r_deongi', unit: 2, name: '덩이쇠', src: 'study' },
    { id: 'r_myeongdo', unit: 2, name: '명도전', src: 'study' },
    { id: 'r_chilji', unit: 3, name: '칠지도', src: 'both', game: 'chilji' },
    { id: 'r_gold_crown', unit: 3, name: '금관', src: 'study' },
    { id: 'r_incense', unit: 3, name: '금동 대향로', src: 'study' },
    { id: 'r_hwarang', unit: 3, name: '화랑의 맹세', src: 'game', game: 'hwarang' },
    { id: 'r_bell_seongdeok', unit: 4, name: '성덕 대왕 신종', src: 'study' },
    { id: 'r_seokguram', unit: 4, name: '석굴암 본존불', src: 'study' },
    { id: 'r_balhae_seal', unit: 4, name: '해동성국의 인장', src: 'game', game: 'balhae' },
    { id: 'r_stone_lamp', unit: 4, name: '발해 석등', src: 'study' },
    { id: 'r_hunyo', unit: 5, name: '훈요 10조', src: 'study' },
    { id: 'r_wanggeon', unit: 5, name: '왕건 청동상', src: 'study' },
    { id: 'r_tile', unit: 5, name: '철원 도성 기와', src: 'study' },
    { id: 'r_iron_pot', unit: 5, name: '개태사 철솥', src: 'study' },
    { id: 'r_tripitaka', unit: 6, name: '팔만대장경', src: 'both', game: 'tripitaka' },
    { id: 'r_celadon', unit: 6, name: '상감 청자', src: 'study' },
    { id: 'r_jikji', unit: 6, name: '직지', src: 'study' },
    { id: 'r_hwatong', unit: 6, name: '화통도감 화약통', src: 'game', game: 'hwatong' },
    { id: 'r_hunmin', unit: 7, name: '훈민정음 해례본', src: 'study' },
    { id: 'r_rain_gauge', unit: 7, name: '측우기', src: 'study' },
    { id: 'r_turtle', unit: 7, name: '거북선', src: 'study' },
    { id: 'r_hwacha', unit: 7, name: '신기전 화차', src: 'game', game: 'hwacha' },
    { id: 'r_crane', unit: 8, name: '거중기', src: 'study' },
    { id: 'r_map', unit: 8, name: '대동여지도', src: 'study' },
    { id: 'r_coin', unit: 8, name: '상평통보', src: 'study' },
    { id: 'r_mask', unit: 8, name: '하회탈', src: 'study' },
    { id: 'r_cheokhwa', unit: 9, name: '척화비', src: 'study' },
    { id: 'r_jangtae', unit: 9, name: '녹두장군 장태', src: 'game', game: 'jangtae' },
    { id: 'r_dongnip', unit: 9, name: '독립신문', src: 'study' },
    { id: 'r_bond', unit: 9, name: '국채 보상 영수증', src: 'study' },
    { id: 'r_flag', unit: 10, name: '서명 태극기', src: 'game', game: 'taegukgi' },
    { id: 'r_uibomb', unit: 10, name: '의열단 폭탄', src: 'game', game: 'uibomb' },
    { id: 'r_declaration', unit: 10, name: '기미 독립 선언서', src: 'study' },
    { id: 'r_dictionary', unit: 10, name: '조선말 큰사전 원고', src: 'study' },
    { id: 'r_constitution', unit: 11, name: '제헌 헌법', src: 'study' },
    { id: 'r_419', unit: 11, name: '4·19 혁명 기록물', src: 'study' },
    { id: 'r_518', unit: 11, name: '5·18 기록물', src: 'study' },
    { id: 'r_gold_ring', unit: 11, name: '금 모으기 금반지', src: 'study' }
  ];
  var byId = {};
  RELICS.forEach(function (r) { byId[r.id] = r; });

  function read(k, def) {
    try { var s = window.localStorage.getItem(k); return s ? JSON.parse(s) : def; } catch (e) { return def; }
  }
  function mine() { var v = read(KEY, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function save(v) { try { window.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  /* 본편 성물 — 읽기 전용 */
  function gameOwned() {
    var sv = read(GAME_KEY, null);
    var arr = sv && Array.isArray(sv.unlockedRelics) ? sv.unlockedRelics : [];
    var set = {};
    arr.forEach(function (id) { if (typeof id === 'string') set[id] = true; });
    return set;
  }

  /* 한 칸의 상태: owned + 어디서 얻었는지 */
  function status(r, m, g) {
    m = m || mine(); g = g || gameOwned();
    var fromStudy = !!m[r.id];
    var fromGame = !!(r.game && g[r.game]);
    return { owned: fromStudy || fromGame, study: fromStudy, game: fromGame };
  }

  function unitRelics(n) { return RELICS.filter(function (r) { return r.unit === n; }); }

  function summary() {
    var m = mine(), g = gameOwned(), have = 0;
    RELICS.forEach(function (r) { if (status(r, m, g).owned) have++; });
    return { have: have, total: RELICS.length };
  }

  /* 한 판 결과로 보상: 그 단원에서 훈련장으로 얻을 수 있고 아직 없는 첫 유물 */
  function award(unitNumber, correct) {
    if (correct < NEED) return null;
    var m = mine(), g = gameOwned();
    var next = unitRelics(unitNumber).filter(function (r) { return r.src !== 'game' && !status(r, m, g).owned; })[0];
    if (!next) return null;
    m[next.id] = { at: Date.now(), score: correct };
    save(m);
    SS.emit('relic:new', { relic: next });
    return next;
  }

  SS.vault = { RELICS: RELICS, byId: byId, NEED: NEED, mine: mine, gameOwned: gameOwned, status: status, unitRelics: unitRelics, summary: summary, award: award, KEY: KEY };
})(window.ShinsiStudy = window.ShinsiStudy || {});
