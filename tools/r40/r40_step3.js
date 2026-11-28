  // ═══════════ [R40 P7] 플레이테스트 확정 개선(STEP 3) — 모듈 범위 ═══════════
  // ④ 서사 · 전투 밀도: 임진왜란(ST.7 1 · 2막)과 우금치(ST.8 최종막)는 물량을 크게 올리고, 남은 적이 2명 이하면 다음 웨이브가 곧바로 합류한다
  //    (5시대 기본: 1막 5 · 6 / 2막 6 · 7 — 임진왜란 1막 20명 · 2막 23명 + 의병 봉기 웨이브 8명 / 우금치 32명 + 개틀링 진지 2)
  var R40_WAVES = { 7: { 0: [6, 7, 7], 1: [7, 8, 8] } };
  R40_Z4_WAVES[8] = [7, 8, 9, 8];
  var r40Relentless = (g) => R39_CUR_STAGE === 7 && g.zoneIdx <= 1 || R39_CUR_STAGE === 8 && g.zoneIdx === 3;
  // 임진왜란 웨이브에 정예(철포병 · 선봉 사무라이)가 섞인다
  R40_ROSTER[7][0] = ["JP_GUNNER", "SAMURAI", "RONIN", "YARI", "SAMURAI_DEMON"];
  R40_ROSTER[7][1] = ["YARI", "JP_GUNNER", "RONIN", "SAMURAI", "JP_GUNNER_DEMON", "YARI", "SAMURAI_DEMON"];
  // ⑤ 무기 등급(1~3)별 이펙트 — 검기: 크기 · 겹 수(잔상) · 가산 심지 · 휘두르는 각도 · 빛 번짐 / 타격 섬광: 크기 · 길이 · 흔들림 / 화기 · 폭발: 총구 불꽃 · 폭발 크기
  R40_SLASH_TIER[1] = { sc: 0.56, n: 1, add: 0, glow: null, sweep: 1 };
  R40_SLASH_TIER[2] = { sc: 0.7, n: 2, add: 0.5, glow: "stage", sweep: 1.12 };
  R40_SLASH_TIER[3] = { sc: 0.86, n: 3, add: 0.8, glow: "#fde68a", sweep: 1.25 };
  var R40_SLASH_GLOW = { 5: "#93c5fd", 7: "#fb923c", 8: "#f87171" };
  var R40_TIER_FX = {
    1: { spark: 0.4, sparkTo: 0.72, life: 9, shake: 0, muzzle: 0.55, boom: 0.9 },
    2: { spark: 0.52, sparkTo: 0.95, life: 11, shake: 0.03, muzzle: 0.72, boom: 1.05 },
    3: { spark: 0.68, sparkTo: 1.3, life: 13, shake: 0.07, muzzle: 0.92, boom: 1.25 }
  };
  var r40Tier = (g) => Math.max(1, Math.min(3, g.stats.weaponTier || 1));
