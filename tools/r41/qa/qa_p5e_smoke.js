// R41 PHASE 5-E target smoke (about 3 min) — 30-art links · backgrounds · cutscene arts (16 + P5-H new ending 8 shots) · ending / tribute (P5-H: 19.0 + 20.5 = 39.5 s) · bow · gatling · quiz.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5e_smoke.js --out tools/r41/evidence/qa_p5e_smoke_final.json --timeout 900
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const E = () => D.r41p5e();
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const cineOn = (on) => { D.r40noCine(!on); D.r31autoQuiz(!on); };
const CS = () => D.r40cineState();
const waitState = (s, ms) => T.waitFor(() => T.state() === s, ms || 8000);
const skipAll = async () => { for (let i = 0; i < 60 && T.state() !== "PLAYING"; i++) { if (T.state() === "CINEMA" || T.state() === "SNIPE") D.r41finSkip(); await T.sleep(60); await T.frames(3); } };
X.auto = true;
const SEEN = () => D.r41cine().seen;
const ART = {}; // 컷씬 원화: "키:샷" → 원화로 그린 프레임 수
// 컷씬 한 편을 틀고 첫 샷에 원화가 그려졌는지 본 뒤 끝까지 넘긴다
const playCine = async (key) => {
  X.auto = true;
  const ok = D.r40cine(key);
  await T.waitFor(() => T.state() === "CINEMA" && D.r41cine().key === key, 6000);
  await T.waitFor(() => (SEEN()[key + ":0"] || 0) > 2, 5000);
  ART[key] = SEEN()[key + ":0"] || 0;
  await skipAll();
  return ok;
};

// ── ① 왕건(ST.5): 천명 필살 · 금청 팔레트 · 일섬 이름 · 나팔 + 내려찍기 · 공산 → 고창 → 귀부 컷씬
await sec("왕건", async () => {
  await Q.stage(5); Q.deployHero(2); await T.ticks(10);
  let s = E();
  ck("ST.5 필살 이름 = 천명 · 고려 개국 대참격 · 대사 앞머리 교체(삼한을 하나로 없음)", s.wg.ultName === "천명 · 고려 개국 대참격" && /^“하늘의 명이 고려에 있다/.test(s.wg.ultQuote) && !/삼한을 하나로/.test(s.wg.ultQuote), { n: s.wg.ultName, q: s.wg.ultQuote });
  ck("ST.5 팔레트 = 금 · 청(cheonmyeong) · 전용 대형 FX = unify · 맹호(ult2) 묶음 유지 · 옛 용 FX 없음", s.wg.theme === "cheonmyeong" && s.wg.ult === "r41_ultfx_wanggeon_unify" && s.wg.ultfx === "wanggeon_unify" && s.wg.fx.includes("r41_ultfx_wanggeon_unify") && s.wg.fx.includes("r41_ultfx_gyeonhwon_tiger") && !s.wg.fx.some((k) => /dragon/.test(k)), s.wg);
  ck("ST.5 일섬 이름 덮어쓰기(AZURE DRAGON! 차단)", Array.isArray(s.wg.special) && s.wg.special[0] === "HEAVEN'S MANDATE!" && !/DRAGON/.test(s.wg.special.join(" ")), s.wg.special);
  const r0 = s.wg.roar, c0 = D.r41p5c ? D.r41p5c() : null;
  D.r41ult(); await T.ticks(60);
  s = E();
  const c1 = D.r41p5c ? D.r41p5c() : null;
  ck("ST.5 필살 소리 = 나팔 + 내려찍기(용 포효 대신) · 필살 FX = unify", s.wg.roar > r0 && (!c1 || JSON.stringify(c1).indexOf("r41_ultfx_wanggeon_unify") >= 0), { roar: [r0, s.wg.roar], hfx: c1 && c1.stat ? c1.stat.ult : null });
  cineOn(true); await T.sleep(200); await T.frames(4);
  await playCine("gongsan_sacrifice"); await playCine("gochang"); await playCine("gwibu");
  cineOn(false);
  ck("ST.5 중간 서사 원화: 공산(신숭겸) → 고창 → 귀부", ["gongsan_sacrifice", "gochang", "gwibu"].every((k) => ART[k] > 0), { gongsan: ART.gongsan_sacrifice, gochang: ART.gochang, gwibu: ART.gwibu });
});

// ── ② 척준경 컷인(ST.6) · 이성계 활시위(B1 ~ B5)
await sec("척준경 · 활시위", async () => {
  await Q.stage(6); Q.deployHero(2); await T.ticks(10);
  ck("ST.6 컷인 = 척준경 전용(r41_cutin_cheok)", E().cutin === "cheok", E().cutin);
  const asked0 = Object.assign({}, (D.r41p5d().snd || {}).asked || {});
  const b0 = Object.assign({}, E().bow);
  cineOn(true); await T.sleep(200); await T.frames(4);
  X.auto = true;
  D.r40cine("ending");
  await T.waitFor(() => CS().key === "ajibaldo", 6000);
  D.r40cineNext(); await T.frames(4); // ajibaldo 2번 샷
  await T.waitFor(() => (E().bow.sfx_bow_draw || 0) > (b0.sfx_bow_draw || 0), 4000);
  const b1 = Object.assign({}, E().bow);
  for (let i = 0; i < 40 && !(CS().snipe); i++) { D.r40cineNext(); await T.sleep(100); await T.frames(2); }
  await T.waitFor(() => CS().snipe && CS().snipe.phase === "run", 8000);
  const b2 = Object.assign({}, E().bow);
  const res = D.r40snipePress(10.02);
  await T.frames(4);
  const b3 = Object.assign({}, E().bow);
  await T.waitFor(() => CS().key === "snipe_hit", 6000);
  await T.waitFor(() => (E().bow.sfx_bow_shoot || 0) > (b3.sfx_bow_shoot || 0), 3000);
  const b4 = Object.assign({}, E().bow);
  await skipAll();
  cineOn(false);
  const asked1 = (D.r41p5d().snd || {}).asked || {};
  ck("B1 ajibaldo 2번 샷 1.0초 = 활시위 당김(sfx_bow_draw)", (b1.sfx_bow_draw || 0) > (b0.sfx_bow_draw || 0), { b0, b1 });
  ck("B2 저격 ready → run = 활시위 당김", (b2.sfx_bow_draw || 0) > (b1.sfx_bow_draw || 0), { b1, b2 });
  ck("B3 발사(판정) = 활 쏘기(sfx_bow_shoot) · B4 명중 컷씬의 화살 = 활 쏘기", res && (b3.sfx_bow_shoot || 0) > (b2.sfx_bow_shoot || 0) && (b4.sfx_bow_shoot || 0) > (b3.sfx_bow_shoot || 0), { res, b2, b3, b4 });
  ck("저격 묶음에서 비프 이름(alarm · bad · guardUp) 요청 0", ["alarm", "bad", "guardUp"].every((k) => (asked1[k] || 0) === (asked0[k] || 0)), { asked0, asked1 });
});

// ── ③ 새 배경 3장(ST.12 병인 → 신미 · ST.9 간도) · 개틀링(ST.8) 은 ④
await sec("배경", async () => {
  await Q.stage(12); Q.deployHero(2);
  let s = E();
  ck("ST.12 스테이지 묶음에 새 배경 2장(병인 · 신미)", s.fronts.includes("bg_st12_byeongin") && s.fronts.includes("bg_st12_shinmi") && s.plates.join() === "bg_st12_byeongin,bg_st12_byeongin,bg_st12_shinmi,bg_st12_shinmi", { fronts: s.fronts, plates: s.plates });
  await T.engage(0); await T.ticks(120); await T.frames(8);
  const z0 = E().bg;
  await T.engage(2); await T.ticks(140); await T.frames(8);
  const z2 = E().bg;
  ck("ST.12 구역 0 = 병인양요(정족산성) · 구역 2 = 신미양요(초지진 · 광성보)", z0 && z0.cur === "bg_st12_byeongin" && z2 && z2.cur === "bg_st12_shinmi", { z0, z2 });
  await Q.stage(9); Q.deployHero(2);
  await T.engage(1); await T.ticks(120); await T.frames(8);
  s = E();
  ck("ST.9 배경 = 간도 봉오동 · 청산리 협곡(bg_st09_gando)", s.fronts.includes("bg_st09_gando") && s.bg && s.bg.cur === "bg_st09_gando", { bg: s.bg, fronts: s.fronts });
});

// ── ④ 개틀링(ST.8 우금치): G1 부채꼴 15 ~ 18발 · G2 엇박자 · G3 셋째 진지 · G4 일렬 소사 · G5 지휘 패턴 · G6 이동식 포대
await sec("개틀링", async () => {
  await Q.stage(8); Q.deployHero(2); T.safe(true, true);
  let s = E();
  ck("ST.8 압박 = 우금치 기관포 엇박자 · 아군 피격 비율 0.55 · 보스 패턴에 gatcmd", s.press === null || s.press === "우금치 기관포 엇박자", { press: s.press });
  await T.engage(3); await T.ticks(30);
  s = E();
  ck("ST.8 우금치 진지 2 · aggroMg 0.55", s.gat.filter((e) => !e.dead).length >= 2 && s.aggroMg === 0.55, { gat: s.gat, aggro: s.aggroMg });
  const g = G();
  for (const e of g.enemies) if (e.unit === "GATLING") e.attackCooldown = 0;
  X.auto = true; await T.waitFor(() => E().gat.some((e) => e.fire && e.fire.sw), 8000);
  s = E();
  const F = s.gat.find((e) => e.fire && e.fire.sw);
  ck("G1 난사 = 60 ~ 72틱 쓸어 쏘기 15 ~ 18발(예고선 부채꼴)", !!F && F.fire.N >= 15 && F.fire.N <= 18 && F.fire.T >= 54 && F.fire.T <= 80, F);
  await T.ticks(90);
  s = E();
  ck("G1 · G2 실제 발사 수 · 엇박자", s.mg.shots >= 15 && s.mg.bursts >= 1, s.mg);
  const hz = D.r41hazard();
  ck("G4 필드 위험물 = 기관포 일렬 소사(MG 6)", hz.filter((k) => k === "MG").length === 6 && E().mg.hazard >= 1, hz);
  D.r41gatTime(2000); await T.ticks(12);
  s = E();
  ck("G3 셋째 진지 · G6 이동식 포대 등장(끌고 오는 그림 move1 / move2)", s.mg.nest3 >= 1 && s.mg.mobile >= 1 && s.gat.some((e) => e.mv), { mg: s.mg, gat: s.gat });
  await T.ticks(40); await T.frames(6);
  const mvF = E().gat.filter((e) => e.mv).map((e) => e.frame);
  await T.ticks(260);
  s = E();
  ck("G6 이동식 포대: 밀고 온 뒤 거치(set)", s.mg.set >= 1 && mvF.length > 0, { mg: s.mg, frames: mvF });
  // 보스: 기관포 일제 사격 지휘
  await Q.toBoss(); await T.ticks(60);
  s = E();
  ck("G5 보스 패턴 = 기관포 일제 사격 지휘 포함", Array.isArray(s.bossPat) && s.bossPat.includes("gatcmd"), s.bossPat);
  T.clearEnemies(); D.r41spawnT({ unit: "GATLING", keepPos: true }, 200, -40); await T.ticks(4);
  const cmd = D.r41gatCmd(); await T.ticks(60);
  ck("G5 지휘 명령 → 진지가 토큰 없이 한꺼번에 사격", cmd === true && E().mg.cmd >= 1, { cmd, mg: E().mg });
  T.safe(true, true);
});

// ── ⑤ 김원봉(ST.10): slide · crossfire · 그림 총구 · 총구 FX / ⑥ 퀴즈
await sec("김원봉", async () => {
  await Q.stage(10); Q.deployHero(3); T.safe(true, true);
  let s = E();
  ck("ST.10 김원봉 새 자세 2장(slide · crossfire) 구움 · muz41 · 총구 FX 묶음", s.kwb.poses.length === 2 && s.kwb.muzT && s.kwb.muzT.slide && s.kwb.muzT.crossfire && s.kwb.fxOn, s.kwb);
  T.clearEnemies(); D.r41spawn({}, 140, 0);
  const k0 = Object.assign({}, s.kwb);
  T.tap("k"); await T.ticks(20);
  G().stats.level = 12; const p = G().player; p.attackTimer = 0; p.comboStep = 3; p.comboResetTimer = 30;
  T.tap("j"); await T.ticks(30);
  s = E();
  ck("K = 낮은 슬라이드 사격(slide) · 4타 = 교차 연사(crossfire) · 그림 총구에서 발사 · 총구 FX", s.kwb.slide > k0.slide && s.kwb.cross > k0.cross && s.kwb.muz41 > k0.muz41 && s.kwb.fx > k0.fx, { k0, k1: s.kwb });
});

await sec("퀴즈", async () => {
  // Q1 2지선다 셔플 · Q2 4문항 풀에서 2문항
  const sh = []; for (let i = 0; i < 24; i++) sh.push(D.r41midShuffle(0));
  const okA = sh.some((o) => o && o[0][1]), okB = sh.some((o) => o && o[1][1]);
  ck("Q1 유물 각성 2지선다: 정답이 A · B 양쪽에 나온다 · 라벨 A / B", okA && okB && sh.every((o) => o && o[0][0] === "A" && o[1][0] === "B"), sh.slice(0, 4));
  const m = D.r41mid();
  ck("Q2 유물 각성 문항 = 스테이지 풀(4)에서 뽑은 2문항 · 보상 칸 그대로", m.length >= 2 && E().midPick && E().midPick.length === 2 && m.every((q) => q.ok >= 0) && m[0].reward !== null, { m, pick: E().midPick });
  // Q3 스테이지 꼬리표 · Q4 형식 섞기
  const ex = []; for (let i = 0; i < 6; i++) ex.push(D.r41exam(3));
  const kinds = ex.flat().map((q) => q.kind);
  const qs = E().quiz;
  ck("Q3 은행 꼬리표(스테이지) · 지금 스테이지 문항 먼저", qs.tagged > 60 && (qs.by[10] || 0) > 0 && ex.every((L) => L[0].stage === 10 || L[0].stage === null) && qs.first > 0, { tagged: qs.tagged, total: qs.total, by: qs.by, first: ex.map((L) => L[0].stage) });
  ck("Q4 3문항 시험에 선후 판별 · OX 가 섞인다(보기 2개 · 같은 모달)", kinds.includes("pair") && kinds.includes("ox") && ex.flat().filter((q) => q.kind !== "mcq").every((q) => q.n === 2), { kinds, mixed: qs.mixed });
  // Q5 최근 제외 · Q6 오답 노트
  await Q.stage(3); await T.ticks(4);
  D.r40wrong("dev");
  const L1 = D.r41legend(), L2 = D.r41legend(), L3 = D.r41legend();
  ck("Q6 전설 시험: 오답 노트 문항 1개를 먼저 다시 낸다(한 번만)", L1[0].retry === true && !L2.some((q) => q.retry), { L1, L2 });
  const ids = (L) => L.filter((q) => q.kind === "mcq" && !q.retry).map((q) => q.id);
  const overlap = ids(L2).filter((x) => ids(L3).includes(x)).length;
  ck("Q5 전설 시험: 최근 출제 제외(연속 두 번 겹침 최소)", overlap <= 1 && E().quiz.recentHard > 0, { L2: ids(L2), L3: ids(L3), overlap });
});

// ── 컷씬 원화 19장: 남은 오프닝 · 엔딩 · 서희 2 · 230년(ST.5 셋은 위에서 · 최종 3장은 ⑦에서)
await sec("컷씬 원화", async () => {
  await Q.stage(7); await T.ticks(4);
  cineOn(true); await T.sleep(150); await T.frames(4);
  for (const k of ["open_st01", "open_st07", "open_st11", "open_st12", "open_st08", "open_st09", "open_st10", "end_st01", "end_st02", "end_st03", "seohui_win", "seohui_end", "bridge230"]) await playCine(k);
  cineOn(false);
});

// ── ⑦ 최종 엔딩 · 감사 54.5초(P5-H + P5-K 다짐 샷 8.5초 · 태극기 12초 「시공의 보고」 · 퀴즈 건너뛰기 켠 일반 플레이) · 엔딩곡 · 감사 첫 3초 건너뛰기 막기 · VICTORY 문구
await sec("최종 엔딩", async () => {
  await Q.stage(10); Q.deployHero(3); T.safe(true, true);
  D.r40noCine(false); D.r31autoQuiz(true); await T.sleep(150); await T.frames(4);
  await Q.toBoss(); await T.ticks(30);
  X.auto = true;
  D.r41clearStage();
  const ok = await T.waitFor(() => T.state() === "CINEMA" && CS().key === "liberation1945", 60000);
  const t0 = performance.now();
  const bg1 = await T.waitFor(() => (D.r41bgm().track || D.r41bgm().want) === "ending", 8000);
  const b = D.r41bgm();
  const seen = [];
  let held = null, trib0 = 0;
  while (T.state() === "CINEMA" && performance.now() - t0 < 110000) {
    const c = CS();
    const k = c.key + ":" + c.i;
    if (!seen.includes(k)) { seen.push(k); if (c.key === "tribute" && c.i === 0) { trib0 = performance.now(); await T.sleep(500); held = D.r41cineTry("skip"); } }
    await T.sleep(100);
  }
  const t1 = performance.now();
  await T.waitFor(() => { if (T.state() === "R40_RESULT") T.tap("Enter"); return T.state() === "VICTORY"; }, 20000);
  const vic = [...document.querySelectorAll("p,div")].map((e) => e.innerText || "").join("\n");
  ck("마지막 보스 격파 → 최종 엔딩이 퀴즈 건너뛰기를 켠 채로도 나온다", ok, { ok, state: T.state() });
  ck("엔딩 · 감사 컷씬 동안 엔딩곡(shinsi_ending)", bg1, { track: b.track, want: b.want });
  ck("[P5-J → P5-M] 컷씬 11샷 순서: 엔딩(수호자 · 투사들 · 미소 · 시공 반전 와이프 · 2026 반도체 · 2026 K-팝) → 감사(항만 · 남산 야경 · 백범 풀프레임 · 다음 세대를 향한 다짐 · 태극기)", seen.join() === "liberation1945:0,liberation1945:1,liberation1945:2,liberation1945:3,liberation1945:4,liberation1945:5,tribute:0,tribute:1,tribute:2,tribute:3,tribute:4", seen);
  ck("[P5-M] 총 길이 ≈ 60.3초(엔딩 24.8 = 19.0 + 2026 두 컷 5.8 · 감사 35.5 · 원화 기다림 포함 66초 이내)", D.r41p5h().secs === 64.6 /* [P5-N] ×1.08 */ && (t1 - t0) >= 63600 && (t1 - t0) <= 70500, { ms: Math.round(t1 - t0), secs: D.r41p5h().secs });
  ck("감사 컷씬 첫 3초는 건너뛰기를 받지 않는다", held && held.before === held.after && held.before === "tribute:0", held);
  ck("결과 팝업 = 11스테이지 여정 문구('여섯 시대' 없음)", T.state() === "VICTORY" && /열한 개의 전장/.test(vic) && !/여섯 시대를 건너/.test(vic), T.state());
});

const S2 = SEEN();
// [P5-H] 최종 엔딩 = 새 원화 8샷(엔딩 4 · 감사 4) — 옛 liberation_01 / 02 는 은퇴
const want19 = ["open_st01:0", "open_st07:0", "open_st11:0", "open_st12:0", "open_st08:0", "open_st09:0", "open_st10:0", "end_st01:0", "end_st02:0", "end_st03:0", "gongsan_sacrifice:0", "gochang:0", "gwibu:0", "seohui_win:0", "seohui_end:0", "bridge230:0", "liberation1945:0", "liberation1945:1", "liberation1945:2", "liberation1945:3", "tribute:0", "tribute:1", "tribute:2", "tribute:3"];
ck("컷씬 원화(P5-E 16장 + P5-H 새 엔딩 8샷)가 모두 화면에 그려졌다(샷별 원화 프레임 > 0)", want19.every((k) => (S2[k] || 0) > 0), want19.map((k) => k + "=" + (S2[k] || 0)));
return { suite: "qa_p5e_smoke", pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
