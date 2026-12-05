// R41 PHASE 5-I smoke — final commander x1.45 HP / x0.78 pattern gap, phase-3 crimson barrier (-85% · 22% floor),
// Danbi time portal + 10-hero relay summon (single-sheet cache, 6 armed heroes with T3 weapons in hand), barrier shatter + groggy,
// last hit left to the hero (boss survives the summon at 15%), Kim Won-bong casings x1.8 / afterimage alpha 0.70, boss rush / other stages off.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5i_smoke.js --out tools/r41/evidence/qa_p5i_smoke_final.json
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); };
const sec = async (name, fn) => { try { await fn(); } catch (e) { ck(name + " — 예외", false, String(e && e.stack || e).slice(0, 500)); } };
const P = () => D.r41p5i();
const NUM = {};
X.auto = true;

// ── ① 김원봉(내부 10) 황금 탄피 ×1.8 · 먹 외곽선 · 튈 때 글린트 / 잔상 처음 불투명도 ≈ 0.70
await sec("김원봉 탄피 · 잔상", async () => {
  await Q.stage(10); Q.deployHero(1); T.safe(true, true); await T.ticks(10);
  T.clearEnemies(); G().waves = []; await T.ticks(10);
  const s0 = P().stat;
  let maxA = 0, seenG = 0;
  const watch = () => { for (const q of G().player.ghosts) if (q.k41g || q.name === "slide") { seenG++; maxA = Math.max(maxA, q.alpha); } };
  T.down("d"); for (let i = 0; i < 40; i++) { await T.ticks(1); watch(); } T.up("d");
  T.down("a"); T.tap("c"); for (let i = 0; i < 24; i++) { await T.ticks(1); watch(); } T.up("a");
  T.tap("k"); for (let i = 0; i < 20; i++) { await T.ticks(1); watch(); }
  for (let i = 0; i < 90; i++) { if (i % 8 === 0) T.tap("j"); await T.ticks(1); watch(); }
  await T.ticks(60);
  const s1 = P().stat, kw = P().kw;
  NUM.kwb = { alpha: kw.alpha, maxGhostAlpha: +maxA.toFixed(3), ghostSamples: seenG, caseW: kw.caseW, caseH: kw.caseH, caseDraw: s1.caseDraw - s0.caseDraw, glint: s1.glint - s0.glint, casesAfter: kw.cases };
  ck("잔상(달리기 · 점프 · 회피 · 교차 연사) 처음 불투명도 ≈ 0.70(전 0.42 ~ 0.62) · 실제 잔상에서 0.62 이상이 보인다", kw.alpha.run === 0.7 && kw.alpha.air === 0.7 && kw.alpha.cross === 0.7 && kw.alpha.dash >= 0.7 && maxA >= 0.62 && seenG > 20, NUM.kwb);
  ck("황금 탄피 [P5-L] 1/4(16.2 × 6.5 → 4.1 × 1.6) · 먹 외곽선 · 금빛 코어로 그려진다", kw.caseW === 4.1 && kw.caseH === 1.6 && NUM.kwb.caseDraw > 0, NUM.kwb);
  ck("탄피가 바닥에 튈 때 흰 글린트(튄 순간 2프레임)", NUM.kwb.glint > 0 && NUM.kwb.casesAfter === 0, NUM.kwb);
});

// ── ② 보스러시 · 다른 스테이지에서는 꺼짐
await sec("범위", async () => {
  const g = G(), was = g.r40rush; g.r40rush = { fake: 1 }; const inRush = P().on; g.r40rush = was;
  NUM.scope = { stage10: P().on, rush: inRush };
  await Q.stage(9); await T.ticks(4); NUM.scope.stage9 = P().on;
  ck("ST.11 최종전에서만 켜짐(보스러시 r40rush · 다른 스테이지 = 꺼짐)", NUM.scope.stage10 === true && NUM.scope.rush === false && NUM.scope.stage9 === false, NUM.scope);
});

// ── ③ 최종 사령관 강화 · 낱장 사전 로드 · 3페이즈 흑적 결계
let tickT0 = 0;
await sec("보스 강화 · 결계", async () => {
  await Q.stage(10); Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
  const ok = await Q.toBoss(); await T.ticks(30);
  const a = P();
  NUM.boss = { toBoss: ok, hpBase: a.I && a.I.hpBase, maxHp: a.boss && a.boss.maxHp, cdBase: a.I && a.I.cdBase, cdMult: a.boss && a.boss.cdMult, init: a.stat.init };
  ck("체력 ×1.45(보스전 진입 때 한 번) · 패턴 간격 ×0.78", ok && a.stat.init === 1 && Math.abs(a.boss.maxHp - Math.round(a.I.hpBase * 1.45)) <= 1 && Math.abs(a.boss.cdMult - a.I.cdBase * 0.78) < 1e-6, NUM.boss);
  await T.waitFor(() => Object.values(P().cache.st).every((s) => s === "ready"), 20000);
  const c = P().cache;
  NUM.cache = { on: c.on, own: c.own, n: Object.keys(c.st).length, st: c.st };
  ck("보스전 진입 때 소환 낱장 26장(자세 · T3 무기 · 전용 FX · 단비 — [P5-K] 척준경은 무기 든 ult_cast 한 장)만 r41Img 로 미리 받음 — ACTOR_SPEC 시트 없음", c.on && NUM.cache.n === 26 && Object.values(c.st).every((s) => s === "ready") && c.own >= 20, { on: c.on, own: c.own, n: NUM.cache.n });
  // 패턴 간격 실측: 1페이즈에서 공격 사이 틱(부팅 직후 첫 공격 제외)
  const b = G().boss;
  b.hp = Math.round(b.maxHp * 0.32); await T.ticks(70);
  const p = P();
  NUM.bar = { phase: p.boss.phase, st: p.I.st, floor: p.I.floor, floorPct: +(p.I.floor / p.boss.maxHp * 100).toFixed(2), dmgK: p.boss.dmgK, barrier: p.stat.barrier };
  ck("3페이즈(33%) 진입 = 검붉은 압도 결계(받는 피해 ×0.15 · 체력 하한 22%)", p.boss.phase === 3 && p.I.st === "barrier" && Math.abs(p.boss.dmgK - 0.15) < 1e-9 && Math.abs(NUM.bar.floorPct - 22) < 0.05 && p.stat.dome > 0, NUM.bar);
  // 버팀(360틱) 경로: 체력을 25% 위(27%)에 두고 · 결계 중에도 주인공 공격은 15%만 들어간다(가까이 붙어 연타)
  b.hp = Math.round(b.maxHp * 0.27);
  const h0 = b.hp; G().player.x = b.x - 90; G().player.z = b.z;
  for (let i = 0; i < 60; i++) { if (i % 5 === 0) T.tap("j"); await T.ticks(1); if (b.hp < h0) break; }
  NUM.bar.hitDrop = h0 - b.hp;
  ck("결계 중에도 주인공 공격은 들어간다(−85% · 격파 없음)", NUM.bar.hitDrop > 0 && !G().boss.quizTriggered, NUM.bar);
  await T.ticks(400, () => P().I.st === "summon");
  const t = P();
  NUM.trig = t.stat.trig; tickT0 = t.I.t0;
  ck("결계로 6초(360틱)를 버티면 단비 시공 포탈 자동 발동(체력 25% 위)", t.I.st === "summon" && t.stat.trig && t.stat.trig.why === "hold" && t.stat.trig.bt >= 360 && t.stat.trig.hp > 25, NUM.trig);
});

// ── ④ 단비 시공 포탈 · 10영웅 릴레이(약 8.5초 · 0.65 ~ 0.75초 간격 · 연출 중 보스 · 주인공 무적 · 15% 선까지만)
await sec("신시 어셈블", async () => {
  T.safe(false); // 주인공 보호를 게임 쪽 보호만으로 본다(하니스 무적 끔)
  const g = G(), b = g.boss, st = g.stats;
  g.player.invincibleTimer = 0;
  let prevHp = st.hp, drops = 0;
  let minPct = 999, dead = false, protOk = true, invOk = true, teleMax = 0, pcts = [];
  let lastK = 0;
  for (let i = 0; i < 560; i++) {
    await T.ticks(1);
    const p = P();
    if (p.I.st === "summon") { if (!(p.boss.phaseInv > 0)) invOk = false; teleMax = Math.max(teleMax, (g.bossTele || []).length); if (!p.prot) protOk = false; }
    if (p.I.k !== lastK) { lastK = p.I.k; pcts.push(p.boss.pct); }
    minPct = Math.min(minPct, p.boss.pct); if (p.boss.dying || p.boss.quiz) dead = true;
    if (st.hp < prevHp) drops++;
    if (p.I.k === 9 && p.I.vt >= p.em[9] + 1 && st.hp > st.maxHp * 0.3) st.hp = Math.round(st.maxHp * 0.3); // 회복 +40% 확인용
    prevHp = st.hp;
    if (p.I.st === "groggy") break;
  }
  const p = P(), S = p.stat;
  const keys = ["hunter", "haemosu", "yusin", "joyeong", "wanggeon", "cheok", "gwonyul", "yangeo", "jeon", "hong"];
  const gaps = S.strikes.slice(1).map((s, i) => s.tick - S.strikes[i].tick);
  NUM.sum = { strikes: S.strikes.map((s) => s.key + ":" + s.hp), gaps, total: S.shatter ? S.shatter.tick - tickT0 : null, end: p.end, minPct, pcts, protTicks: S.prot, guardBlock: S.guardBlock, teleMax, hero: S.hero, wpn: S.wpn, fx: S.fx, portal: S.portal, danbi: S.danbi, circle: S.circle, bubble: S.bubble, cp: S.cp, hud: S.hud, dmgHits: drops };
  ck("단비: 김원봉 뒤 공중 · 황금 수묵 마법진 · 말풍선(\"" + p.cfg.line.join(" ") + "\") · 짝꿍 단비는 그동안 숨김", S.danbi > 100 && S.circle > 100 && S.bubble > 60 && S.cp > 100, { danbi: S.danbi, circle: S.circle, bubble: S.bubble, cp: S.cp });
  ck("10영웅이 차례로 포탈에서 나와 일격(대사냥꾼 → … → 홍범도 · 8번 양헌수 · 어재연 동시)", S.strikes.length === 10 && S.strikes.map((s) => s.key).join() === keys.join() && S.hero.yangeo > 2 * 30 && S.portal > 300, NUM.sum);
  ck("간격 0.65 ~ 0.75초(39 ~ 45틱) · [P5-L] 영웅 컷인 0.52초(31틱) → 전체 약 8초(영웅 연출 끝 = " + p.end + "틱)", gaps.length === 9 && gaps.every((d) => d >= 39 && d <= 45) && p.end >= 500 && p.end <= 520 /* [P5-N] 포탈 임팩트 +30틱 뒤 릴레이 */, { gaps, end: p.end });
  ck("맨손 방지: 무기 분리 5명(대사냥꾼 · 해모수 · 양헌수 · 어재연 · 홍범도 — [P5-K] 척준경은 무기를 든 ult_cast 원화)은 T3 무기를 손에 쥐고 그려진다", ["hunter", "haemosu", "yang", "eo", "hong"].every((k) => S.wpn[k] > 20), S.wpn);
  ck("보스 체력은 일격마다 조금씩 15% 선까지만(소환으로 죽지 않음)", S.strikes.every((s, i) => s.alive && (i === 0 || s.hp < S.strikes[i - 1].hp)) && Math.abs(S.strikes[9].hp - 15) < 0.05 && minPct >= 14.99 && !dead, { pcts: S.strikes.map((s) => s.hp), minPct, dead });
  ck("연출 중 보스 무적(phaseInv) · 예고 0 · 주인공 무적(피격 0)", invOk && teleMax === 0 && protOk && NUM.sum.dmgHits === 0, { invOk, teleMax, protOk, hits: NUM.sum.dmgHits, guardBlock: S.guardBlock });
  // ⑤ 결계 붕괴 · 대그로기 · 각성 · 회복 · 팝업
  const sh = S.shatter;
  NUM.shatter = { sh, st: p.I.st, stunT: p.boss.stunT, dmgK: p.boss.dmgK, ult: st.ult, hp: st.hp, maxHp: st.maxHp, popupFrames: S.popup, shards: S.shards };
  ck("홍범도 일격에 흑적 결계 붕괴 → 대그로기 4.5초(270틱 · 받는 피해 ×1.5)", sh && sh.alive && p.I.st === "groggy" && p.boss.stunT >= 260 && p.boss.dmgK === 1.5, NUM.shatter);
  ck("김원봉 각성 게이지 100% · 체력 +40%(30% → 70%)", sh && sh.ult === 100 && Math.abs(sh.heal - Math.round(sh.maxHp * 0.4)) <= 1, NUM.shatter);
  await T.ticks(50); await T.frames(4);
  const S2 = P().stat;
  ck("10영웅 모두 몸 원화 + 전용 FX 가 실제로 그려진다(홍범도 포함 · 연출 끝까지)", keys.every((k) => S2.hero[k] > 40 && S2.fx[k] > 30), { hero: S2.hero, fx: S2.fx });
  ck("팝업 「" + p.cfg.pop + "」 · 결계 조각", S2.popup > 0 && S2.shards > 0, { popup: S2.popup, shards: S2.shards });
});

// ── ⑥ 막타는 주인공의 몫: 대그로기 중 피해 ×1.5 → 주인공 공격으로 격파 · 낱장 캐시 정리
await sec("막타", async () => {
  T.safe(true, true);
  const g = G(), b = g.boss;
  g.player.x = b.x - 90; g.player.z = b.z;
  const h0 = b.hp;
  for (let i = 0; i < 60; i++) { if (i % 5 === 0) T.tap("j"); await T.ticks(1); }
  NUM.last = { drop: h0 - b.hp, dmgK: P().boss.dmgK };
  b.hp = Math.max(1, Math.round(b.maxHp * 0.002));
  for (let i = 0; i < 200 && !b.quizTriggered && !b.dying; i++) { if (i % 5 === 0) T.tap("j"); await T.ticks(1); }
  await T.ticks(10);
  const p = P();
  NUM.last.killed = !!(b.quizTriggered || b.dying); NUM.last.cache = { on: p.cache.on, drop: p.stat.drop, st: Object.values(p.cache.st).filter((s) => s !== "none").length };
  ck("대그로기 중 주인공 공격이 들어간다(받는 피해 ×1.5)", NUM.last.drop > 0 && NUM.last.dmgK === 1.5, NUM.last);
  ck("마지막 일격은 주인공이 — 주인공 공격으로 격파(시험 / 격파 연출로)", NUM.last.killed, NUM.last);
  ck("보스 격파 뒤 소환 낱장 캐시 비움(이 소환이 처음 받은 그림만)", !p.cache.on && p.stat.drop >= 1 && NUM.last.cache.st <= 27 - p.stat.own, NUM.last.cache);
});

// ── ⑦ 맨손 방지 정밀: 쥔 자리 ±10px 안에 몸 원화의 불투명 픽셀(손) · 무기 원화의 쥔 자리도 불투명
await sec("쥔 자리", async () => {
  const L = D.r41iRig(), out = {};
  const load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const opaque = (im, x, y, r) => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x2 = c.getContext("2d"); x2.drawImage(im, 0, 0); const d = x2.getImageData(Math.max(0, x - r), Math.max(0, y - r), r * 2 + 1, r * 2 + 1).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n; };
  for (const e of L) {
    const body = await load(e.pose), wp = await load(e.img);
    out[e.key] = { fr: e.fr, body: body && e.fr ? opaque(body, Math.round(e.fr[0]), Math.round(e.fr[1]), 10) : -1, grip: wp ? opaque(wp, 70, 60, 10) : -1 };
  }
  NUM.rig = out;
  ck("5명 모두 리그 좌표가 있고(근접 = R27_HUNTER / R26_HM · 총 = MANIFEST r41.gun · 어재연 = 앞 손 실측) 손 ±10px 이 불투명 · 무기 쥔 자리 불투명", L.length === 5 && L.every((e) => Array.isArray(e.fr)) && Object.values(out).every((o) => o.body > 150 && o.grip > 60), out);
});

// ── ⑧ 체력 25% 이하 경로 + 결계 체력 하한 22%(새 보스전 — 보스 한 마리마다 한 번)
await sec("25% 경로 · 하한", async () => {
  await Q.stage(10); Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
  const ok = await Q.toBoss(); await T.ticks(30);
  const b = G().boss;
  b.hp = Math.round(b.maxHp * 0.32); await T.ticks(70);
  const a = P();
  b.hp = Math.round(b.maxHp * 0.1); await T.ticks(2);
  const q = P();
  NUM.hpPath = { ok, init: a.stat.init, st0: a.I.st, pct: q.boss.pct, quiz: q.boss.quiz, dying: q.boss.dying, st: q.I.st, trig: q.stat.trig };
  ck("결계 중 체력을 밀어도 하한 22%(격파 · 시험 없음) → 25% 이하 경로로 즉시 발동", ok && a.I.st === "barrier" && q.boss.pct >= 21.99 && !q.boss.quiz && !q.boss.dying && q.I.st === "summon" && q.stat.trig && q.stat.trig.why === "hp", NUM.hpPath);
});

return { checks: R, num: NUM };
