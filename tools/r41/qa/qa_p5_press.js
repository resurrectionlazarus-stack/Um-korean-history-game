// R41 PHASE 5-B — stage pressure A/B (ST.6 Cheok Jun-gyeong · ST.7 Imjin war): the pressure layer on vs off (D.r41press).
//  controlled runs (the pass / fail numbers): ten unkillable enemies of the stage's own units around a hero that stands still and cannot be hurt —
//    no kills, no reinforcements, no bot: enemy attack starts per minute and attackers at once depend only on the enemies' own timers and the token cap
//  bot runs (info only): a fighting bot in the stage's real waves — the spread between runs is wide (kills interrupt attacks), so no threshold is put on them
// The off side is the P5-A behaviour (R41_PRESS ignored; ST.6 keeps its new head-count either way).
const Q = X.Q;
const R = [];
const ck = (name, ok, detail) => { R.push({ name, ok: !!ok, detail: detail === undefined ? null : detail }); return !!ok; };
const UNITS = { 7: ["YARI", "YARI", "YARI", "SAMURAI", "SAMURAI", "RONIN", "RONIN", "JP_GUNNER", "JP_GUNNER", "YARI"], 6: ["JURCHEN_INF", "JURCHEN_INF", "JURCHEN_INF", "JURCHEN_INF", "KHITAN_INF", "KHITAN_INF", "KHITAN_INF", "JURCHEN_CAV", "JURCHEN_CAV", "KHITAN_INF"] };
const edges = (g) => { let starts = 0; const prev = new Map(); return { samp: () => { for (const e of g.enemies) { const w = e.windupTimer > 0 || e.uBusy > 0; if (w && !prev.get(e.id)) starts++; prev.set(e.id, w); } }, n: () => starts }; };
const controlled = async (st, zi, on, n) => {
  D.r41press(on);
  await Q.stage(st); T.safe(true, true); Q.deployHero(1);
  await T.engage(zi); await T.ticks(20);
  const g = G(), p = g.player;
  T.clearEnemies(); g.waves = []; g.spawnQ = []; g.waveSpawnCd = 0;
  p.x = T.meta().zoneTrig[zi] + 380; p.z = 420; await T.ticks(2);
  const L = UNITS[st];
  // D.r41spawnT = the wave-spawn path (musou tuning + stage pressure fields), then made unkillable
  const mine = [];
  for (let i = 0; i < L.length; i++) { D.r41spawnT({ unit: L[i], keepPos: true }, (i % 2 ? 1 : -1) * (120 + (i >> 1) * 46), (i % 5 - 2) * 22); const e = g.enemies[g.enemies.length - 1]; e.hp = e.maxHp = 9e8; mine.push(e); }
  const cfg = mine.map((e) => e.r41cdK || 1);
  const cap = D.r41p5b().maxAtk;
  await T.ticks(40);
  const E = edges(g); X.samplers.push(E.samp);
  let ticks = 0, sumAtk = 0, maxAtk = 0, last = -1;
  // tokens = enemies holding an attack token right now (the cap the engine enforces); stray spawns (mid-boss intro etc.) are removed
  // P5-C: the ten are topped up every tick. An ally strike takes a share of the target's MAX hp (r40AllyStrike: maxHp x 0.07), so the
  //  Ming allies of ST.7 act 2 could wear a 9e8-hp enemy down in about 15 strikes: one run ended with 8 of 10 (the earlier one with 9),
  //  which thins the "off" side and inflates the on / off ratio. Unkillable now means unkillable.
  while (ticks < n) { await X.pump(1); if (g.tick === last) continue; last = g.tick; ticks++; if (g.waves.length) g.waves = []; for (let i = g.enemies.length - 1; i >= 0; i--) { if (!mine.includes(g.enemies[i])) g.enemies.splice(i, 1); else g.enemies[i].hp = g.enemies[i].maxHp; } let a = 0; for (const e of g.enemies) if (e.token) a++; sumAtk += a; if (a > maxAtk) maxAtk = a; }
  X.samplers.splice(X.samplers.indexOf(E.samp), 1);
  const alive = T.alive();
  T.clearEnemies();
  return { on, startsPerMin: Math.round(E.n() * 3600 / ticks), avgTokens: +(sumAtk / ticks).toFixed(2), maxTokens: maxAtk, cap, alive, cdK: cfg[0], ticks };
};
const battle = async (st, zi, on, n) => {
  D.r41press(on);
  await Q.stage(st); T.safe(true, false, true); Q.deployHero(1);
  await T.engage(zi); await T.ticks(30);
  const g = G(); const h0 = T.hits.n; const E = edges(g);
  X.samplers.push(E.samp);
  Q.botOn();
  const s = await Q.sample(n);
  Q.botOff();
  X.samplers.splice(X.samplers.indexOf(E.samp), 1);
  return { on, startsPerMin: Math.round(E.n() * 3600 / Math.max(1, s.samples)), hitsPerMin: +((T.hits.n - h0) * 3600 / Math.max(1, s.samples)).toFixed(1), avgAttackers: s.battleAvgAttackers, maxAttackers: s.maxAttackers, avgAlive: s.battleAvgAlive, maxAlive: s.maxAlive };
};
const out = { controlled: {}, battle: {} };
out.controlled.st7_off = await controlled(7, 1, false, 1800);
out.controlled.st7_on = await controlled(7, 1, true, 1800);
out.controlled.st6_off = await controlled(6, 1, false, 1800);
out.controlled.st6_on = await controlled(6, 1, true, 1800);
out.battle.st7_off = await battle(7, 0, false, 1200);
out.battle.st7_on = await battle(7, 0, true, 1200);
out.battle.st6_off = await battle(6, 1, false, 1200);
out.battle.st6_on = await battle(6, 1, true, 1200);
D.r41press(true);
const C = out.controlled, k = (a, b) => +(a / Math.max(1, b)).toFixed(2);
ck("통제 실측 구성: 죽지 않는 적 10명이 끝까지 남고, 압박 on 일 때만 재공격 배율이 붙는다", C.st7_off.alive === 10 && C.st7_on.alive === 10 && C.st6_off.alive === 10 && C.st6_on.alive === 10 && C.st7_off.cdK === 1 && C.st7_on.cdK === 0.74 && C.st6_off.cdK === 1 && C.st6_on.cdK === 0.72, { alive: [C.st7_off.alive, C.st7_on.alive, C.st6_off.alive, C.st6_on.alive], cdK: [C.st7_off.cdK, C.st7_on.cdK, C.st6_off.cdK, C.st6_on.cdK] });
ck("ST.7 임진왜란: 적 공격 시작(분당)이 압박 off 대비 1.1배 이상", C.st7_on.startsPerMin >= C.st7_off.startsPerMin * 1.1, { off: C.st7_off.startsPerMin, on: C.st7_on.startsPerMin, x: k(C.st7_on.startsPerMin, C.st7_off.startsPerMin) });
ck("ST.7: 동시 공격 상한 7 → 8 · 공격 토큰 평균이 늘고, 순간 최대는 상한 + 1(같은 틱에 둘이 집는 경우) 안", C.st7_off.cap === 7 && C.st7_on.cap === 8 && C.st7_off.maxTokens <= 8 && C.st7_on.maxTokens <= 9 && C.st7_on.avgTokens >= C.st7_off.avgTokens, { cap: [C.st7_off.cap, C.st7_on.cap], max: [C.st7_off.maxTokens, C.st7_on.maxTokens], avg: [C.st7_off.avgTokens, C.st7_on.avgTokens] });
ck("ST.6 척준경: 적 공격 시작(분당)이 압박 off 대비 1.1배 이상", C.st6_on.startsPerMin >= C.st6_off.startsPerMin * 1.1, { off: C.st6_off.startsPerMin, on: C.st6_on.startsPerMin, x: k(C.st6_on.startsPerMin, C.st6_off.startsPerMin) });
ck("ST.6: 동시 공격 상한 6 → 8 · 공격 토큰 평균이 늘고, 순간 최대는 상한 + 1 안", C.st6_off.cap === 6 && C.st6_on.cap === 8 && C.st6_off.maxTokens <= 7 && C.st6_on.maxTokens <= 9 && C.st6_on.avgTokens >= C.st6_off.avgTokens, { cap: [C.st6_off.cap, C.st6_on.cap], max: [C.st6_off.maxTokens, C.st6_on.maxTokens], avg: [C.st6_off.avgTokens, C.st6_on.avgTokens] });
ck("실전 웨이브(전투 봇 · 참고 수치): 전투 밀도 유지 — ST.7 동시 20명 이상 · 공격자 상한 8(ST.7 1막 = P5-F 동래성 수성 압박 7 + 4 = 11)", out.battle.st7_on.maxAlive >= 20 && out.battle.st7_off.maxAlive >= 20 && out.battle.st7_off.maxAttackers <= 8 && out.battle.st7_on.maxAttackers <= 11 && out.battle.st6_on.maxAttackers <= 8, { st7: { off: out.battle.st7_off.startsPerMin, on: out.battle.st7_on.startsPerMin }, st6: { off: out.battle.st6_off.startsPerMin, on: out.battle.st6_on.startsPerMin }, maxAttackers: { st7_off: out.battle.st7_off.maxAttackers, st7_on: out.battle.st7_on.maxAttackers, st6_on: out.battle.st6_on.maxAttackers } });
return { pass: R.filter((r) => r.ok).length, total: R.length, fails: R.filter((r) => !r.ok), checks: R, ab: out };
