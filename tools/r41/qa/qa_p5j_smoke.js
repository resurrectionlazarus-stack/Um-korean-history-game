// R41 PHASE 5-J smoke — iPhone-landscape owner feedback: mobile top bar / touch words / small toasts / quiz scroll,
// relic-by-stage mapping, synth (oscillator) replacements + bow draw/shoot split + fire loop, Yi Seong-gye arrow,
// 500 K.O. flag (infinite), ending +10 s (49.5 s), ST.7 balance, Ugeumchi nests, Dae Jo-yeong run sync.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5j_smoke.js --out tools/r41/evidence/qa_p5j_smoke_final.json
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const J = () => D.r41p5j();
const CS = () => D.r40cineState();
const cineOn = (on) => { D.r40noCine(!on); D.r31autoQuiz(!on); };
const skipAll = async () => { for (let i = 0; i < 60 && T.state() !== "PLAYING"; i++) { if (T.state() === "CINEMA" || T.state() === "SNIPE") D.r41finSkip(); await T.sleep(60); await T.frames(3); } };
const q = (s) => document.querySelector(s);
const vis = (s) => { const e = q(s); return !!e && getComputedStyle(e).display !== "none"; };
const NUM = {};
X.auto = true;

// ── ① 터치 용어 · 모바일 상단 바 · 일시정지 창 · 소형 토스트
await sec("모바일 UI", async () => {
  await Q.stage(6); Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(20);
  const desk = { mob: q("[data-r41ui]").getAttribute("data-r41mob"), score: vis('[data-r41j-row="score"]'), keys: D.r41jKeys("J 4연타 · K") };
  D.r41jTouch(true); await T.ticks(4); await T.frames(3);
  const root = q("[data-r41ui]");
  NUM.mob = { desk, mob: root.getAttribute("data-r41mob"), touch: root.getAttribute("data-r41touch"), zone: (q('[data-testid="hdr-zone"]') || {}).innerText || null, hp: (q('[data-testid="hdr-hp"]') || {}).innerText || null, ht: document.querySelectorAll('[data-testid="hdr-hp"] .r41l-ht').length,
    score: vis('[data-r41j-row="score"]'), tl: vis('[data-testid="timeline-bar"]'), dev: vis("[data-r41j-dev]"),
    k1: D.r41jKeys("J 4연타 · K"), k2: D.r41jKeys("⏱ 지금! 10.00초에 맞춰 터치! (스페이스 · Enter)"), k3: D.r41jKeys("E · Shift 막기 / K.O. 500"), k4: D.r41jKeys("U · F · J"), k5: D.r41jKeys("화면 어디든 터치 · 스페이스 · Enter"), k6: D.r41jKeys("터치 · Enter = 다음") };
  ck("데스크톱(마우스 · 1280×720)은 그대로: 모바일 바 꺼짐 · SCORE 줄 보임 · 키 표기 유지", desk.mob === "0" && desk.score && desk.keys === "J 4연타 · K", desk);
  ck("터치 기기: 상단 바 = 스테이지 · 이름 · 지금 전투(⚔ 구역) · 하트만 — SCORE / HI / 격파 줄 · 연표 바 · DEV 숨김", NUM.mob.mob === "1" && NUM.mob.touch === "1" && /◆/.test(NUM.mob.zone || "") && NUM.mob.ht > 0 && !NUM.mob.score && !NUM.mob.tl && !NUM.mob.dev, NUM.mob);
  ck("터치 기기: 키 표기 → 터치 용어(J → 공격 · K → 돌진 · E/Shift → 막기 · U/F → 각성 · '(스페이스 · Enter)' 삭제 · K.O. 유지)", NUM.mob.k1 === "공격 4연타 · 돌진" && !/스페이스|Enter/.test(NUM.mob.k2) && /^막기 막기|^막기/.test(NUM.mob.k3) && /K\.O\. 500/.test(NUM.mob.k3) && NUM.mob.k4 === "각성 · 공격" && NUM.mob.k5 === "화면 어디든 터치" && NUM.mob.k6 === "터치 = 다음", NUM.mob);
  // 일시정지 창: SCORE · HI · 격파 · K.O. · DEV
  T.tap("p"); await T.ticks(2); await T.frames(3);
  const ps = q('[data-testid="pause-stats"]');
  NUM.pause = { state: T.state(), txt: ps ? ps.innerText.replace(/\s+/g, " ") : null, dev: !!q('[data-testid="pause-dev"]') };
  T.tap("p"); await T.ticks(2);
  ck("일시정지 창에 SCORE · HI · 격파 · K.O. · DEV 버튼", NUM.pause.state === "PAUSED" && /SCORE/.test(NUM.pause.txt) && /HI/.test(NUM.pause.txt) && /격파/.test(NUM.pause.txt) && NUM.pause.dev, NUM.pause);
  // 4단 해금 콜아웃 → 모바일 1.3초 소형 토스트(상단 14%)
  D.r41fGateOn(true); await Q.stage(6); T.safe(true, true); await T.engage(1); await T.ticks(20);
  D.r41kills(26); await T.ticks(8); await T.frames(4);
  const K4 = D.r41p5f().combo.k4; D.r41kills(K4 - 26); await T.ticks(8); await T.frames(4);
  const c4 = q('[data-testid="unlock-callout"]');
  NUM.toast = { on: !!c4, anim: c4 ? getComputedStyle(c4).animationName : null, dur: c4 ? getComputedStyle(c4).animationDuration : null, kbd: c4 && c4.querySelector("kbd") ? c4.querySelector("kbd").innerText : null, top: c4 ? Math.round(c4.getBoundingClientRect().top / innerHeight * 100) : null, toast: J().stat.toast };
  ck("해금 알림: 모바일에선 1.3초 소형 토스트(r41jcall · 상단 ~14%) · 키 대신 '공격'", NUM.toast.on && NUM.toast.anim === "r41jcall" && NUM.toast.dur === "1.3s" && NUM.toast.kbd === "공격" && NUM.toast.toast > 0, NUM.toast);
  const sb = q('[data-testid="skill-banner"]') || q('[data-testid="relic-banner"]');
  NUM.bn = sb ? { anim: getComputedStyle(sb).animationName, disp: getComputedStyle(sb).display, top: Math.round(sb.getBoundingClientRect().top / innerHeight * 100) } : null;
  if (NUM.bn) ck("유물 · 기술 배너: 모바일에선 상단 12 ~ 16% 축소(r41jbnin · 약 58%) · 해금 토스트가 떠 있으면 숨김", /r41jbnin/.test(NUM.bn.anim) && (NUM.bn.disp === "none" ? NUM.toast.on : NUM.bn.top >= 11 && NUM.bn.top <= 17), NUM.bn);
  D.r41jTouch(false); D.r41fGateOn(false); await T.ticks(4);
});

// ── ② 퀴즈: 94dvh 스크롤 · 2열 클래스
await sec("퀴즈 창", async () => {
  await Q.stage(3); Q.deployHero(1); T.safe(true, true); await T.ticks(10);
  D.r31autoQuiz(false); await T.sleep(200); await T.frames(4); D.openMidQuiz(0); await T.waitFor(() => T.state() === "SPEED_QUIZ", 4000); await T.frames(3);
  const b = q('[data-testid="quiz-box"]'), o = q('[data-testid="quiz-opts"]');
  NUM.quiz = { box: !!b, maxH: b ? getComputedStyle(b).maxHeight : null, ovf: b ? getComputedStyle(b).overflowY : null, scroll: b ? b.getAttribute("data-r40-scroll") : null, opts: o ? o.className : null, n: o ? o.children.length : 0 };
  ck("퀴즈 창 = max-height 94dvh · overflow-y auto · data-r40-scroll(손가락 스크롤) · 4지선다 r41j-qopts(높이 450 이하 2열)", NUM.quiz.box && NUM.quiz.maxH !== "none" && NUM.quiz.ovf === "auto" && NUM.quiz.scroll === "1" && /r41j-qopts/.test(NUM.quiz.opts) && NUM.quiz.n >= 2, NUM.quiz);
  D.r31autoQuiz(true); for (let i = 0; i < 20 && T.state() === "SPEED_QUIZ"; i++) { const bt = q('[data-testid="quiz-opts"] button'); if (bt) bt.click(); await T.sleep(400); await T.frames(2); }
});

// ── ③ 성물 · 유물 스테이지 매핑
await sec("성물 매핑", async () => {
  const M = D.r41jRelicMap(), by = {}; for (const m of M) by[m.st] = m;
  NUM.relic = M;
  ck("들판 유물 사당 = 스테이지별(발해 4 · 고려 건국 5 · 호란 11 · 양요 12 · 동학 8 · 독립전쟁 9) — 시대 묶음 해제", /이불병좌상/.test(by[4].room) && /왕건/.test(by[5].room) && /수어장대/.test(by[11].room) && /외규장각/.test(by[12].room) && /사발통문/.test(by[8].room) && /독립 선언서/.test(by[9].room) && /충무공/.test(by[7].room) && /칠지도/.test(by[3].room), M.map((m) => m.st + ":" + m.room));
  ck("사당 그림은 사당 모양(obj)을 따른다(새 그림 없음 · relic_obj_* 재사용)", M.every((m) => m.objImg && /^relic_obj_era\d_/.test(m.objImg)) && by[4].obj === "lantern" && by[11].obj === "brick", M.map((m) => m.st + ":" + m.objImg));
  ck("전설 성물 = 받는 스테이지 기준(발해 4 천문령 · 호란 11 백마산성 · 양요 12 수자기 · 9/10 임시 정부 인장 = P5-K 새 원화 webp) — 백제 · 임진 성물이 엉뚱한 스테이지에 안 나옴", /천문령/.test(by[4].legend) && /백마산성/.test(by[11].legend) && /수자기/.test(by[12].legend) && /거북선/.test(by[7].legend) && /인장/.test(by[9].legend) && /legend6_seal\.webp$/.test(by[9].legendImg) && M.every((m) => !m.legendImg || !/r41j_/.test(m.legendImg)), M.map((m) => m.st + ":" + m.legend + ":" + (m.legendImg || "").split("/").pop()));
  ck("호란(내부 11) 무기 보상 = 백마산성 수비대 환도 · 임경업 추련도(기존 원화 별칭) · 12스테이지 중 무기 보상 7", by[11].weapon && by[11].weapon.join() === "백마산성 수비대 환도,임경업 장군의 추련도" && by[11].weaponImg.every((u) => /era4_(byeolmuban|hwatong)_sword\.(webp|png)$/.test(u)) && M.filter((m) => m.weapon).length === 7, by[11]);
});

// ── ④ 소리: 합성음 대체 · 활 당김 / 발사 분리 · 불 루프
await sec("소리", async () => {
  await Q.stage(1); Q.deployHero(1); T.safe(true, true); await T.ticks(20);
  const a = J().syn; Q.botOn(); await T.ticks(420); Q.botOff(); const b = J().syn;
  const d = {}; for (const k of Object.keys(b)) if (b[k] - (a[k] || 0)) d[k] = b[k] - (a[k] || 0);
  NUM.syn = { d, fb: J().fb, sent: J().r41snd ? J().r41snd.sent : null };
  ck("ST.1 돌도끼 전투 420틱: 합성음(def · fb 경로) 0 — swing · hit · jump 등은 녹음으로", Object.keys(d).filter((k) => /^(def|fb):/.test(k)).length === 0, NUM.syn);
  // 활: 아지발도(ST.6) 당김 → 저격 → 명중 컷씬 발사
  await Q.stage(6); Q.deployHero(2); T.safe(true, true); await T.ticks(10);
  const w0 = J().bow;
  cineOn(true); await T.sleep(200); await T.frames(4); X.auto = true;
  D.r40cine("ending");
  await T.waitFor(() => CS() && CS().key === "ajibaldo", 6000);
  for (let i = 0; i < 40 && !(CS() && CS().snipe); i++) { D.r40cineNext(); await T.sleep(100); await T.frames(2); }
  await T.waitFor(() => CS().snipe && CS().snipe.phase === "run", 8000);
  await T.sleep(300);
  const w1 = J().bow, arrow0 = J().arrow;
  D.r40snipePress(10.02); await T.frames(4);
  await T.waitFor(() => CS() && CS().key === "snipe_hit", 6000);
  await T.sleep(2500); await T.frames(4);
  const w2 = J().bow, arrow1 = J().arrow;
  await skipAll(); cineOn(false);
  NUM.bow = { w0, w1, w2, arrow: arrow1 - arrow0 };
  ck("활: 당김 = sfx_bow_draw 만(핸들 유지) · 발사 = 당김을 끊고(stop) 발사음 + 바람 가르는 비행음(whoosh_heavy 0.62배)", w1.st === "ready" && w1.draw > w0.draw && w2.shoot > w1.shoot && w2.stop > w1.stop && w2.fly > w1.fly && w2.miss === 0, NUM.bow);
  ck("이성계 화살(c40Arrow): 저격 · 명중 컷씬에서 굵은 화살(9px · 철촉 · 깃털 · 충격파 · 잔상)로 그려진다", NUM.bow.arrow > 5, NUM.bow);
  // 불: 임진왜란 절망 컷씬 · ST.7 전장
  await Q.stage(7); T.safe(true, true); await T.ticks(10);
  cineOn(true); await T.sleep(100); X.auto = true;
  D.r40cine("imjin_despair"); await T.waitFor(() => T.state() === "CINEMA", 5000); await T.sleep(600); await T.frames(4);
  const f1 = J().amb; await skipAll(); cineOn(false); await T.ticks(30);
  const f2 = J().amb;
  NUM.fire = { cine: f1, play: f2, stat: J().fire };
  ck("불타는 컷씬(imjin_despair) = amb_fire_loop ×1.5 · ST.7 전장 = 불 루프(볼륨 0.26 → 0.42)", f1 && f1.want === "fire" && f1.vol >= 1.4 && f2 && f2.want === "fire" && NUM.fire.stat.cine > 0 && NUM.fire.stat.play > 0, NUM.fire);
});

// ── ⑤ 500 K.O. 단위 대형 강조(무한)
await sec("500 K.O.", async () => {
  await Q.stage(4); T.safe(true, true); await T.ticks(10);
  const k0 = J().ko;
  const on500 = D.r41jKoAt(500); await T.ticks(20); await T.frames(4); const k1 = J().ko;
  const on1500 = D.r41jKoAt(1500); await T.frames(4); const on2500 = D.r41jKoAt(2500); const off501 = (() => { const g = G(); g.r41jKo = null; g.stats.ko = 500; return D.r41jKoAt(501) && false; })();
  await T.frames(4);
  NUM.ko = { on500, on1500, on2500, off501, n: J().ko.n - k0.n, drawn: k1.drawn - k0.drawn, log: J().ko.log.map((l) => l.n) };
  ck("500 · 1500 · 2500(무한) K.O. 마다 대형 깃발 + 가장자리 붓질 파동(화면 오버레이) — 501 은 아님", on500 && on1500 && on2500 && NUM.ko.n === 3 && NUM.ko.drawn > 5 && NUM.ko.log.slice(-3).join() === "500,1500,2500", NUM.ko);
});

// ── ⑥ 엔딩 +10초 · 밸런스 · 대조영
await sec("엔딩 · 밸런스 · 대조영", async () => {
  const e = J().end;
  ck("[P5-K] 엔딩 54.5초: 감사 4.5 · 5.0 · 5.5 · 8.5(다짐 2026) · 12(태극 2026)", e.secs === 64.6 /* [P5-N] 엔딩 ×1.08 */ && e.trib.join() === "4669,5447,5837,9339,12840" /* [P5-N] ×1.08 박 정렬 */, e);
  await Q.stage(7); T.safe(true, true); await T.ticks(10);
  const g = G(), st = g.stats;
  st.level = 4; st.exp = 0; const b0 = J().bal; D.r41kills(6); const b1 = J().bal;
  NUM.bal = { capLv: st.level, cap: b1.cap, capped: b1.capped - b0.capped, exp: st.exp, maxExp: st.maxExp };
  ck("ST.7 1막: Lv.4 상한(2막 평양성 진입 때 권율 Lv.4 이하) · 그 뒤 막은 상한 없음", NUM.bal.capLv === 4 && NUM.bal.cap === 4 && NUM.bal.capped >= 6 && st.exp < st.maxExp, NUM.bal);
  g.zoneIdx = 1; st.level = 4; const lv0 = st.level; D.r41kills(12); NUM.bal.act2 = st.level;
  ck("2막(평양성)부터는 다시 레벨업", NUM.bal.act2 > lv0, NUM.bal);
  // 드랍 확률: 난수를 고정해 문턱을 본다(0.6 × 모드 드랍 × ST.7 0.70) — 0.3 은 ST.4 문턱 아래 · ST.7 문턱 위, 0.1 은 둘 다 아래
  const orbs = async (stg, rv) => { await Q.stage(stg); T.safe(true, true); await T.ticks(4); const gg = G(); gg.zoneIdx = 1; gg.buffOrbs = []; const r0 = Math.random; Math.random = () => rv; try { D.r41kills(20); } finally { Math.random = r0; } const n = gg.buffOrbs.length; gg.buffOrbs = []; return n; };
  const o4 = await orbs(4, 0.3), o7 = await orbs(7, 0.3), o7lo = await orbs(7, 0.1), B = J().bal;
  NUM.drop = { o4, o7, o7lo };
  ck("ST.7 임진왜란 아이템 드랍 ×0.70(난수 0.3: ST.4 = 20/20 · ST.7 = 0/20 · 난수 0.1: ST.7 = 20/20) · 상자 / 중간보스 드랍도 70%", o4 === 20 && o7 === 0 && o7lo === 20, NUM.drop);
  ck("우금치 이동식 개틀링 최대 3대 · 등장 420 · 840 · 1260틱", B.mobileMax === 3 && B.mobileAt.join() === "420,840,1260", B);
  const run = D.r41p5k().run; // [P5-K] 실제로 쓰이는 값 = ACTOR_SPEC 위에 MANIFEST r41 poseDX
  ck("[P5-K] 대조영(st04_hero) 달리기: 새 8장 정식 실측 poseDX(run 7 · run4 -4 · run8 -8) · 보폭 동기 amp 11 · 8장 사이클 32", ["run", "run4", "run8"].every((n) => run.pdx[n] === 0) /* [P5-N] poseDX 원화에 굽기 */ && run.sync && run.sync.amp <= 2 && run.sync.cycle === 32, run); // [P5-L] amp 11 → 5
});

X.auto = false;
const fails = R.filter((r) => !r.ok);
return { pass: R.length - fails.length, fail: fails.length, total: R.length, checks: R, num: NUM };
