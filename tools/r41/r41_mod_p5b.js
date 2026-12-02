
  // ═══════════ [R41 P5] P5-B 통합 마감(모듈 범위) — 콤보 단수 해금 · 단계별 타격 · 압박 연출 · 최종 사령관 · UI 표 ═══════════
  // ── ① 레벨 기반 콤보 단수: 3단(기본) → 4단(Lv.6 · 26격파) → 5단(Lv.10 · 76격파 피니시). 레벨은 스테이지마다 1로 돌아간다(P5-D) — 스테이지마다 3 → 4 → 5단이 차례로 열린다.
  //    퀴즈 무기 등급은 '선행 해금'(TI.2 = 4단 · TI.3 = 5단 — 그 스테이지 동안만: 무기 등급은 스테이지마다 1로 돌아간다).
  //    레벨과 무기 등급이 함께 그 단수에 닿으면 '공명' — 그 단의 타격 피해 ×1.12 · 전용 FX 한 겹 더.
  var R41_COMBO = { lv4: 6, lv5: 10, tier4: 2, tier5: 3, resoK: 1.12 };
  var r41ComboSt = (g) => {
    const st = g.stats || {}, lv = st.level || 1, t = st.weaponTier || 1, C = R41_COMBO;
    const byLv = lv >= C.lv5 ? 5 : lv >= C.lv4 ? 4 : 3;
    const byT = t >= C.tier5 ? 5 : t >= C.tier4 ? 4 : 3;
    return { max: Math.max(byLv, byT), byLv, byT, reso: Math.min(byLv, byT), lv, tier: t };
  };
  // 옛 판정(r41Lv >= SKILL_LV.finisher / rush)은 그대로 두고 값만 새 규칙으로 돌려준다 — 4단이 열렸으면 3, 5단이 열렸으면 4
  r41Lv = (g) => { const m = r41ComboSt(g).max; return m >= 5 ? SKILL_LV.rush : m >= 4 ? SKILL_LV.finisher : Math.min(g.stats.level || 1, SKILL_LV.finisher - 1); };
  // 이번 타격이 몇 단째인가(3 · 4 · 5 — 그 밖은 0): 질풍연참 마무리 = 5단
  var r41StepOf = (g, p) => p.rush ? p._fin ? 5 : 0 : p._atkSrc === "combo" && p.comboStep >= 3 ? p.comboStep : 0;
  var r41ResoK = (g) => {
    const p = g.player;
    const cs = p && p.rush && p._fin ? 5 : g._comboStep >= 4 && p && p.comboStep === 4 ? 4 : 0; // 4단 = 정규 4타와 마지막 타 자리의 갈래(내려찍기 · 관통 돌진)
    return cs && r41ComboSt(g).reso >= cs ? R41_COMBO.resoK : 1;
  };
  // 기술 해금 표: Lv.3 = 돌진 진화만 · 4단 / 5단 콤보는 새 레벨로 옮긴다(총기 주인공은 사격 이름으로)
  SKILL_UNLOCKS[3] = { kind: "EVOLVE", melee41: true, title: "돌진 진화 · DASH LINK", short: "돌진 진화", key: "K → J", desc: "돌진은 더 멀리 · 더 세게! 돌진 뒤 J 는 곧바로 3타(DASH LINK)로 이어져요", color: "#38bdf8", color2: "#0ea5e9" };
  delete SKILL_UNLOCKS[4];
  delete R31_SKILL_E2[3];
  SKILL_UNLOCKS[R41_COMBO.lv4] = {
    kind: "EVOLVE", combo41: 4, color: "#fbbf24", color2: "#b45309", key: "J 4연타",
    get title() { return r41Gun() ? "4단 사격 해금 · " + (r41Gun() === "ssang" ? "회전 양방향 난사" : "근접 산탄") : "4단 콤보 해금 · 강타 피니시"; },
    get short() { return r41Gun() ? "4단 사격" : "4단 콤보"; },
    get desc() { return (r41Gun() ? "J 연타가 4단까지 이어져요 — 4단은 넓게 퍼지는 강한 사격!" : "J 연타가 4단까지 이어져요 — 4단은 앞뒤를 쓸어 버리는 묵직한 강타!") + " 퀴즈로 무기를 TI.2 로 올리면 '공명'으로 더 세져요"; }
  };
  SKILL_UNLOCKS[R41_COMBO.lv5] = {
    kind: "EVOLVE", combo41: 5, color: "#f43f5e", color2: "#9f1239", key: "J 5연타",
    get title() { return r41Gun() ? "5단 사격 해금 · " + (r41Gun() === "ssang" ? "시한폭탄 기폭" : "관통 저격") : "5단 콤보 해금 · 질풍연참 피니시"; },
    get short() { return r41Gun() ? "5단 사격" : "5단 피니시"; },
    get desc() { return (r41Gun() ? "4단 뒤 J 한 번 더 — 화면을 꿰뚫는 마무리 사격!" : "4단 뒤 J 한 번 더 — 다섯 줄기 연참 끝에 시대의 시그니처가 터져요!") + " 무기 TI.3 이면 '공명'"; }
  };
  R31_SKILL_E2[R41_COMBO.lv4] = { kind: "EVOLVE", combo41: 4, title: "4단 콤보 해금 · 곰의 내려찍기", short: "4단 콤보", key: "J 4연타", desc: "J 연타가 4단까지 — 4단은 칼을 높이 들었다 땅을 내려찍는 곰의 일격(곰 · 천둥)! 무기 TI.2 면 '공명'", color: "#facc15", color2: "#ca8a04" };
  var R41_COMBO_NAME = { 4: ["4단 콤보", "4단 사격"], 5: ["5단 피니시", "5단 사격"] };
  // 근접 전용 해금(돌진 진화)은 총기 주인공에게 알리지 않는다 — 배너(announceSkill) · HUD 의 '다음 기술' 안내 모두
  var r41SkillFor = (U) => U && !(U.melee41 && r41Gun()) ? U : null;
  nextSkillOf = (lv, era) => {
    const ks = Object.keys(SKILL_UNLOCKS).map(Number).filter((k) => k > lv && r41SkillFor(skillUnlockOf(k, era))).sort((a, b) => a - b);
    return ks.length ? { lv: ks[0], short: skillUnlockOf(ks[0], era).short } : null;
  };
  var R41_CB_CLS = { lock: "r41-cb-lock", early: "r41-cb-early", open: "r41-cb-open", reso: "r41-cb-reso" }; // HUD 단수 칩의 상태 → 모양(r41_css.css)

  // ── ② 콤보 3 · 4 · 5단의 타격 계층(60fps 프레임): 히트스톱 90 → 120 → 150ms · 셰이크 · 방향 킥 · 줌 · 수묵 리본 굵기 / 겹 · 먹물
  var R41_STEP = {
    3: { stop: 5.4, trauma: 0.62, kick: 6, zoom: 0.016, inkW: 1.16, inkMs: 300, splat: 5, echo: 0, pool: 0.5, lvl: 2, fx: 1.12 },
    4: { stop: 7.2, trauma: 0.9, kick: 9, zoom: 0.03, inkW: 1.46, inkMs: 340, splat: 9, echo: 1, pool: 0.95, lvl: 2, fx: 1.24 },
    5: { stop: 9, trauma: 1, kick: 12, zoom: 0.05, inkW: 1.86, inkMs: 430, splat: 15, echo: 2, pool: 1.45, lvl: 3, fx: 1.3, slow: 10, flash: 0.26, vy: 7 }
  };
  var R41_STEP0 = { inkW: 1, inkMs: 0, splat: 0, echo: 0, pool: 0, lvl: 0 };
  var r41StepInk = (g, p) => R41_STEP[r41StepOf(g, p)] || R41_STEP0;

  // ── ③ 스테이지 압박 표(내부 id): 6 = 고려 외침(척준경) · 7 = 임진왜란
  //    cdK = 적 재공격 간격 배율 · teleK = 예고 시간 배율 · spdK = 이동 속도 · atk = 동시 공격 +n · dmgK = 평타 피해 배율(무쌍 35% 위에 곱한다)
  //    reinforce = 남은 적이 이 수 이하면 다음 웨이브 합류 · gap = 웨이브 사이 틱 · bar = 엇박자 한 마디(틱): 원거리 → 근접 → 특수(기병 · 중장 · 방패)
  var R41_PRESS = {
    6: { cdK: 0.72, teleK: 0.92, spdK: 1.1, atk: 2, dmgK: 1.2, reinforce: 12, gap: 14, bar: 132, mul: 3.2, cap: 18, surge: 1.3, name: "외침의 파도" },
    7: { cdK: 0.74, teleK: 0.9, spdK: 1.1, atk: 1, dmgK: 1.2, reinforce: 18, gap: 14, bar: 132, surge: 1.34, siege: [1200, 2400, 3120], name: "왜군의 총공세" }
  };
  var R41_PRESS_OFF = { v: (() => { try { return /(?:^|[?&])r41press=0(?:&|$)/.test(location.search); } catch (e) { return false; } })() }; // ?r41press=0 = 압박 끄기(비교 측정용)
  var r41Press = () => R41_CAP_OFF || R41_PRESS_OFF.v ? null : R41_PRESS[R39_CUR_STAGE] || null;
  var R41_ROLE = { ranged: "ranged", mg: "ranged", pike: "melee", rusher: "melee", shield: "special", heavy: "special", cavalry: "special" };
  var R41_BEAT = ["ranged", "melee", "special"];
  var R41_BEAT_NAME = { 6: ["화살비", "창칼 돌격", "기병 · 중장 돌격"], 7: ["철포 일제 사격", "창칼 돌격", "무사 · 기마 돌격"] };
  var r41RoleOf = (en) => { const S = en.unit ? UNIT_SPECS[en.unit] : null; return en.isMidBoss ? null : en.elite ? "special" : S ? R41_ROLE[S.tactic] || "melee" : "melee"; };
  { // 동시 공격 · 증원(P1 의 함수 위에 스테이지 압박을 덮는다) · ST.6 의 머릿수 / 상한(격파 목표 r41KillGoal 도 같은 표를 읽는다)
    const maxAtk0 = r41MaxAtk, rein0 = r41ReinforceAt;
    r41MaxAtk = (g) => maxAtk0(g) + (r41Press() ? r41Press().atk : 0);
    r41ReinforceAt = (g) => { const K = r41Press(); return K && K.reinforce ? Math.max(rein0(g), K.reinforce) : rein0(g); };
    if (!R41_PRESS_OFF.v) R41_STAGE[6] = Object.assign({}, R41_STAGE[6], { cap: R41_PRESS[6].cap, mul: R41_PRESS[6].mul });
  }

  // ── ④ 척준경(ST.6 · 내부 6): 공격 간격 · 선딜 단축 · 전진 돌진(charge) · 연속 베기(cleave_hit) · 청룡 3연 파동(dragon_stance)
  var R41_CHEOK = { stage: 6, durK: 0.8, hitCut: 1, stepVx: 8, finVx: 16, dashCdK: 0.7, dashVxK: 1.16, cleaveN: 2, cleaveGap: 4, cleaveK: 0.72, pulses: 3, pulseGap: 9, pulseR: [220, 300, 380], ultPulses: 3 };
  var r41Cheok = () => R39_CUR_STAGE === R41_CHEOK.stage && !r41Gun();

  // ── ⑤ 1945 조선총독부 최종 사령관: 기갑 대장군(로봇)의 패턴 · 문구에서 분리한 전용 3페이즈
  //    1P 군도(軍刀) — 일섬 · 돌진 베기 · 십자 참격 / 2P 서치라이트 — 조준 사격 · 제압 사격 · 포격 요청 / 3P 흑적 폭주 — 먹빛 파동 · 연속 돌진
  var R41_F45 = {
    art: "assets/boss/st11_boss_final1945_idle.webp",
    pal: { inkOuter: "#07060a", primary: "#b3121d", secondary: "#f43f5e", core: "#ffe4e6", pool: ["190,24,40", 0.34] },
    phases: {
      1: { patterns: ["f45slash", "f45dash", "f45cross", "f45slash", "f45dash"] },
      2: { at: 0.66, patterns: ["f45aim", "f45search", "f45slash", "f45shell", "f45aim"], field: "PHASE 2 · 서치라이트 점등", banner: "2페이즈 · 서치라이트 제압 사격",
        line: "「탐조등을 켜라! 경성의 밤에 숨을 곳은 없다 — 한 놈도 놓치지 마라!」", tip: "🔦 붉은 조준선이 굳는 순간 옆으로! 탐조등 빛이 멈추면 그 자리에 총탄이 쏟아져요" },
      3: { at: 0.33, patterns: ["f45burst", "f45dash", "f45cross", "f45burst", "f45aim"], field: "PHASE 3 · 흑적 폭주", banner: "3페이즈 · 흑적 폭주(黑赤暴走)",
        line: "「제국은 무너지지 않는다… 이 군도가 부러질 때까지는!」", tip: "🩸 검붉은 먹빛 줄기 사이 빈틈으로! 사령관에게서 멀어질수록 틈이 넓어져요" }
    },
    labels: { f45slash: "군도 일섬(一閃)!", f45dash: "군도 돌진 베기!", f45cross: "십자 참격!", f45aim: "권총 조준 사격!", f45search: "탐조등 제압 사격!", f45shell: "포격 요청 — 착탄 주의!", f45burst: "흑적 폭주(黑赤暴走)!" },
    intro: "📜 1945년 8월 — 35년 식민 통치의 마지막 밤이에요. 총독부의 사령관은 군도와 탐조등으로 끝까지 버텨요. (최종 사령관은 게임 설정이에요)"
  };
  var r41F45On = () => R39_CUR_STAGE === 10 && r41Has(R41_F45.art);
  var R41_F45_STAT = { sig: 0, fx: 0, pose: {}, log: [] };

  // ── ⑥ 행주산성의 백성: 투석(포물선 · 고정 8칸)
  var R41_STONE = [];
  for (let i = 0; i < 8; i++) R41_STONE.push({ on: false, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, rot: 0, dir: 1, tgt: null, k: 0, t: 0, seed: 0 });
  var R41_STONE_I = { v: 0 };
  var R41_STONE_STAT = { thrown: 0, hits: 0, drawn: 0 };
  var R41_SNIPE_AT = { x: 300, y: 330 }; // 이성계 저격: 날아가는 화살의 출발점(전경 원화가 그려지면 그 활의 자리)
  var R41_SNIPE_FG = { x: -64, y: 116, sc: 0.9, bow: [452, 196], n: 0, last: null }; // 전경 원화의 자리 · 크기 · 활의 화살 끝(원화 512 좌표) · 그린 횟수
  R41_ALLY.women = Object.assign({}, R41_ALLY.women, { reach: 250, cd: 70, stoneT: 20 });

  // ── ⑦ K.O. 누적 구간(우측 상단 엠블럼): 옛 50 / 100 / 200 / 300 에 500 / 750 / 1000 을 더한다 · 구간 이름
  R41_KO_MILE.push(500, 750, 1000);
  var R41_KO_RANK = [[1000, "천인참(千人斬)"], [750, "만부부당"], [500, "일기당천"], [300, "전장의 귀신"], [200, "파죽지세"], [100, "백인대장"], [50, "선봉"]];
  var r41KoRank = (n) => { for (let i = 0; i < R41_KO_RANK.length; i++) if (n >= R41_KO_RANK[i][0]) return R41_KO_RANK[i]; return null; };
  var r41KoNext = (n) => { for (let i = 0; i < R41_KO_MILE.length; i++) if (n < R41_KO_MILE[i]) return { next: R41_KO_MILE[i], prev: i ? R41_KO_MILE[i - 1] : 0 }; return null; };
  var R41_KO_DOM = true; // K.O. 숫자는 DOM 엠블럼(우측 상단)이 그린다 — 캔버스는 구간 달성 먹 섬광만

  // ── ⑧ 화면 중앙 스테이지 콜아웃(스테이지 시작 · 막 전환): 번호 · 이름 · 부제. 1.9초 — 입력 · 판정에 관여하지 않는다(pointer-events: none)
  var R41_CALL = { on: true, ms: 1900, gap: 360 };
  var r41CallText = (st, zi, act) => {
    const S = R39_STAGES[st] || {}, Z = S.zones || [], O = S.over || {};
    let name = O.name || "";
    try { name = r39EraObjFor(S.era, st).name || name; } catch (e) {}
    const leg = R41_LEG_OF[st] ? "2부" : R41_LEG2[st] ? "1부" : "";
    const z = zi >= 0 ? Z[Math.min(3, zi)] : null;
    if (zi < 0) return { kind: "stage", no: r41Pad2(st), leg, title: name, sub: O.subTitle || (Z.length ? Z.map((q) => q.name).join(" · ") : ""), year: Z.length ? Z[0].year + " ~ " + Z[Z.length - 1].year : "" };
    if (act && act[0]) return { kind: "act", no: r41Pad2(st), leg, title: String(act[0]), sub: String(act[1] || (z ? z.name : "")), year: z ? z.year : "" };
    return { kind: "act", no: r41Pad2(st), leg, title: (zi + 1) + "막 · " + (z ? z.name : name), sub: zi === 3 ? "최종막 — 이 싸움터의 우두머리가 기다린다" : name, year: z ? z.year : "" };
  };

  // ── ⑨ UI 기준 색(수묵 먹 · 혈홍 · 금장) — HUD 틀은 hudFrame(이 조각 뒤쪽에서 덮는다) · 모양은 r41_css.css
  var R41_UI = { gold: "#c9a24a", goldHi: "#f6e3a1", goldLo: "#6f5220", blood: "#b3121d", ink: "#08070b" };
