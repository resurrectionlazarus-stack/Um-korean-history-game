  // ═══════════ [R40 P6] 최종 마스터 아트팩 220장 — 스테이지 전용 원화 층(모듈 범위) ═══════════
  //  시대(era) 묶음은 그대로 두고, 그 위에 '스테이지 묶음'(주인공 · 보스 · 병종 · 구역 배경 · 조연/오브젝트 · 이펙트)을 덮는다.
  //  그리는 쪽은 frameAssets 만 보므로 엔진 코드는 그대로다. 파일 이름: st{NN}_ = 스테이지 전용 · r40_ = 공통 컷신/이펙트.
  var R40_RUN8 = ["run2", "run3", "run4", "run5", "run6", "run7", "run8"];
  var R40_HERO5 = ["idle", "run", "atk1", "atk2", "hit"];
  Object.assign(ACTOR_SPEC, {
    // ── 주인공 4명(512×512 · groundY 470). anchorX = idle 두 발 가운데 · poseDX = 프레임별 윗몸 좌우 흔들림 고정(tools/r40/final/run_align.py 실측)
    st04_hero: { role: "hero", kind: "hero", poses: R40_HERO5, extra: R40_RUN8, ext: "webp", groundY: 470, anchorX: 274, view: 0.295, topY: 32, footW: 70, feet: 28, poseDX: { run: 4, run2: -2, run3: -8, run4: -8, run5: 14, run6: -2, run7: 2, run8: 0 }, swing: { atk1: { c: [330, 216], r: 190, a: [-55, 145] }, atk2: { c: [326, 200], r: 196, a: [-85, 150] } } },
    st05_hero: { role: "hero", kind: "hero", poses: R40_HERO5, extra: R40_RUN8, ext: "webp", groundY: 470, anchorX: 266, view: 0.295, topY: 30, footW: 70, feet: 28, poseDX: { run: 0, run2: -10, run3: 12, run4: 2, run5: 4, run6: -14, run7: 14, run8: -4 }, swing: { atk1: { c: [322, 220], r: 196, a: [-50, 140] }, atk2: { c: [318, 204], r: 200, a: [-85, 150] } } },
    st08_hero: { role: "hero", kind: "hero", poses: R40_HERO5, extra: R40_RUN8, ext: "webp", groundY: 470, anchorX: 278, view: 0.295, topY: 30, footW: 70, feet: 28, poseDX: { run: 6, run2: 6, run3: 2, run4: -24, run5: 6, run6: 4, run7: 4, run8: -4 }, swing: { atk1: { c: [334, 222], r: 184, a: [-50, 140] }, atk2: { c: [330, 204], r: 192, a: [-85, 150] } } },
    // 홍범도 = 소총수: atk1 = 총검 찌르기(직선 궤적) · atk2 = 사격 자세
    st09_hero: { role: "hero", kind: "hero", poses: R40_HERO5, extra: R40_RUN8, ext: "webp", groundY: 470, anchorX: 248, view: 0.283, topY: 13, footW: 64, feet: 24, poseDX: { run: 14, run2: -16, run3: -10, run4: 10, run5: 12, run6: -14, run7: -10, run8: 18 }, atk: { melee: ["atk1"], shoot: "atk2" }, swing: { atk1: { thrust: [300, 216, 506, 212] } } },
    // ── 보스 · 중간보스(768×640 · groundY 600 · 오른쪽 보기). kind = 자세 고르는 함수(아래 그리기 쪽 BOSS_POSE / MID_POSE 에 등록)
    //  4자세 도보 최종 보스(idle / walk / slash / hit) → r40foot · 6자세 사격형(idle / walk1 / walk2 / cone / volley / hit) → 왜장과 같은 MB_WAJANG
    //  5자세 중간보스(idle / walk1 / walk2 / slash / hit) → r40officer · 4자세 전선 보스 → r33MidPose(MB_SOSON)
    st04_boss_khitan: { role: "boss", kind: "r40foot", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 335, view: 0.385, topY: 58, footW: 150, gait: 10, feet: [50, -50], alignWalk: true },
    st05_boss_gyeonhwon: { role: "mid", kind: "MB_SOSON", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 268, view: 0.335, topY: 35, footW: 132, gait: 9, feet: [44, -44], alignWalk: true },
    st05_boss_singeom: { role: "boss", kind: "paduban", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 336, view: 0.37, topY: 35, footW: 150, gait: 10, feet: [52, -52], alignWalk: true },
    st06_boss_ajibaldo: { role: "boss", kind: "paduban", poses: ["idle", "slash", "hit"], extra: ["walk", "unmasked"], ext: "webp", groundY: 600, anchorX: 372, view: 0.36, topY: 16, footW: 146, gait: 10, feet: [48, -48], alignWalk: true },
    st07_boss_ukita: { role: "mid", kind: "MB_WAJANG", poses: ["idle", "cone", "volley", "hit"], extra: ["walk1", "walk2"], ext: "webp", groundY: 600, anchorX: 315, view: 0.32, topY: 16, footW: 118, gait: 9, feet: [58, -67], alignWalk: true },
    st07_boss_yonggoldae_foot: { role: "boss", kind: "r40foot", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 385, view: 0.37, topY: 21, footW: 160, gait: 10, feet: [54, -54], alignWalk: true },
    st08_boss_gyeonggun: { role: "mid", kind: "MB_WAJANG", poses: ["idle", "cone", "volley", "hit"], extra: ["walk1", "walk2"], ext: "webp", groundY: 600, anchorX: 390, view: 0.33, topY: 41, footW: 112, gait: 9, feet: [40, -40], alignWalk: true },
    st08_boss_ugeumchi: { role: "boss", kind: "r40foot", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 290, view: 0.37, topY: 35, footW: 140, gait: 10, feet: [44, -44], alignWalk: true },
    st09_boss_gando: { role: "boss", kind: "r40foot", poses: ["idle", "slash", "hit"], extra: ["walk"], ext: "webp", groundY: 600, anchorX: 386, view: 0.37, topY: 35, footW: 140, gait: 10, feet: [46, -46], alignWalk: true },
    st10_mid_kenpei: { role: "mid", kind: "r40officer", poses: ["idle", "slash", "hit"], extra: ["walk1", "walk2"], ext: "webp", groundY: 600, anchorX: 388, view: 0.31, topY: 16, footW: 110, gait: 9, feet: [34, -34], alignWalk: true },
    st10_mid_kwantung: { role: "mid", kind: "r40officer", poses: ["idle", "slash", "hit"], extra: ["walk1", "walk2"], ext: "webp", groundY: 600, anchorX: 390, view: 0.31, topY: 16, footW: 112, gait: 9, feet: [34, -34], alignWalk: true },
    // ── 조연 · 아군 · 오브젝트(512×512 · groundY 470) — role "npc": 게임 로직(r40_app_p6)이 자세를 고른다
    st05_shinsunggyeom: { role: "npc", kind: "npc", poses: ["idle", "fight", "hit"], ext: "webp", groundY: 470, anchorX: 249, view: 0.31, topY: 33, footW: 76 },
    st07_gwakjaeu: { role: "npc", kind: "npc", poses: ["idle", "walk", "atk"], ext: "webp", groundY: 470, anchorX: 222, view: 0.3, topY: 27, footW: 64, poseDX: { walk: -10 } },
    st07_uibyeong_a: { role: "npc", kind: "npc", poses: ["idle", "walk", "atk", "fall"], ext: "webp", groundY: 470, anchorX: 256, view: 0.29, topY: 45, footW: 58 },
    st08_nongmin_a: { role: "npc", kind: "npc", poses: ["idle", "run", "fall"], ext: "webp", groundY: 470, anchorX: 200, view: 0.285, topY: 16, footW: 58 },
    st08_nongmin_b: { role: "npc", kind: "npc", poses: ["idle", "run", "fall"], ext: "webp", groundY: 470, anchorX: 262, view: 0.285, topY: 16, footW: 58 },
    st09_eojaeyeon: { role: "npc", kind: "npc", poses: ["idle", "slash", "fall"], ext: "webp", groundY: 470, anchorX: 234, view: 0.3, topY: 33, footW: 62 },
    st09_kimjwajin: { role: "npc", kind: "npc", poses: ["idle", "atk1", "point"], ext: "webp", groundY: 470, anchorX: 234, view: 0.3, topY: 32, footW: 62 },
    st08_jangtae: { role: "npc", kind: "obj", poses: ["roll_1", "roll_2", "roll_3", "roll_4"], ext: "webp", groundY: 470, anchorX: 256, view: 0.3, topY: 38, footW: 96 },
    st08_flag: { role: "npc", kind: "obj", poses: ["boguk"], ext: "webp", groundY: 470, anchorX: 242, view: 0.36, topY: 22, footW: 22 },
    st08_gatling: { role: "npc", kind: "obj", poses: ["idle", "fire1", "fire2"], ext: "webp", groundY: 470, anchorX: 256, view: 0.34, topY: 118, footW: 120 },
    st09_sujagi: { role: "npc", kind: "obj", poses: ["wave1", "wave2", "fallen"], ext: "webp", groundY: 470, anchorX: 256, view: 0.38, topY: 22, footW: 24 }
  });
  // 조연 · 오브젝트의 파일 묶음(배우 이름 → [폴더, 파일 머리말 또는 자세별 경로])
  var R40_PROP_FILES = {
    st05_shinsunggyeom: ["hero", "st05_shinsunggyeom_"], st07_gwakjaeu: ["hero", "st07_gwakjaeu_"], st09_eojaeyeon: ["hero", "st09_eojaeyeon_"], st09_kimjwajin: ["hero", "st09_kimjwajin_"],
    st07_uibyeong_a: ["mob", "st07_uibyeong_a_"], st08_nongmin_a: ["mob", "st08_nongmin_a_"], st08_nongmin_b: ["mob", "st08_nongmin_b_"],
    st08_jangtae: ["fx", "st08_jangtae_"], st09_sujagi: ["fx", "st09_sujagi_"],
    st08_flag: { boguk: "assets/fx/st08_flag_boguk.webp" },
    st08_gatling: { idle: "assets/fx/st08_gatling_idle.webp", fire1: "assets/mob/st08_gatling_fire1.webp", fire2: "assets/mob/st08_gatling_fire2.webp" }
  };
  // ── 새 병종(5시대 엔진 위 — ST.7 임진왜란 · 병자호란 / ST.8 동학). 코드 도형 폴백도 같은 전술 틀로 굽는다
  Object.assign(UNIT_SPECS, {
    JP_GUNNER_DEMON: { era: 5, name: "왜군 정예 철포병", tactic: "ranged", shot: "bullet", volley: 2, hp: 1.05, speed: 0.9, keep: 330, aim: 46, dmg: 1.05, color: "#fca5a5" },
    SAMURAI_DEMON: { era: 5, name: "왜군 선봉 사무라이", tactic: "heavy", hp: 1.95, speed: 0.95, reach: 155, dmg: 1.7, color: "#ef4444" },
    RONIN: { era: 5, name: "왜군 낭인 검객", tactic: "rusher", hp: 0.9, speed: 1.35, reach: 98, dmg: 0.58, hits: 3, color: "#93c5fd" },
    YARI: { era: 5, name: "왜군 장창 아시가루", tactic: "pike", hp: 1.05, speed: 0.95, reach: 180, dmg: 1.1, color: "#cbd5e1" },
    QING_ARCHER: { era: 5, name: "청 팔기군 궁수", tactic: "ranged", shot: "arrow", hp: 0.8, speed: 0.9, keep: 320, aim: 42, dmg: 0.9, color: "#bfdbfe" },
    QING_AXE: { era: 5, name: "청 팔기군 도끼병", tactic: "heavy", hp: 1.7, speed: 0.9, reach: 150, dmg: 1.45, color: "#a8a29e" },
    QING_SABER: { era: 5, name: "청 팔기군 등패 도검병", tactic: "shield", hp: 1.4, speed: 0.8, reach: 108, dmg: 1, guard: 0.14, color: "#93c5fd" },
    GWANGUN_GUNNER: { era: 5, name: "관군 포수", tactic: "ranged", shot: "bullet", hp: 0.8, speed: 0.85, keep: 330, aim: 52, dmg: 0.95, color: "#e2e8f0" },
    GWANGUN_RUSH: { era: 5, name: "관군 돌격병", tactic: "rusher", hp: 0.95, speed: 1.25, reach: 100, dmg: 0.6, hits: 2, color: "#cbd5e1" },
    JP_INFANTRY: { era: 5, name: "일본군 보병(총검)", tactic: "pike", hp: 1.1, speed: 1.05, reach: 150, dmg: 1.1, color: "#d6d3a0" },
    // 우금치 고개 위 기관포 진지(6시대 기관총 진지와 같은 전술 틀 · 원화는 st08_gatling: idle + fire1/fire2 화염)
    GATLING: { era: 5, name: "일본군 개틀링 기관포 진지", tactic: "mg", hp: 2.6, speed: 0, aim: 44, dmg: 0.34, color: "#facc15" }
  });
  // 코드 도형 폴백(원화를 못 읽을 때 · 크기 기준)은 그 스테이지에 나오는 새 유닛만 굽는다 — 스테이지 전환 때 굽는 양을 줄인다(eraUnitIds 가 본다)
  var R40_STAGE_UNITS = { 7: ["JP_GUNNER_DEMON", "SAMURAI_DEMON", "RONIN", "YARI", "QING_ARCHER", "QING_AXE", "QING_SABER"], 8: ["GWANGUN_GUNNER", "GWANGUN_RUSH", "JP_INFANTRY", "GATLING"] };
  // 스테이지 구역별 병종 명단(없으면 시대 기본 명단) — ST.7 Z1·Z2 임진왜란 → Z3·Z4 병자호란 / ST.8 Z1~Z3 관군 → Z4 일본군 + 관군
  var R40_ROSTER = {
    7: { 0: ["JP_GUNNER", "SAMURAI", "RONIN", "YARI"], 1: ["YARI", "JP_GUNNER", "RONIN", "SAMURAI", "YARI"], 2: ["QING_SABER", "QING_ARCHER", "QING_AXE", "QING_RIDER"], 3: ["QING_SABER", "QING_ARCHER", "QING_AXE"] },
    8: { 0: ["GWANGUN_RUSH", "GWANGUN_GUNNER", "GWANGUN_RUSH"], 1: ["GWANGUN_GUNNER", "GWANGUN_RUSH", "GWANGUN_GUNNER", "GWANGUN_RUSH"], 2: ["GWANGUN_RUSH", "GWANGUN_GUNNER", "GWANGUN_RUSH"], 3: ["JP_INFANTRY", "GWANGUN_GUNNER", "JP_INFANTRY", "JP_INFANTRY"] }
  };
  // 4막(보스 아레나)의 보스 전 웨이브 — 우금치 고개(개틀링 진지 둘과 함께) · 청산리(김좌진 합류 · 피란민 호위) → 웨이브 뒤 최종 보스
  var R40_Z4_WAVES = { 8: [5, 6], 9: [5, 6] };
  // 병종 원화 사양(스테이지 묶음 전용 — 시대 로더는 era5_*_demon 을 읽지 않는다). h = 굽는 키(게임 단위)
  MOB_SPEC.gunner_demon = { era: 5, unit: "JP_GUNNER_DEMON", h: 138, toned: true, skip: true };
  MOB_SPEC.samurai_demon = { era: 5, unit: "SAMURAI_DEMON", h: 150, toned: true, skip: true };
  var R40_MOB_ART = {
    st05_hubaekje_inf: { h: 136, toned: true }, st05_hubaekje_cav: { h: 168, toned: true },
    era5_gunner_demon: { h: 138, toned: true }, era5_samurai_demon: { h: 150, toned: true },
    st07_ronin: { h: 142, toned: true }, st07_yari: { h: 132, toned: true }, st07_qing_archer: { h: 136, toned: true }, st07_qing_axe: { h: 148, toned: true }, st07_qing_saber: { h: 146, toned: true },
    st08_gwangun_gunner: { h: 136, toned: true }, st08_jp_infantry: { h: 136, toned: true }
  };
  // ── 스테이지 원화 표: hero = 주인공 배우 / kinds = 엔진 kind(보스 · 중간보스) → 새 배우 / mobs = 유닛 id → 병종 원화 /
  //    plates = 구역(0~3) · 보스 아레나(4)의 배경 / props = 조연 · 오브젝트 / fx = 이펙트(공통 4종은 모든 스테이지)
  var R40_COMMON_FX = ["r40_hit_spark", "r40_muzzle_tracer", "r40_bomb_explosion", "r40_singijeon_rocket"];
  var R40_FX_VIEW = { r40_hit_spark: 0.42, r40_muzzle_tracer: 0.36, r40_bomb_explosion: 0.7, r40_gatling_impact: 0.5, r40_singijeon_rocket: 0.4, r40_slash_wanggeon: 0.72, r40_slash_gwonyul: 0.72, r40_slash_jeonbongjun: 0.72 };
  var R40_STAGE_ART = {
    4: { hero: "st04_hero", kinds: { cavalry: "st04_boss_khitan" }, plates: [null, null, null, null, "balhae"] },
    5: { hero: "st05_hero", kinds: { MB_SOSON: "st05_boss_gyeonhwon", paduban: "st05_boss_singeom" },
      mobs: { KHITAN_INF: "st05_hubaekje_inf", JURCHEN_INF: "st05_hubaekje_inf", WAKOU_SWORD: "st05_hubaekje_inf", REDTURBAN_INF: "st05_hubaekje_inf", REDTURBAN_ELITE: "st05_hubaekje_inf", JURCHEN_CAV: "st05_hubaekje_cav", MONGOL_RIDER: "st05_hubaekje_cav" },
      plates: ["gongsan", null, null, "ilicheon"], props: ["st05_shinsunggyeom"], fx: ["r40_slash_wanggeon"] },
    6: { kinds: { "r40:phase2": "st06_boss_ajibaldo" } },
    7: { kinds: { MB_WAJANG: "st07_boss_ukita", "r40:phase2": "st07_boss_yonggoldae_foot" },
      mobs: { JP_GUNNER_DEMON: "era5_gunner_demon", SAMURAI_DEMON: "era5_samurai_demon", RONIN: "st07_ronin", YARI: "st07_yari", QING_ARCHER: "st07_qing_archer", QING_AXE: "st07_qing_axe", QING_SABER: "st07_qing_saber" },
      plates: ["dongnae", "haengju", "namhansanseong", "namhansanseong"], props: ["st07_gwakjaeu", "st07_uibyeong_a"], fx: ["r40_slash_gwonyul"] },
    8: { hero: "st08_hero", kinds: { MB_WAJANG: "st08_boss_gyeonggun", bannerman: "st08_boss_ugeumchi" },
      mobs: { GWANGUN_GUNNER: "st08_gwangun_gunner", GWANGUN_RUSH: "st08_gwangun_gunner", JP_INFANTRY: "st08_jp_infantry" },
      plates: ["hwangryongchon", "hwangryongchon", "hwangryongchon", "ugeumchi"], props: ["st08_nongmin_a", "st08_nongmin_b", "st08_jangtae", "st08_flag", "st08_gatling"], fx: ["r40_slash_jeonbongjun", "r40_gatling_impact"] },
    9: { hero: "st09_hero", kinds: { mech: "st09_boss_gando" }, plates: [null, null, "bongodong", "cheongsanri", "gando"], props: ["st09_eojaeyeon", "st09_kimjwajin", "st09_sujagi"] },
    10: { kinds: { MB_FRENCH: "st10_mid_kenpei", MB_US: "st10_mid_kwantung" }, fx: ["r40_gatling_impact"] }
  };
  // 주인공 검기 원화(스테이지별) · 무기 등급별 크기 / 겹 수 / 가산 심지 / 빛 번짐
  var R40_SLASH_OF = { 5: "r40_slash_wanggeon", 7: "r40_slash_gwonyul", 8: "r40_slash_jeonbongjun" };
  var R40_SLASH_TIER = { 1: { sc: 0.56, n: 1, add: 0, glow: null }, 2: { sc: 0.68, n: 2, add: 0.45, glow: null }, 3: { sc: 0.82, n: 3, add: 0.7, glow: "#fde68a" } };
  // 배경별 시인성 정책 [딤, 주인공 빛 테두리, 병종 빛 테두리] — tools/r40/final/visibility.py 실측(bg_tune.json) · 패치가 채워 넣는다
  var R40_BG_TUNE = /*BG_TUNE*/{};
  // 새 배경의 날씨(없으면 그 시대 기본)
  Object.assign(R33_BG_WEATHER, { balhae: "ASH_AND_SNOW", gongsan: "WAR_EMBERS", ilicheon: "KHITAN_STORM", dongnae: "WAR_EMBERS", haengju: "GUNSMOKE", namhansanseong: "WINTER_SNOW", hwangryongchon: "GOLD_POLLEN", ugeumchi: "GOLD_POLLEN", bongodong: "RUIN_ASH", cheongsanri: "ASH_AND_SNOW", gando: "WAR_EMBERS" });
  // 지금 구역에 쓸 스테이지 배경 이름(없으면 null) — 한 번 나온 배경은 다음 배경이 나올 때까지 이어진다(구역 3의 보스 아레나 = 4번 칸)
  var r40PlateName = (g, zi, B) => {
    const SA = R40_STAGE_ART[R39_CUR_STAGE];
    const P = SA && SA.plates;
    if (!P || !B || !B.fronts) return null;
    let k = zi;
    if (zi >= 3 && g.bossActive && P[4]) k = 4;
    for (; k >= 0; k--) if (P[k] && B.fronts[P[k]]) return P[k];
    return null;
  };
  // 스테이지 배경의 기준 카메라 — 구역(0~3)은 그 구역 카메라 범위의 가운데, 보스 아레나(4)는 고정 카메라
  var r40PlateAnch = (zk) => zk >= 3 ? ZONE_CAM[3] : ZONE_CAM[zk] + (r38ZoneSpan(zk) - VIEW_W) / 2;
  var r40PlateTune = (g) => { const st = g && g.r33bg; return st && st.cur && R40_BG_TUNE[st.cur] && g.r40plateOn ? R40_BG_TUNE[st.cur] : null; };
  // ── 스테이지 묶음 로더(시대 묶음과 같은 굽기 함수를 쓴다)
  state.stages = {};
  var r40ActorPlan = (files, name, dir, prefixOrMap) => {
    const A = { name, era: 0, dir, files: {}, meta: {} };
    const S = ACTOR_SPEC[name];
    const want = [...S.poses, ...S.extra || []];
    for (const p of want) {
      const k = typeof prefixOrMap === "string" ? `assets/${dir}/${prefixOrMap}${p}.webp` : prefixOrMap[p];
      if (k && (files[k] || !Object.keys(files).length)) { A.files[p] = k; A.meta[p] = files[k] || {}; }
    }
    return S.poses.every((p) => A.files[p]) ? A : null;
  };
  function r40StagePlan(man, stage) {
    const files = man.files || {};
    const SA = R40_STAGE_ART[stage] || {};
    const P = { stage, hero: null, kinds: {}, mobs: {}, props: {}, plates: {}, fx: {} };
    if (SA.hero) P.hero = r40ActorPlan(files, SA.hero, "hero", SA.hero + "_");
    for (const kind of Object.keys(SA.kinds || {})) { const nm = SA.kinds[kind]; const A = r40ActorPlan(files, nm, "boss", nm + "_"); if (A) P.kinds[kind] = A; }
    const seen = {};
    for (const unit of Object.keys(SA.mobs || {})) {
      const nm = SA.mobs[unit];
      if (!seen[nm]) {
        const M = { name: nm, era: 0, spec: Object.assign({ unit }, R40_MOB_ART[nm] || { h: 134, toned: true }), files: {}, meta: {} };
        for (const p of MOB_POSES) { const k = `assets/mob/${nm}_${p}.webp`; if (files[k] || !Object.keys(files).length) { M.files[p] = k; M.meta[p] = files[k] || {}; } }
        seen[nm] = M.files.idle ? M : null;
      }
      if (seen[nm]) P.mobs[unit] = seen[nm];
    }
    for (const nm of SA.props || []) { const F = R40_PROP_FILES[nm]; const A = Array.isArray(F) ? r40ActorPlan(files, nm, F[0], F[1]) : r40ActorPlan(files, nm, "fx", F); if (A) P.props[nm] = A; }
    for (const nm of (SA.plates || []).filter(Boolean)) { const k = `assets/bg/st${String(stage).padStart(2, "0")}_bg_${nm}.webp`; if (files[k] || !Object.keys(files).length) P.plates[nm] = k; }
    for (const nm of [...R40_COMMON_FX, ...SA.fx || []]) { const k = `assets/fx/${nm}.webp`; if (files[k] || !Object.keys(files).length) P.fx[nm] = k; }
    return P;
  }
  // 구역 배경 1장 → 하늘 · 땅 두 장(시대 4의 전선 배경과 같은 방식) · 딤은 배경별 정책값
  async function r40BakePlate(path, dpr, name) {
    const im = await loadImage(path);
    const d2 = Math.min(dpr, 1.5);
    const k = ASSET_VIEW_SCALE * d2;
    const H0 = 670;
    const W = Math.round(im.width * k);
    const sky = mkCanvas(W, Math.round(H0 * k));
    const sx = sky.getContext("2d", { alpha: false });
    sx.imageSmoothingQuality = "high";
    sx.drawImage(im, 0, 0, im.width, H0, 0, 0, sky.width, sky.height);
    const gnd = mkCanvas(W, Math.round((im.height - H0) * k));
    const gx = gnd.getContext("2d", { alpha: false });
    gx.imageSmoothingQuality = "high";
    gx.drawImage(im, 0, H0, im.width, im.height - H0, 0, 0, gnd.width, gnd.height);
    const dim = BG_DIM > 0 && R40_BG_TUNE[name] ? R40_BG_TUNE[name][0] : BG_DIM;
    for (const c of [sky, gnd]) { const x = c.getContext("2d"); x.fillStyle = `rgba(${BG_DIM_RGB},${dim})`; x.fillRect(0, 0, c.width, c.height); }
    let mist = "4,6,12";
    try {
      const t = mkCanvas(16, 2);
      const tx = t.getContext("2d", { willReadFrequently: true });
      const hh = Math.max(1, Math.round(8 * k));
      tx.drawImage(sky, 0, sky.height - hh, sky.width, hh, 0, 0, 16, 1);
      tx.drawImage(gnd, 0, 0, gnd.width, hh, 0, 1, 16, 1);
      const px = tx.getImageData(0, 0, 16, 2).data;
      let r = 0, gg = 0, bb = 0;
      for (let q = 0; q < 32; q++) { r += px[q * 4]; gg += px[q * 4 + 1]; bb += px[q * 4 + 2]; }
      mist = `${Math.round(r / 32)},${Math.round(gg / 32)},${Math.round(bb / 32)}`;
      t.width = t.height = 0;
    } catch (e) {
    }
    warmRaster([sky, gnd]);
    return { sky, ground: gnd, d2, mist, dim };
  }
  function loadStageArt(stage, dpr = 1) {
    if (state.disabled) return Promise.resolve(null);
    const key = stage + "@" + dpr;
    const E0 = state.stages[key];
    if (E0) return E0.promise;
    const entry = { status: "loading", data: null, stage, t0: performance.now() };
    state.stages[key] = entry;
    entry.promise = (async () => {
      const man = await getManifest();
      const plan = r40StagePlan(man, stage);
      entry.base = state.imgDone || 0;
      entry.total = countPlanImages(plan);
      const out = { stage, dpr, hero: null, kinds: {}, mobByUnit: {}, props: {}, fronts: {}, fx: {}, names: [] };
      const fails = [];
      const baked = {};
      const bake = async (A) => { if (!baked[A.name]) { baked[A.name] = await bakeActor(A, dpr); out.names.push(A.name); } return baked[A.name]; };
      try { if (plan.hero) out.hero = await bake(plan.hero); } catch (e) { fails.push("hero " + e.message); }
      for (const kind of Object.keys(plan.kinds)) { try { out.kinds[kind] = await bake(plan.kinds[kind]); } catch (e) { fails.push(kind + " " + e.message); } }
      const mb = {};
      for (const unit of Object.keys(plan.mobs)) {
        const M = plan.mobs[unit];
        try {
          if (!mb[M.name]) { mb[M.name] = await bakeMob(M, dpr); out.names.push(M.name); }
          // 같은 그림을 여러 유닛이 쓰면(후백제 창병 · 관군) 캔버스는 함께 쓰고 유닛 표식만 따로 — 자세 고르기가 그 유닛의 전술(근접 · 사격 · 기병)을 따른다
          out.mobByUnit[unit] = mb[M.name].mob.unit === unit ? mb[M.name] : Object.assign({}, mb[M.name], { mob: Object.assign({}, mb[M.name].mob, { unit }) });
        } catch (e) { fails.push("mob " + M.name + " " + e.message); }
      }
      for (const nm of Object.keys(plan.props)) { try { out.props[nm] = await bake(plan.props[nm]); } catch (e) { fails.push(nm + " " + e.message); } }
      for (const nm of Object.keys(plan.plates)) { try { await nextFrame(); out.fronts[nm] = await r40BakePlate(plan.plates[nm], dpr, nm); out.names.push("bg_" + nm); } catch (e) { fails.push("bg " + nm + " " + e.message); } }
      for (const nm of Object.keys(plan.fx)) {
        try {
          const img = await loadImage(plan.fx[nm]);
          const view = R40_FX_VIEW[nm] || 0.4;
          await nextFrame();
          out.fx[nm] = { name: nm, img: prescale(img, view * Math.min(dpr, 1.5)), w: img.width * view, h: img.height * view };
          if (/^r40_slash/.test(nm)) { // 검기: 먹색 밑선용 실루엣(밝은 배경에서도 얇은 검기가 읽히게)
            const dk = mkCanvas(out.fx[nm].img.width, out.fx[nm].img.height);
            const dx = dk.getContext("2d");
            dx.drawImage(out.fx[nm].img, 0, 0);
            dx.globalCompositeOperation = "source-in";
            dx.fillStyle = "#080a14";
            dx.fillRect(0, 0, dk.width, dk.height);
            out.fx[nm].dark = dk;
          }
          warmRaster([out.fx[nm].img]);
          out.names.push(nm);
        } catch (e) { fails.push("fx " + nm + " " + e.message); }
      }
      if (fails.length) state.log.push(`stage${stage} 일부 실패 → 시대 원화로 대신: ${fails.join(" \xB7 ")}`);
      entry.status = "ready";
      entry.fails = fails;
      entry.data = out;
      state.log.push(`stage${stage} ready (${out.names.join("\xB7") || "-"})`);
      return out;
    })();
    return entry.promise;
  }
  function stageArtReady(stage, dpr = 1) {
    const E0 = state.stages[stage + "@" + dpr];
    return E0 && E0.status === "ready" ? E0.data : null;
  }
  function stageArtAny(stage, dpr = 1) {
    if (state.disabled) return null;
    const exact = stageArtReady(stage, dpr);
    if (exact) return exact;
    loadStageArt(stage, dpr);
    const pre = stage + "@";
    for (const k of Object.keys(state.stages)) if (k.startsWith(pre) && state.stages[k].status === "ready") return state.stages[k].data;
    return null;
  }
  function stageArtStatus(stage, dpr = 1) {
    const E0 = state.stages[stage + "@" + dpr];
    return E0 ? E0.status : "idle";
  }
  function releaseStageArt(keep = []) {
    let n = 0;
    const zero = (c) => { if (c && typeof c === "object" && "width" in c && typeof c.getContext === "function" && c.width) { c.width = 0; c.height = 0; n++; } };
    for (const key of Object.keys(state.stages)) {
      const E0 = state.stages[key];
      if (keep.includes(E0.stage) || E0.status === "loading") continue;
      const D = E0.data;
      if (D) {
        const acts = [D.hero, ...Object.values(D.kinds), ...Object.values(D.mobByUnit), ...Object.values(D.props)].filter(Boolean);
        for (const a of acts) { for (const c of Object.values(a.frames || {})) zero(c); for (const c of Object.values(a.white || {})) zero(c); }
        for (const f of Object.values(D.fronts)) { zero(f.sky); zero(f.ground); }
        for (const f of Object.values(D.fx)) { zero(f && f.img); zero(f && f.dark); }
      }
      delete state.stages[key];
    }
    if (n) state.log.push(`release: 지난 스테이지 캔버스 ${n}개 해제 (남김 ${keep.join("\xB7") || "-"})`);
    return n;
  }
  // 시대 묶음 + 스테이지 묶음 → 그리기용 한 벌(둘 중 하나가 바뀔 때만 새로 만든다 — 프레임당 할당 없음)
  var R40_VIEW_CACHE = { era: null, st: null, out: null };
  function r40ArtView(AS, dpr) {
    const SA = stageArtAny(R39_CUR_STAGE, dpr);
    if (!AS || !SA) return AS;
    const C = R40_VIEW_CACHE;
    if (C.era === AS && C.st === SA) return C.out;
    const V = Object.assign({}, AS);
    if (SA.hero) V.hero = SA.hero;
    if (Object.keys(SA.kinds).length) V.byKind = Object.assign({}, AS.byKind, SA.kinds);
    if (Object.keys(SA.mobByUnit).length) V.mobByUnit = Object.assign({}, AS.mobByUnit, SA.mobByUnit);
    if (Object.keys(SA.fronts).length && AS.bg) V.bg = Object.assign({}, AS.bg, { fronts: Object.assign({}, AS.bg.fronts, SA.fronts), d2: AS.bg.d2 || Math.min(dpr, 1.5) });
    V.r40 = SA;
    C.era = AS; C.st = SA; C.out = V;
    return V;
  }
  // ── 스테이지 이름표 · 해설 보정(임시 원화 표기 제거 · 새 보스)
  var R40_STAGE_TEXT0 = {};
  var R40_BOSS_ON = false; // 최종 보스전 중(증원 병사 이름표용)
  var R40_BOSS_PAT = {
    4: ["slash", "charge", "arrowfan", "slash", "stomp"],
    8: ["slash", "bombard", "charge", "slash", "stomp"],
    9: ["slash", "bombard", "charge", "slash", "stomp"]
  };
  var R40_BOSS_LABELS = {
    4: { slash: "거란 대도 가르기!", charge: "거란 선봉 돌진 베기!", arrowfan: "거란 궁기병 일제 사격!" },
    5: { slash: "신검의 쌍검 참격!", bombard: "후백제 투석 포격!", charge: "신검 돌진 베기!" },
    8: { slash: "일본군 군도 일섬!", bombard: "우금치 산포 포격!", charge: "총검 돌격 지휘!" },
    9: { slash: "토벌대장 군도 참격!", bombard: "토벌대 야포 포격!", charge: "토벌대 돌격 지휘!" }
  };
  // 2페이즈에 원화 · 이름 · 패턴이 바뀌는 최종 보스(체력 50%): ST.6 파두반(1361 홍건적) → 아지발도(1380 황산) / ST.7 용골대 기마 → 낙마 뒤 쌍도끼
  var R40_BOSS_PHASE2 = {
    6: { at: 0.5, name: "왜구 장수 아지발도", title: "1380년 황산에서 이성계와 맞선 왜구의 소년 장수 — 얼굴까지 갑옷으로 가려 화살이 통하지 않았다", pat: ["charge", "slash", "charge", "slash", "stomp"], labels: { slash: "아지발도의 장창 휘두르기!", charge: "아지발도 질풍 돌격!" }, hp: 0.62,
      toast: ["1380 · 왜구 장수 아지발도 난입!", "개경을 되찾은 지 열아홉 해 — 왜구 500척이 진포로 몰려왔다. 황산에서 그들의 대장과 맞선다"],
      line: "⚠️ 파두반이 쓰러졌다 — 그러나 1380년, 붉은 가면의 왜구 장수 아지발도가 달려든다!", fairy: "📜 1380년 최무선은 진포에서 화포로 왜구의 배 500척을 불태웠어요(진포대첩). 뭍으로 달아난 왜구를 이성계가 황산에서 물리쳤지요(황산대첩)." },
    7: { at: 0.5, name: "청 장수 용골대(낙마)", title: "말에서 떨어지자 쌍도끼를 뽑아 든 청의 선봉장(게임 설정)", pat: ["slash", "charge", "stomp", "slash", "charge"], labels: { slash: "용골대 쌍도끼 가르기!", charge: "쌍도끼 돌진!" }, hp: 0.5,
      toast: ["2페이즈 · 낙마한 용골대", "말이 쓰러졌다 — 용골대가 쌍도끼를 뽑아 들고 달려든다(게임 설정)"],
      line: "🪓 용골대의 말이 쓰러졌다! 쌍도끼를 뽑아 들었다 — 2페이즈!", fairy: null }
  };
  // 4시대 전선 보스의 대사 · 예고 문구를 스테이지에 맞춘다(R33 원문은 거란 · 여진 · 몽골 — ST.6 는 이름표만 바뀌므로 그대로 둔다)
  var R40_MID_TEXT = {
    5: {
      MB_SOSON: { labels: { cone: "견훤의 대도 가르기!", lunge: "후백제 철기 돌진!", volley: "후백제 궁수 일제 사격!", storm: "견훤의 호령 연격!" }, toast: ["1막 보스 · 후백제 왕 견훤", "927 공산 — 신라를 친 견훤의 대군이 왕건을 에워쌌다"], p2line: "🗡️ 견훤: '왕건을 사로잡아라!' — 분노 2페이즈!", fairy: "📜 927년 공산 전투 — 고려는 크게 졌고, 신숭겸 · 김락 같은 장수들이 왕건을 지키다 전사했어요." },
      MB_AGUDA: { labels: { cone: "후백제 선봉 도끼 내려찍기!", charge: "후백제 기병 돌격!", lunge: "도끼 돌진 베기!", storm: "선봉 도끼 폭풍!", dash3: "3연 도약 참격!" }, toast: ["2막 보스 · 후백제 고창 공격군", "930 고창(안동) — 여기서 전세가 뒤집힌다"], p2line: "🪓 후백제 선봉의 포효! 2페이즈!", fairy: "📜 930년 고창(안동) 전투에서 고려는 후백제를 크게 이겼어요. 안동의 호족들이 고려를 도왔지요." },
      MB_SARTAI: { labels: { volley: "신검군 궁수 일제 사격!", lunge: "신검군 돌진 베기!", cone: "신검군 장수 참격!", charge: "신검군 기병 돌격!", dash3: "3연 돌격!", storm: "회오리 연격!" }, toast: ["3막 보스 · 신검의 반란군 장수", "935 — 신검이 아버지 견훤을 금산사에 가두고 왕위를 빼앗았다"], p2line: "🏹 신검군 장수의 분노 — 2페이즈!", fairy: "📜 935년 견훤은 금산사를 빠져나와 고려에 귀부했고, 같은 해 신라 경순왕도 나라를 고려에 바쳤어요." }
    }
  };
  (() => {
    const S = R39_STAGES;
    Object.assign(S[4].over, { heroTitle: "발해 건국 영웅 대조영", bossName: "거란군 선봉 대장", bossTitle: "926년 발해의 수도 상경 용천부를 에워싼 거란(요)군의 대장(게임 설정)", enemyName: "당나라 추격 병사" });
    S[4].bossUnits = { TANG_SHIELD: "거란 보병(임시 원화: 당군)", HORSE_ARCHER: "거란 기마 궁수(임시 원화: 당군)" };
    S[4].story[3] = S[4].story[3].concat(["📜 926년 — 거란(요)의 야율아보기가 발해로 쳐들어왔어요. 해동성국 발해의 마지막 싸움이에요!"]);
    Object.assign(S[5].over, { heroTitle: "고려 태조 왕건", bossName: "후백제 왕 신검" });
    S[5].mids = Object.assign({}, S[5].mids, { 0: { name: "후백제 왕 견훤", title: "927년 공산에서 고려군을 크게 깨뜨린 후백제의 왕 — 신숭겸이 왕건을 대신해 싸우다 전사했다" } });
    S[5].units = { KHITAN_INF: "후백제 창병", JURCHEN_INF: "후백제 창병", WAKOU_SWORD: "후백제 창병", REDTURBAN_INF: "신검군 창병", REDTURBAN_ELITE: "신검군 정예 창병", JURCHEN_CAV: "후백제 기병", MONGOL_RIDER: "후백제 돌격 기병" };
    Object.assign(S[8].over, { heroTitle: "녹두장군 전봉준" });
    S[8].units = {};
    Object.assign(S[9].over, { heroTitle: "대한독립군 사령관 홍범도" });
    S[10].mids = { 1: { name: "일본군 헌병대장", title: "의열단과 한인애국단을 쫓던 일제 헌병대(게임 설정)" }, 2: { name: "관동군 연대장", title: "한중 연합군과 맞선 일본 관동군(게임 설정)" } };
    R40_ACTS[4][3] = ["최종막 · 후삼국의 개막 그리고 926", "900 후백제 · 901 후고구려 — 북쪽에서는 거란이 발해로 밀려든다"];
    // 4시대 전선 보스 원문 보관(스테이지가 바뀔 때 r40StageText 가 되돌린다)
    (MIDBOSS_R33[4] || []).forEach((M) => { R40_STAGE_TEXT0[M.key] = { labels: M.labels, toast: M.toast, p2line: M.p2line, fairy: M.fairy }; });
  })();
  // 4시대 전선(구역) 안내 · 전선 미션 문구도 ST.5 에서는 후삼국 통일전으로(ST.6 의 전선 개편은 다음 라운드)
  var R40_FRONT_TEXT = {
    5: {
      khitan: { toast: ["1막 · 927 공산 전투", "팔공산 — 견훤의 대군이 왕건을 에워싼다"], fairy: "📜 927년 견훤이 신라 경주를 치고 돌아가는 길, 왕건은 공산(팔공산)에서 그를 막아섰지만 크게 졌어요. [공]산!" },
      jurchen: { toast: ["2막 · 930 고창 전투", "고창(안동) — 고려가 전세를 뒤집는다"], fairy: "📜 930년 고창(안동) 전투 — 안동 호족들의 도움으로 고려가 후백제를 크게 이겼어요. [고]창!" },
      mongol: { toast: ["3막 · 935 견훤 귀부 · 신라 항복", "신검에게 쫓겨난 견훤이 고려로 — 경순왕도 나라를 바친다"], fairy: "📜 935년 견훤은 맏아들 신검에게 왕위를 빼앗기고 금산사에 갇혔다가 고려로 넘어왔어요. 같은 해 신라 경순왕도 고려에 항복했지요. [훤 · 신]!" },
      wakou: { toast: ["최종막 · 936 일리천 전투", "일리천(구미) — 신검의 후백제군과 마지막 결전"], fairy: "📜 936년 일리천 — 고려군 앞에 견훤이 서자 후백제 장수들이 싸울 뜻을 잃었어요. [일]리천!" },
      redturban: { toast: ["최종막 · 936 후삼국 통일", "신검의 본진을 무너뜨려라"], fairy: "📜 신검이 항복하면서 후삼국은 고려로 통일되었어요(936). [공-고-훤-신-일]을 기억하세요!" }
    }
  };
  var R40_MISSION_TEXT = {
    5: { jurchen: { title: "고창 전투 — 전세 역전", goal: "25초 안에 후백제군 10명 격파" }, mongol: { title: "후백제 기병 돌격 저지", goal: "패링 · 강타로 후백제 기병 5기 격파" }, wakou: { title: "일리천 선봉 연격", goal: "끊기지 않고 20콤보" }, redturban: { title: "신검 본진 돌파", goal: "피격 2회 이하로 돌파" } }
  };
  var R40_FRONT_TEXT0 = null;
  var r40StageText = (stage) => {
    const T = R40_MID_TEXT[stage] || {};
    (MIDBOSS_R33[4] || []).forEach((M) => Object.assign(M, R40_STAGE_TEXT0[M.key], T[M.key] || {}));
    if (!R40_FRONT_TEXT0) { // 원문 보관(첫 호출 때 한 번)
      R40_FRONT_TEXT0 = { f: {}, m: {} };
      Object.keys(R31_FRONTS).forEach((k) => { R40_FRONT_TEXT0.f[k] = { toast: R31_FRONTS[k].toast, fairy: R31_FRONTS[k].fairy }; });
      Object.keys(R31_MISSIONS).forEach((k) => { R40_FRONT_TEXT0.m[k] = { title: R31_MISSIONS[k].title, goal: R31_MISSIONS[k].goal }; });
    }
    const F = R40_FRONT_TEXT[stage] || {}, M2 = R40_MISSION_TEXT[stage] || {};
    Object.keys(R31_FRONTS).forEach((k) => Object.assign(R31_FRONTS[k], R40_FRONT_TEXT0.f[k], F[k] || {}));
    Object.keys(R31_MISSIONS).forEach((k) => Object.assign(R31_MISSIONS[k], R40_FRONT_TEXT0.m[k], M2[k] || {}));
  };
  // ── 컷신 원화 28장: 샷마다 art(그림) + over(그림 위 제목) · 새 컷신 3편(발해 멸망 · 만부교 · 간도 참변) · 새 샷 2개(삼전도 02b · 우금치 03)
  var c40Art = (name) => "assets/cine/r40_" + name + ".webp";
  var c40Fallback = (title) => (S, t, u) => { c40Sky(S, "#020617", "#1e293b"); c40Title(S, title, 250, 40, "#e2e8f0", c40U(t, 0.2, 1)); };
  var c40Tag = (txt, sub) => (S, t, u) => { const a = c40U(t, 0.5, 1.3); c40Title(S, txt, 92, 46, "#fde68a", a); if (sub) c40Title(S, sub, 140, 22, "#e2e8f0", a * 0.95); };
  (() => {
    const C = R40_CINE;
    const art = (key, i, name, cap, over) => { const sh = C[key].shots[i]; sh.art = c40Art(name); if (cap) sh.cap = cap; if (over) sh.over = over; };
    art("gungye", 0, "gungye_01", "철원 — 스스로 미륵이라 칭한 궁예는 '관심법'으로 마음을 읽는다며 신하들을 떨게 했다. 사람들은 숨을 죽였다.");
    art("gungye", 1, "gungye_02", "죄 없는 신하도, 왕비와 두 아들도 철퇴 아래 스러졌다. 민심은 궁예를 떠났다.");
    art("gungye", 2, "gungye_03", "918년 — 홍유 · 배현경 · 신숭겸 · 복지겸이 왕건을 왕으로 추대했다. 궁예는 쫓겨나고 새 나라 '고려'가 섰다. 남쪽에는 후백제의 견훤 — 공산 · 고창 · 일리천으로!", c40Tag("918 · 고려 건국"));
    art("goryeo", 0, "goryeo_01");
    art("goryeo", 1, "goryeo_02", null, c40Tag("고려 건국! 후삼국 통일!", "918 → 936"));
    art("ajibaldo", 0, "ajibaldo_01", "아지발도는 쓰러지지 않았다 — 얼굴까지 갑옷으로 감싼 그에게는 화살이 박힐 틈이 없었다.");
    art("ajibaldo", 1, "ajibaldo_02", "1380년 황산 — 이성계가 활시위를 당긴다. 노릴 곳은 투구 꼭지 하나…");
    art("snipe_hit", 0, "snipe_hit_01", "쐐애액 — 이성계의 화살이 투구 꼭지를 맞혔다. 투구가 벗겨지고 앳된 얼굴이 드러났다!");
    art("snipe_hit", 1, "snipe_hit_02", null, c40Tag("황산대첩 · 1380"));
    art("snipe_dodge", 0, "snipe_dodge_01");
    art("wihwado", 0, "wihwado_01");
    art("wihwado", 1, "wihwado_02", "'말머리를 돌려라!' — 개경으로 돌아온 이성계는 권력을 잡았고, 1392년 새 나라 조선을 세웠다. 1394년 한양 천도 — 이제 STAGE 7, 조선의 시대로!", c40Tag("1388 위화도 회군 → 1392 조선 건국"));
    // 삼전도 4샷: 출성 → 삼배구고두례 → (새) 이마가 땅에 닿는 순간 → 삼전도비
    art("samjeondo", 0, "samjeondo_01", "1637년 1월 30일 — 남한산성에서 버틴 지 40여 일. 인조는 임금의 옷 대신 남색 옷을 입고 서문으로 걸어 나왔다.");
    art("samjeondo", 1, "samjeondo_02");
    C.samjeondo.shots.splice(2, 0, { d: 5200, art: c40Art("samjeondo_02b"), cap: "쿵 — 쿵 — 쿵. 이마가 언 땅에 닿을 때마다 나라의 자존심도 함께 내려앉았다. (피 흘리는 묘사는 실록에 없는 게임 연출이다.)",
      sfx: [[0.5, "thudHit2", { v: 1 }], [0.55, "stomp", { v: 0.9 }], [2.1, "thudHit2", { v: 1 }], [2.15, "stomp", { v: 0.9 }], [3.7, "megaCrash", { v: 0.8 }]],
      shake: (t) => (t > 0.5 && t < 0.85) || (t > 2.1 && t < 2.45) ? 14 : t > 3.7 && t < 4.2 ? 20 : 0, draw: c40Fallback("삼배구고두례") });
    art("samjeondo", 3, "samjeondo_03", "조선은 청과 군신 관계를 맺었고, 수많은 백성이 끌려갔다. 청은 그 자리에 승전비(삼전도비)를 세우게 했다. 이 아픔을 새기고 — 다음 시대로.", c40Tag("삼전도의 굴욕 · 1637"));
    // 우금치 4샷: 돌격 → 기관총 → (새) 싸움이 끝난 고개 → 압송되는 전봉준
    art("gatling", 0, "gatling_01");
    art("gatling", 1, "gatling_02");
    C.gatling.shots.splice(2, 0, { d: 6400, art: c40Art("gatling_03"), cap: "수십 차례의 돌격 끝에 우금치는 조용해졌다. '새야 새야 파랑새야, 녹두밭에 앉지 마라…' — 사람들은 노래로 그날을 기억했다.", sfx: [[0.4, "buddhaBell", { v: 0.6, r: 0.8 }]], draw: c40Fallback("우금치 · 1894. 11") });
    art("gatling", 3, "gatling_04", "전봉준은 그해 12월 순창에서 붙잡혀 서울로 압송되었고, 이듬해(1895) 처형되었다. 사람들은 그를 '녹두장군'이라 부르며 오래도록 기억했다.");
    art("sujagi", 0, "sujagi_01");
    art("sujagi", 1, "sujagi_02");
    art("sujagi", 2, "sujagi_03");
    C.balhae = { shots: [{ d: 9000, art: c40Art("balhae_01"), cap: "926년 — 거란의 대군이 상경 용천부를 에워쌌다. 해동성국 발해는 15대 229년 만에 무너졌다. (백두산 대분화는 946년 무렵의 일로, 멸망의 직접 원인은 아니라는 것이 통설 — 이 장면은 게임 연출이다.)",
      sfx: [[0.3, "megaCrash", { v: 0.8 }], [0.5, "thunder1", { v: 0.8 }], [3.4, "buddhaBell", { v: 0.6, r: 0.7 }]], shake: (t) => t > 0.3 && t < 1.1 ? 12 : 0, over: c40Tag("926 · 발해 멸망", "698 대조영의 건국에서 229년"), draw: c40Fallback("926 · 발해 멸망") }] };
    C.manbugyo = { shots: [{ d: 8600, art: c40Art("manbugyo_01"), cap: "훗날의 일 — 942년, 거란이 낙타 50마리를 보내오자 태조는 '발해를 멸망시킨 무도한 나라'라며 사신을 유배 보내고 낙타를 만부교 아래 매어 굶겨 죽였다(만부교 사건). 지금은 936년 — 마지막 결전, 일리천으로!",
      sfx: [[0.3, "missionGong", { v: 0.6 }], [5.6, "warHorn", { v: 0.8, r: 0.95 }]], over: c40Tag("942 · 만부교 사건", "훗날의 일 — 태조의 북진 · 거란 배척"), draw: c40Fallback("942 · 만부교 사건") }] };
    C.gando = { shots: [
      { d: 7200, art: c40Art("gando_01"), cap: "청산리의 승리 뒤 — 패한 일본군은 간도의 한인 마을을 불태우고 수많은 사람을 해쳤다(간도 참변 · 1920).", sfx: [[0.3, "buddhaBell", { v: 0.6, r: 0.7 }]], draw: c40Fallback("간도 참변 · 1920") },
      { d: 8600, art: c40Art("gando_02"), cap: "독립군은 러시아 자유시로 옮겨 갔다가 큰 희생을 치렀고(1921 자유시 참변), 다시 3부로 뭉쳤다. 1925년 미쓰야 협정이 그들을 옥죄었다 — [봉-청-간-자-삼-미]. 그래도 싸움은 끝나지 않는다.", sfx: [[4.8, "warHorn", { v: 0.7, r: 1.1 }]], over: c40Tag("봉 · 청 · 간 · 자 · 삼 · 미", "1920 ~ 1925"), draw: c40Fallback("봉-청-간-자-삼-미") }
    ] };
  })();
  var R40_SNIPE_ART = { bg: c40Art("snipe_bg"), idle: "assets/boss/st06_boss_ajibaldo_idle.webp", unmasked: "assets/boss/st06_boss_ajibaldo_unmasked.webp" };
  // 이 층이 읽는 원화 전부(220장) — file:// 내장 목록 · 감사 훅(__RELIC_DEV.r40artFiles)용
  var r40AllArtFiles = () => {
    const set = {};
    const add = (f) => { if (f) set[f] = 1; };
    for (const st of [1, ...Object.keys(R40_STAGE_ART).map(Number)]) {
      const P = r40StagePlan({ files: {} }, st);
      for (const A of [P.hero, ...Object.values(P.kinds), ...Object.values(P.mobs), ...Object.values(P.props)]) if (A) Object.values(A.files).forEach(add);
      Object.values(P.plates).forEach(add);
      Object.values(P.fx).forEach(add);
    }
    for (const k of Object.keys(R40_CINE)) for (const sh of R40_CINE[k].shots) add(sh.art);
    Object.values(R40_SNIPE_ART).forEach(add);
    actorFiles(5, "hero", "hero").filter((f) => /\.webp$/.test(f)).forEach(add);
    return Object.keys(set).sort();
  };
  Object.assign(BUILTIN.files, Object.fromEntries(r40AllArtFiles().map((f) => [f, {}])));
