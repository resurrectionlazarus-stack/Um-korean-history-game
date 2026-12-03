// R41 PHASE 5-D smoke — one short run over the changed items (not the full QA: that is run_all.ps1, run separately).
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5d_smoke.js --out tools/r41/evidence/qa_p5d_smoke.json
//   portrait bubble band:  … --size 420x900 --arg "{\"portrait\":true}"
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const P = () => D.r41p5d();
const st = () => G().stats;
const q = (sel) => document.querySelector(sel);
const qa = (sel) => [...document.querySelectorAll(sel)];
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const TXT = new Set();
const seeTexts = () => { for (const d of G().damagePopups) { TXT.add(String(d.text)); if (d.badge) TXT.add(String(d.badge)); } };
// every oscillator the sound engine creates from here on (the removed beeps were square waves / pure tones built by tone())
const OSC = [];
{ const AC = window.AudioContext || window.webkitAudioContext; if (AC) { const c0 = AC.prototype.createOscillator; AC.prototype.createOscillator = function () { const o = c0.apply(this, arguments); OSC.push(o); return o; }; } }
const squares = () => OSC.filter((o) => o.type === "square").length;
let FIGHT0 = null;
const dummy = (dx) => { T.clearEnemies(); const p = G().player; p.facing = 1; D.r41spawn({}, dx || 78, 0); return G().enemies[G().enemies.length - 1]; };
const pin = (en, dx) => { const p = G().player; if (!en) return; en.maxHp = 9e8; en.hp = 9e8; en.x = p.x + (dx || 78); en.z = p.z; en.attackCooldown = 999; en.hitStun = Math.max(en.hitStun || 0, 4); };

if (ARG && ARG.portrait) {
  // ── 세로 화면: 말풍선은 HUD 패널 아래 고정 띠
  await Q.stage(3);
  await T.ticks(4); await T.frames(4);
  const s = P(), p = G().player;
  ck("세로 화면: 배치 = classic · 말풍선이 고정 띠에 놓인다(HUD 패널 아래)", s.layout.wide === false && q("[data-r41ui]").getAttribute("data-layout") === "classic" && p.bubbleTimer > 0 && s.bubble.n >= 1 && s.bubble.y0 >= 260, { layout: s.layout, bubble: s.bubble, timer: p.bubbleTimer, text: p.bubbleText });
  const tl = q('[data-testid="timeline-bar"]');
  ck("세로 화면: 연표는 접지 않는다(머리띠가 캔버스를 덮지 않는다)", tl && getComputedStyle(tl).display !== "none", tl ? getComputedStyle(tl).display : null);
  return { suite: "qa_p5d_smoke(portrait)", pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
}

X.gate41 = true; D.r41fGateOn(true); // [P5-F] 이 스모크는 격파 문턱을 켠 채로 본다
// ── ① 스테이지 진입 = Lv.1 · 레벨업 회복 6%(P5-F) · 4단 Lv.6 + 격파 문턱 / 5단 Lv.10 + 격파 문턱(P5-F) · 해금 콜아웃 · 첫 적중 슬로 · HUD 남은 격파
await sec("Lv.1 · 해금", async () => {
  await Q.stage(3);
  let s = P();
  ck("스테이지 진입 = Lv.1 · 공격력 = 시대 기준치 · powerAtEraStart = Lv.1 기준", s.lv.level === 1 && s.lv.exp === 0 && s.lv.maxExp === 100 && s.lv.atk === 430 && s.lv.base === 430 && s.lv.p0 === 468 && s.combo.max === 3, s.lv);
  const S = st();
  S.level = 9; S.atk += 500; S.exp = 77; S.maxExp = 820;
  await Q.stage(4);
  s = P();
  FIGHT0 = { attr: q("[data-r41ui]").getAttribute("data-r41fight"), state: G().zoneState };
  ck("다음 스테이지에서도 Lv.1(레벨 9 · 공격력 +500 → 1 · 기준치 · 3단부터)", s.lv.level === 1 && s.lv.exp === 0 && s.lv.maxExp === 100 && s.lv.atk === 430 && s.lv.p0 === 468 && s.combo.max === 3, s.lv);
  S.hp = Math.round(S.maxHp * 0.2);
  const hp0 = S.hp;
  D.r41kills(2);
  ck("레벨업 회복 = 최대 체력의 6%(P5-F · 전에는 25%)", S.level === 2 && S.hp === Math.min(S.maxHp, hp0 + Math.round(S.maxHp * 0.06)) && S.hp < S.maxHp, { hp0, hp: S.hp, maxHp: S.maxHp, level: S.level });
  D.r41kills(24);
  await T.ticks(8); await T.frames(4);
  const F0 = D.r41p5f(), K4 = F0.combo.k4, K5 = F0.combo.k5;
  ck("[P5-F] 26격파 = Lv.6 이어도 격파 문턱(목표의 50%) 전에는 3단 · 4단 배너 미룸", S.level === 6 && S.kills === 26 && F0.combo.max === 3 && K4 >= 40 && K4 === Math.max(40, Math.ceil(F0.combo.goal * 0.5)) && K5 === Math.max(70, Math.ceil(F0.combo.goal * 0.8)) && F0.stat.ann.held >= 1 && !P().unlock.calls.some((c) => c.step === 4), { level: S.level, kills: S.kills, combo: F0.combo, ann: F0.stat.ann });
  D.r41kills(K4 - 26);
  await T.ticks(8); await T.frames(4);
  s = P();
  const c4 = q('[data-testid="unlock-callout"]');
  ck("[P5-F] 격파 문턱(" + K4 + "격파) → 4단 해금: 화면 중앙 콜아웃 '4단 연격 해금' + 누르는 법 + 배너", S.level >= 6 && S.kills === K4 && s.combo.max === 4 && D.r41p5f().stat.ann.sent >= 1 && s.unlock.calls.some((c) => c.step === 4 && c.how === "lv") && !!c4 && c4.getAttribute("data-step") === "4" && /4단 연격 해금/.test(c4.innerText) && /J/.test(c4.innerText) && /×4/.test(c4.innerText), { level: S.level, kills: S.kills, calls: s.unlock.calls, dom: c4 ? c4.innerText : null });
  await T.ticks(8); await T.frames(3);
  const nx = q('[data-testid="hud-combo-next"]');
  const NX = String(Math.max(76 - K4, K5 - K4));
  ck("HUD '다음 단까지 N격파'(Lv.10 · 격파 문턱 가운데 먼 쪽 = " + NX + "격파)", !!nx && nx.getAttribute("data-kills") === NX && nx.getAttribute("data-step") === "5" && new RegExp("다음 단까지\\s*" + NX + "\\s*격파").test(nx.innerText.replace(/\s+/g, " ")), nx ? nx.innerText : null);
  X.gate41 = false; // [P5-F] later sections (UI, Cheok FX) run with the kill gate off, as before
  // first 4-hit after the unlock: slow 12 once
  const en = dummy(78), p = G().player;
  p._finRot = -1;
  let slowMax = 0, comboDom = null;
  for (let i = 0; i < 150 && P().unlock.first.filter((f) => f.step === 4).length < 1; i++) { if (i % 11 === 0) T.tap("j"); pin(en); await T.ticks(1); slowMax = Math.max(slowMax, G().slowMo || 0); seeTexts(); }
  await T.ticks(6); await T.frames(3);
  const hit = q('[data-testid="hud-combo-hit"]');
  comboDom = hit ? hit.innerText : null;
  for (let i = 0; i < 110; i++) { if (i % 11 === 0) T.tap("j"); pin(en); await T.ticks(1); seeTexts(); }
  s = P();
  ck("해금 뒤 첫 4단 적중 한 번만: 슬로 12 + '4단 연격!'", s.unlock.first.filter((f) => f.step === 4).length === 1 && s.unlock.first[0].slow >= 12 && slowMax >= 11 && TXT.has("4단 연격!") && !s.unlock.pending[4], { first: s.unlock.first, slowMax, pending: s.unlock.pending });
  ck("연격 수는 우측 상단 K.O. 엠블럼에(영문 콤보 등급 없음)", !!comboDom && /연격/.test(comboDom) && !/SWIFT WARRIOR|HEROIC VANGUARD|SOVEREIGN MASTER|MYTHIC LIBERATOR|BRAVE FIGHTER|ENGAGING/.test(document.body.innerText) && !!q('[data-testid="hud-ko"]'), { comboDom });
  T.clearEnemies();
  const N5 = Math.max(76, K5);
  D.r41kills(N5 - 1 - S.kills);
  await T.ticks(8);
  const pre5 = D.r41p5f().combo.max;
  D.r41kills(1);
  await T.ticks(8); await T.frames(4);
  s = P();
  const c5 = q('[data-testid="unlock-callout"]');
  ck("[P5-F] " + N5 + "격파(Lv.10 + 목표의 80%) → 5단 해금(한 격파 전까지 4단): 콜아웃 '5단 피니시 해금' · HUD 남은 격파 줄 사라짐", pre5 === 4 && S.level >= 10 && S.kills === N5 && s.combo.max === 5 && s.unlock.calls.some((c) => c.step === 5) && !!c5 && c5.getAttribute("data-step") === "5" && /5단 피니시 해금/.test(c5.innerText) && s.next === null, { level: S.level, kills: S.kills, calls: s.unlock.calls, dom: c5 ? c5.innerText : null, next: s.next });
});

// ── ② 크러시 제거 · 패드 재배분 · 전투 중 연표 접기 · 팝업 상한 · 스킨
await sec("UI · 크러시", async () => {
  T.clearEnemies();
  await T.ticks(60); await T.frames(3);
  const root = q("[data-r41ui]"), S = st();
  const hpA = S.hp;
  T.tap("q"); await T.ticks(3); T.tap("j"); T.tap("c"); await T.ticks(4); seeTexts();
  ck("Q · 공격 + 점프 동시 입력: 체력 소모 없음 · MEGA CRASH 없음", S.hp === hpA && ![...TXT].some((t) => /MEGA/.test(t)), { hpA, hp: S.hp });
  const PI = qa('[data-testid="pad-items"] > button'), span = (b) => getComputedStyle(b).gridColumnEnd;
  ck("아이템 줄 12칸 = 링 2 + 아이템 6 + 막기 4 · 크래시 버튼 없음", PI.length === 3 && span(PI[0]) === "span 2" && span(PI[1]) === "span 6" && span(PI[2]) === "span 4" && !qa("button").some((b) => /크래시/.test(b.innerText + (b.getAttribute("aria-label") || ""))), PI.map(span));
  const PA = qa('[data-testid="pad-action"] > button'), bg = (b) => getComputedStyle(b, "::before").backgroundColor;
  ck("조작 패드: 공격만 혈홍 · 나머지는 먹 단색(금 실선 1겹)", PA.length === 4 && bg(PA[0]) === "rgb(127, 13, 22)" && bg(PA[1]) === "rgb(17, 14, 19)" && bg(PA[2]) === bg(PA[1]) && bg(PA[3]) === bg(PA[1]) && getComputedStyle(PA[1]).boxShadow === "none", PA.map(bg));
  const f0 = FIGHT0 ? FIGHT0.attr : null;
  await T.engage(0); await T.ticks(16); await T.frames(4);
  const tl = q('[data-testid="timeline-bar"]');
  ck("전투 중(구역 잠김): data-r41fight 0 → 1 · 가로 화면에서 연표가 접힌다", !!FIGHT0 && FIGHT0.state !== "LOCKED" && f0 === "0" && G().zoneState === "LOCKED" && root.getAttribute("data-r41fight") === "1" && !!tl && getComputedStyle(tl).display === "none", { FIGHT0, state: G().zoneState, attr: root.getAttribute("data-r41fight"), display: tl ? getComputedStyle(tl).display : null });
  D.r41lv1(); D.r41kills(30);
  const pp = P().pop;
  ck("캔버스 팝업 동시 상한: 글자 팝업 ≤ 3(넘치면 오래된 것부터) · 숫자 ≤ 10", pp.text <= 3 && pp.num <= 10 && pp.drop > 0, pp);
  T.clearEnemies(); G().waves = [];
  T.tap("p"); await T.frames(8);
  const pop = q(".fixed.inset-0.z-50 > .rounded-3xl"), cs = pop ? getComputedStyle(pop) : null;
  ck("팝업 틀 1겹(외곽선 · 꺾쇠 · 붉은 번짐 없음) · 조작표에 크래시 없음", !!cs && cs.outlineStyle === "none" && getComputedStyle(pop, "::before").content === "none" && !/0px 0px [1-9]/.test(cs.boxShadow) && cs.borderTopWidth === "1px" && !/크래시|MEGA/.test(pop.innerText), cs ? { state: T.state(), outline: cs.outlineStyle, shadow: cs.boxShadow, before: getComputedStyle(pop, "::before").content, border: cs.borderTopWidth } : { state: T.state() });
  if (T.state() === "PAUSED") { T.tap("p"); await T.frames(8); }
  const face = q('[data-testid="hud-face"]'), fcs = face ? getComputedStyle(face) : null;
  ck("HUD 초상화: 금 실선 1겹(외곽선 · 번짐 없음)", !!fcs && fcs.outlineStyle === "none" && !/0px 0px [1-9]\d*px(?! 1px)/.test(fcs.boxShadow.replace(/0px 0px 0px 1px/g, "")), fcs ? { outline: fcs.outlineStyle, shadow: fcs.boxShadow } : null);
});

// ── ③ 사각파 비프 제거
await sec("소리", async () => {
  const sq0 = squares(), o0 = OSC.length;
  D.r41levelup(); T.tap("e"); await T.ticks(6);
  T.tap("p"); await T.frames(6); if (T.state() === "PAUSED") { T.tap("p"); await T.frames(6); }
  const snd = P().snd;
  ck("레벨업 · 막기 · 일시정지: 사각파 발진기 0 · 비프 이름은 대체 표(녹음 / 무음)로", squares() === sq0 && !!snd && snd.asked.levelup >= 1 && (snd.asked.ui || 0) >= 1 && (snd.sent.thudHeavy || 0) + snd.mute >= 2 && !snd.sent.buddhaChime, { squares: squares() - sq0, osc: OSC.length - o0, snd });
});

// ── ④ 척준경 FX 절제
await sec("척준경", async () => {
  await Q.stage(6); Q.hero(10, 1);
  await T.ticks(10);
  D.r41hfxReset();
  const p = G().player, art0 = G().artFxCount || 0, seen0 = D.r41p5c().seen;
  const dseen = (k) => (D.r41p5c().seen[k] || 0) - (seen0[k] || 0);
  let en = dummy(80);
  p._finRot = -1;
  TXT.clear();
  // one full 1-2-3-4-5 chain: keep the combo counter under 15 (the conditional special would replace the 5th step) and stop tapping once the finisher rush starts (a later tap would be an air attack)
  let taps = 0;
  for (let i = 0; i < 200; i++) { st().combo = Math.min(st().combo || 0, 9); if (i % 9 === 0 && taps < 8 && !G().player.rush && dseen("r41_fx_combo5_crater") < 1) { T.tap("j"); taps++; } pin(en, 80); await T.ticks(1); seeTexts(); }
  let c = D.r41p5c(), h = P().hfx;
  const combo = { put: c.put, seen: c.seen, artFx: (G().artFxCount || 0) - art0, dropped: h.dropped, sparkCut: h.sparkCut, texts: [...TXT].filter((t) => /[가-힣]/.test(t)), cheok: D.r41p5b().cheok };
  ck("척준경 3 · 4 · 5단: 한 동작 = 원화 FX 한 장(3단 호 1 · 4단 대참격 1 · 5단 크레이터 1) · 4시대 원화 0장 · 십자 수묵 없음", c.put.arc === 1 && c.put.cleave === 1 + (h.dropped.dragon || 0) && !c.put.spark && combo.artFx === 0 && dseen("r41_fx_combo4_cross") === 0 && dseen("r41_fx_combo5_crater") === 1 && dseen("r41_fx_cheok_combo3") === 1 && (h.dropped.cleave || 0) >= 1 && (h.dropped.cleave2 || 0) >= 1 && (h.dropped.storm || 0) >= 1 && c.put.hit <= 16, Object.assign(combo, { cross: dseen("r41_fx_combo4_cross"), crater: dseen("r41_fx_combo5_crater"), note: "cleave = 4단 1장 + 일섬(별개 동작) 1장" }));
  ck("척준경 표기: 5단 시그니처 = 귀신 무장 톤(청룡 낱말 없음)", TXT.has("귀신 무장의 일격!") && TXT.has("도깨비불 파동!") && ![...TXT].some((t) => /청룡|AZURE/.test(t)), combo.texts);
  T.clearEnemies(); await T.ticks(70);
  D.r41hfxReset(); en = dummy(170);
  T.tap("k");
  for (let i = 0; i < 40; i++) { pin(en, 170); await T.ticks(1); }
  c = D.r41p5c(); h = P().hfx;
  ck("척준경 돌진: 관통(charge) 한 장 · 충차 원화 없음 · 2격의 원화 없음", c.put.charge === 1 && (G().artFxCount || 0) - art0 === 0 && (h.dropped.ram || 0) >= 1, { put: c.put, dropped: h.dropped, artFx: (G().artFxCount || 0) - art0 });
  T.clearEnemies(); await T.ticks(30);
  D.r41hfxReset(); TXT.clear(); en = dummy(120);
  D.r41ult();
  for (let i = 0; i < 90; i++) { pin(en, 120); await T.ticks(1); await T.frames(1); seeTexts(); }
  c = D.r41p5c();
  ck("척준경 필살(도깨비 용아): 풀 스케일 그대로(전용 대형 FX + 파동 섬광 3) · '도깨비불 3연파!'", c.ult.indexOf("r41_ultfx_cheok_dragonfang") >= 0 && (c.put.spark || 0) >= 3 && TXT.has("도깨비불 3연파!") && ![...TXT].some((t) => /청룡/.test(t)), { ult: c.ult, put: c.put, texts: [...TXT].filter((t) => /[가-힣]/.test(t)) });
});

// ── ⑤ ST.5 1막 공산 전투 · 신숭겸
await sec("공산 전투", async () => {
  await Q.stage(5); Q.hero(6, 1);
  T.safe(true, true);
  await T.engage(0); await T.ticks(24);
  let s = P();
  ck("ST.5 1막: 구역 압박(후백제의 포위 · 재공격 ×0.7 · 동시 공격 +2)", G().zoneState === "LOCKED" && s.zi === 0 && !!s.press && s.press.name === "후백제의 포위" && s.press.cdK === 0.7 && s.press.atk === 2, { state: G().zoneState, zi: s.zi, press: s.press });
  for (let i = 0; i < 420 && !(P().gs && P().gs.rings >= 1); i++) { if (i % 20 === 0 && T.alive() > 8) { const L = G().enemies; for (let k = 8; k < L.length; k++) if (!L[k].isMidBoss) L[k].hp = 0; } await T.ticks(1); }
  await T.ticks(20);
  s = P();
  ck("포위 물결: 양쪽에서 후백제 기병 한 쌍 + 방패 정예", !!s.gs && s.gs.rings >= 1 && s.gs.spawned >= 3 && G().enemies.some((e) => e.unit === "JURCHEN_CAV"), s.gs);
  const a0 = (P().snd.asked.alarm || 0);
  T.clearEnemies(); G().waves = [];
  D.r40ssg();
  await T.ticks(50);
  s = P();
  const say0 = s.ssg ? s.ssg.say : null;
  let maxDx = 0, faces = 0;
  for (let i = 0; i < 260; i++) { await T.ticks(1); const e = G().r40x.ssg.ent; maxDx = Math.max(maxDx, Math.abs(e.x - G().player.x)); if (i === 120) { G().player.x += 260; } }
  s = P();
  ck("신숭겸: 등 뒤에 서서 왕건 곁(260px 안)을 떠나지 않고 막아선다 · 새 대사 · 포위 10명", !!s.ssg && say0 === "폐하, 갑옷을 바꿔 입으소서 — 등 뒤는 이 신숭겸이 막겠습니다!" && maxDx <= 300 && Math.abs(s.ssg.dx) <= 190 && s.gs.blocks >= 1 && s.gs.spawned >= 13, { say0, maxDx: Math.round(maxDx), ssg: s.ssg, gs: s.gs });
  const snd = P().snd;
  ck("전투 예고(alarm): 삐삐 대신 낮은 나팔(또는 무음)", (snd.asked.alarm || 0) > a0 && snd.horn + snd.mute >= 1, snd);
  T.safe(false);
});

// ── ⑥ heroTitle 꼬리표 · 광복 오발동 · 녹두장군(내부 8) 도트 장면 · 원화 관문
await sec("꼬리표 · 광복 · 원화 관문", async () => {
  await Q.stage(11);
  ck("ST.11 heroTitle: '(임시 원화: 권율)' 꼬리표 없음", D.r41info().hero === "조선 장수 임경업", D.r41info().hero);
  await Q.stage(12);
  const a12 = P().art;
  ck("ST.12 heroTitle 꼬리표 없음 · 6시대에 들어와도 5시대 묶음을 남긴다(다음 스테이지 = 내부 8)", D.r41info().hero === "천총 양헌수" && a12.keep.indexOf(5) >= 0 && D.assets.status(5) === "ready", { hero: D.r41info().hero, keep: a12.keep, era5: D.assets.status(5) });
  D.r41ult(); await T.ticks(40);
  ck("6시대(내부 12 · 마지막 스테이지 아님): 필살에 광복 색 복원 없음", G().liberated !== true && P().final === false, { liberated: G().liberated, final: P().final });
  // natural boss kill → next stage (internal 8): the era-5 pack and the stage pack must already be baked at the moment of entry
  const was = X.auto; X.auto = true;
  const tb = await Q.toBoss();
  const b = G().boss;
  let first8 = null, libSeen = false;
  const dots0 = P().gate.dots;
  if (b) b.hp = 0;
  const ok8 = await T.waitFor(() => { if (G().libFx) libSeen = true; T.skipQuiz(); if (D.r39stage().stage === 8) { if (!first8) first8 = { art: P().art, gate: P().gate, tick: G().tick, state: T.state() }; return true; } return false; }, 80000);
  await T.waitFor(() => P().gate.open && P().gate.key === "8:5", 60000);
  X.auto = was;
  await T.frames(90);
  ck("보스 격파(내부 12): 광복 연출 없이 다음 스테이지(내부 8)로 넘어간다", ok8 && !libSeen && G().liberated !== true, { ok8, toBoss: tb, libSeen, stage: D.r39stage().stage, state: T.state() });
  ck("내부 8 진입 순간 5시대 묶음이 이미 구워져 있다(전에는 여기서부터 다시 받았다) · 원화 없이 그린 전투 프레임 0 · Lv.1", !!first8 && first8.art.era === true && first8.art.eraStatus === "ready" && P().gate.dots === dots0 && P().art.stage === true && P().gate.open && P().lv.level === 1 && T.state() === "PLAYING", { first8: { art: first8 ? first8.art : null, tick: first8 ? first8.tick : null }, dots: P().gate.dots - dots0, gate: { key: P().gate.key, open: P().gate.open, n: P().gate.n, log: P().gate.log.slice(-2) }, lv: P().lv, tick: G().tick });
  // the gate itself: jump to a stage whose art was never loaded in this run (internal 2)
  const samples = [], dots1 = P().gate.dots;
  X.auto = true;
  D.r39stage(2);
  const busy0 = P().art.busy;
  const okG = await T.waitFor(() => { const s = P(); samples.push([s.gate.on, G().tick, s.art.busy]); return s.gate.key === "2:2" && s.gate.open; }, 60000);
  X.auto = was;
  await T.frames(30);
  const held = samples.filter((x) => x[0]), heldTicks = new Set(held.map((x) => x[1])).size, g2 = P();
  ck("원화 관문: 덜 구워진 스테이지로 건너뛰면 닫히고(시뮬레이션 정지 · 수묵 가림막) 준비되면 열린다", busy0 === true && held.length > 0 && heldTicks === 1 && okG && g2.gate.open && g2.gate.log.some((l) => l.key === "2:2" && !l.timeout) && g2.art.era && g2.art.stage && g2.gate.dots === dots1 && G().tick > held[0][1], { busy0, held: held.length, heldTicks, dots: g2.gate.dots - dots1, max: g2.gate.max, log: g2.gate.log.slice(-3), art: g2.art, tick: G().tick });
  await Q.stage(10);
  D.r41ult(); await T.ticks(40);
  ck("마지막 스테이지(내부 10): 필살의 색 복원(광복)은 그대로", P().final === true && G().liberated === true, { final: P().final, liberated: G().liberated });
});

return { suite: "qa_p5d_smoke", pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R };
