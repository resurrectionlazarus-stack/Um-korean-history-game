/* 단비의 역사 훈련장 — 수장고 (유물 수집)
 * 훈련장: 한 판 10문제 중 8개 이상 맞히면 그 단원의 유물 한 점.
 * 전장: localStorage['shinsi.save.v1'].unlockedRelics 를 읽고, 장착(equippedRelics)만 고친다(전장 r40Slots 와 같은 칸 규칙 ·
 *       전장은 불러올 때 다시 걸러 쓰므로 어긋나도 안전). 그 밖의 전장 저장값은 건드리지 않는다.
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
    { id: 'r_mask', unit: 8, name: '양반전', src: 'study', pic: 'r_yangban' },   // 2026-12-08 오너: 하회탈(고려 때 제작) → 조선 후기 박지원 「양반전」 · id 는 이미 받은 기록 때문에 그대로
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
  function award(unitNumber, correct, o) {
    if (correct < NEED) return null;
    var m = mine(), g = gameOwned();
    var next = unitRelics(unitNumber).filter(function (r) { return r.src !== 'game' && !status(r, m, g).owned; })[0];
    if (!next) return null;
    m[next.id] = { at: Date.now(), score: correct };
    save(m);
    SS.emit('relic:new', { relic: next, quiet: !!(o && o.quiet) });   // quiet: 소리는 부른 쪽이 알맞은 때 낸다
    return next;
  }

  /* ── 전장 성물 장착 ── 전장 R40_RELICS 의 효과 글(전장 쪽을 고치면 여기도) */
  var GAME_EFF = {
    axe: '어퍼 · 강타의 가드 브레이크 피해 +35%', pottery: '적 15명 처치마다 체력 8% 회복', bell: '저스트 패링 때 주변에 번개 충격파',
    bipa: '공중 공격 2 · 3타마다 관통 검기 발사', chilji: '15 HIT 이상이면 공격력 +15% · 치명타 +12%', hwarang: '돌진 쿨타임 −25% · 돌진 잔상이 한 번 더 때림',
    balhae: '투사체 패링 반사 피해 ×2 · 각성 게이지 +15%', tripitaka: '구역마다 한 번 피격 무효 · 보스 반격 피해 40% 줄임', hwatong: '돌진 길에 늦게 터지는 화약 지뢰 2개',
    hwacha: '4타 마무리 · 어퍼 때 유도 불화살 3발', jangtae: '저스트 패링 판정 넓힘 · 정면 투사체 피해 80% 줄임', taegukgi: '체력 35% 이하면 공격력 +35% · 각성 충전 ×1.5',
    uibomb: '5타 마무리 때 의열 폭탄이 한 번 더 터짐'
  };
  function gameSave() { var sv = read(GAME_KEY, null); return sv && typeof sv === 'object' && !Array.isArray(sv) ? sv : null; }
  function slots(sv) {
    sv = sv || gameSave();
    if (!sv) return 1;
    var n = sv.cracks ? (sv.cracks.sealedCount | 0) : 0, c = Array.isArray(sv.unlockedRelics) ? sv.unlockedRelics.length : 0;
    return Math.max(n >= 8 ? 3 : n >= 3 ? 2 : 1, c >= 8 ? 3 : c >= 4 ? 2 : 1);
  }
  function equipped(sv) {
    sv = sv || gameSave();
    var own = sv && Array.isArray(sv.unlockedRelics) ? sv.unlockedRelics : [];
    return (sv && Array.isArray(sv.equippedRelics) ? sv.equippedRelics : []).filter(function (id) { return own.indexOf(id) >= 0; }).slice(0, slots(sv));
  }
  /* 끼우기 / 빼기: { ok, on, eq } · 칸이 차면 { ok: false, why: 'full' } */
  function toggleEquip(gid) {
    var sv = gameSave();
    if (!sv || !Array.isArray(sv.unlockedRelics) || sv.unlockedRelics.indexOf(gid) < 0) return { ok: false, why: 'none' };
    var eq = equipped(sv), i = eq.indexOf(gid);
    if (i >= 0) eq.splice(i, 1);
    else if (eq.length >= slots(sv)) return { ok: false, why: 'full' };
    else eq.push(gid);
    sv.equippedRelics = eq;
    try { window.localStorage.setItem(GAME_KEY, JSON.stringify(sv)); } catch (e) { return { ok: false, why: 'save' }; }
    SS.emit('relic:equip', { id: gid, on: i < 0 });
    return { ok: true, on: i < 0, eq: eq };
  }
  function gameArt(gid) { return '../shinsi-R41/assets/relic/r41_holy_' + gid + '.webp'; }
  /* 유물 그림: 전장 성물이 있는 칸(game · both)은 전장 원화 · 훈련장 전용은 art/relic/{id}.webp 가 들어온 것만(ART 에 id 를 적는다 — 없는 파일을 부르지 않게)
     그림이 없으면 null → 화면은 글자 한 자(glyph)로 대신한다. 의뢰서: STUDY_RELIC_ART_ORDER.md */
  var ART = {   // 1차 11장(단원마다 처음 받는 유물 · 2026-12-07)
    r_bandal: 1, r_sehyeong: 1, r_gold_crown: 1, r_bell_seongdeok: 1, r_hunyo: 1, r_celadon: 1,
    r_hunmin: 1, r_crane: 1, r_cheokhwa: 1, r_declaration: 1, r_constitution: 1,
    // 2차 20장(2026-12-08 · 척화비는 같은 이름으로 다시 그림 · r_mask 의 그림은 r_yangban.webp) → 훈련장 전용 31점 전부 원화
    r_deongi: 1, r_seokguram: 1, r_wanggeon: 1, r_rain_gauge: 1, r_map: 1, r_dongnip: 1, r_dictionary: 1, r_419: 1,
    r_myeongdo: 1, r_incense: 1, r_stone_lamp: 1, r_tile: 1, r_jikji: 1, r_turtle: 1, r_coin: 1, r_bond: 1, r_518: 1,
    r_iron_pot: 1, r_mask: 1, r_gold_ring: 1
  };
  function art(r) { return r.game ? gameArt(r.game) : ART[r.id] ? 'art/relic/' + (r.pic || r.id) + '.webp' : null; }   // pic = 그림 파일 이름이 id 와 다를 때(r_mask → r_yangban)

  SS.vault = { GAME_EFF: GAME_EFF, slots: slots, equipped: equipped, toggleEquip: toggleEquip, gameArt: gameArt, art: art, ART: ART, RELICS: RELICS, byId: byId, NEED: NEED, mine: mine, gameOwned: gameOwned, status: status, unitRelics: unitRelics, summary: summary, award: award, KEY: KEY };
})(window.ShinsiStudy = window.ShinsiStudy || {});
