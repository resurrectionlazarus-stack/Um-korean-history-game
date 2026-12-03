// PHASE 1 QA — musou density, K.O. counter, mob auto-scaling off, mob damage 35%, roam ambush removed, HUD boss names,
// Buddha barrier only in ST.6, ST.1 arena sweep, image retry, hit-stop / shake numbers, combo tiers, signature, ult takeover.
const Q = X.Q, g0 = G();
const checks = [];
const chk = (name, ok, info) => { checks.push({ name, ok: !!ok, info: info === undefined ? null : info }); return !!ok; };
const out = { checks };
const ONLY = ARG && ARG.only; const on = (k) => !ONLY || ONLY.includes(k); // --arg '{"only":[9]}' runs a subset
// internal stage ids (PHASE 3 adds 11 = display 8 leg 1 · 12 = display 8 leg 2)
const MAP = ARG && ARG.map || { imjin: 7, ugeumchi: [8, 3], wanggeon: 5, goryeoWar: 6, bossStages: typeof D.r41stage === "function" ? [3, 4, 5, 6, 7, 11, 12, 8, 9, 10] : [3, 4, 5, 6, 7, 8, 9, 10] };

// ── 1. constants / feel numbers
if (on(1)) {
  await Q.stage(MAP.imjin);
  await T.engage(0);
  await T.ticks(3);
  const r = D.r41();
  out.feel = { cap: r.cap, maxAtk: r.maxAtk, reinforceAt: r.reinforceAt, queueCd: r.queueCd, hitstop: r.hitstop, shakePx: r.feel.shakePx, ribbonMs: r.feel.ribbonMs, mobDmgK: r.feel.mobDmgK, wave0: r.wave0 };
  chk("ST.7 cap 25~30", r.cap >= 25 && r.cap <= 30, r.cap);
  const sg41 = typeof D.r41p5f === "function" && !!D.r41p5f().siege.on; // P5-F: Dongnae 60 s siege press = 7 + 4
  chk("max attackers 6~8 (P5-B: the Imjin stage pressure adds one — 7 -> 8; P5-F siege run: 11)", sg41 ? r.maxAtk === 11 : r.maxAtk >= 6 && r.maxAtk <= 8, { maxAtk: r.maxAtk, siege: sg41 });
  chk("queue release 4~5 ticks", r.queueCd >= 4 && r.queueCd <= 5, r.queueCd);
  chk("hit-stop light 40ms / heavy 90ms / fin 90~110ms / kill 90~110ms", Math.abs(r.hitstop.light * 16.667 - 40) < 1 && Math.abs(r.hitstop.heavy * 16.667 - 90) < 1 && r.hitstop.fin * 16.667 >= 90 && r.hitstop.fin * 16.667 <= 110 && r.hitstop.kill * 16.667 >= 90 && r.hitstop.kill * 16.667 <= 110, r.hitstop);
  chk("shake peak 12px · ribbon 280ms", r.feel.shakePx === 12 && r.feel.ribbonMs === 280);
}

// ── 2. ST.7 density with a fighting bot + K.O. counter
if (on(2)) {
  T.safe(true, false, true);
  T.clearEnemies();
  out.hero7 = Q.deployHero(1);
  await T.engage(0);
  const ko0 = D.r41().ko;
  Q.botOn();
  const s = await Q.sample(1500);
  Q.botOff();
  const r = D.r41();
  out.st7 = Object.assign({ ko: r.ko - ko0, waves: r.waves, hits: T.hits.n }, s);
  chk("ST.7 simultaneous enemies >= 20", s.maxAlive >= 20, s.maxAlive);
  // R40 baseline (X-ray, same kind of bot): 3.94 alive on average in ST.7 — the bot is a perfect, tireless attacker, so this is a lower bound for a child
  chk("ST.7 average alive in zone battles >= 10 (R40: 3.94)", s.battleAvgAlive >= 10, s.battleAvgAlive);
  chk("K.O. counter increases with kills", r.ko - ko0 >= 10, r.ko - ko0);
  // P5-B: the K.O. number is a DOM emblem at the top right (the canvas keeps only the milestone ink flash).
  // The emblem is refreshed with the HUD: every 6 ticks while PLAYING. So stop the fight first and read the number after play has
  // run for a full refresh period — then it must equal the running total exactly (same method as qa_p5 F).
  // (P5-C: the old form compared 8 frames after the bot stopped with a +-3 tolerance. Those frames can all fall inside the hit-stop
  //  of a multi-kill finisher, with the HUD not refreshed yet: one run read 469 on the emblem against 475.)
  { T.clearEnemies(); G().waves = []; G().spawnQ = [];
    const t0 = Date.now(); while (Date.now() - t0 < 12000 && T.state() !== "PLAYING") { await T.frames(4); await T.sleep(50); }
    const tk = G().tick; await T.ticks(14); await T.frames(8);
    const el = document.querySelector('[data-testid="hud-ko"]');
    // P5-E: a kill credited by a dying enemy in the last ticks lands after the HUD refresh — give it up to 6 more refresh periods
    for (let i = 0; i < 6 && el && +el.dataset.ko !== G().stats.ko; i++) { await T.ticks(6); await T.frames(4); }
    chk("K.O. HUD drawn (top-right emblem shows the count)", r.koDrawn > 0 && !!el && G().tick - tk >= 6 && +el.dataset.ko === G().stats.ko && G().stats.ko >= r.ko, { koDrawn: r.koDrawn, dom: el && el.dataset.ko, ko: G().stats.ko, atSampleEnd: r.ko, ticks: G().tick - tk, state: T.state() }); }
  chk("ink ribbons drawn", r.inkDrawn > 0 && r.inkCount > 0, { ink: r.inkCount, drawn: r.inkDrawn });
}

// ── 3. mob auto-scaling off (same unit, same zone: HP must not follow level / weapon tier / atk)
if (on(3)) {
  await Q.stage(MAP.imjin);
  T.safe(true, true);
  const g = G();
  Q.deployHero(1);
  await T.engage(1);
  await T.ticks(50);
  const a = D.r41mob().filter((m) => !m.elite && !m.mid);
  const byUnit = {};
  a.forEach((m) => { byUnit[m.unit] = m.maxHp; });
  const hit0 = D.r41hit(1.3);
  // grow the hero the way a stage does: +4 levels, weapon tier 3, +weapon bonus
  g.stats.level += 4; g.stats.weaponTier = 3; g.stats.weaponAtkBonus = (g.stats.weaponAtkBonus || 0) + 220; g.stats.atk += 220;
  T.clearEnemies(); g.waves = [9]; g.waveSpawnCd = 2;
  await T.ticks(40);
  const b = D.r41mob().filter((m) => !m.elite && !m.mid);
  const diff = b.filter((m) => byUnit[m.unit] != null && byUnit[m.unit] !== m.maxHp);
  const hit1 = D.r41hit(1.3);
  const sample = b[0] || a[0];
  out.scaling = { before: byUnit, afterSample: b.slice(0, 4), heroHitBefore: hit0, heroHitAfter: hit1, hitsToKillBefore: sample ? +(sample.maxHp / (hit0 * 1.43)).toFixed(2) : null, hitsToKillAfter: sample ? +(sample.maxHp / (hit1 * 1.43)).toFixed(2) : null, powerF: b.map((m) => m.powerF).slice(0, 3) };
  chk("mob HP does not follow hero growth", a.length > 0 && b.length > 0 && diff.length === 0, { compared: b.length, changed: diff.length });
  chk("mobs die in 1~2 hits after growth", out.scaling.hitsToKillAfter != null && out.scaling.hitsToKillAfter <= 2.05, out.scaling.hitsToKillAfter);
  chk("mobs take 2~3 basic hits at stage entry", out.scaling.hitsToKillBefore != null && out.scaling.hitsToKillBefore >= 1.2 && out.scaling.hitsToKillBefore <= 3.2, out.scaling.hitsToKillBefore);
  // P5-B: the pressure stages (ST.6 / ST.7) multiply the 35% by their dmgK (x1.2 -> 42%); every other stage stays at 35%
  { const K = typeof D.r41p5b === "function" && D.r41p5b().press ? D.r41p5b().press.dmgK : 1; const want = 0.35 * K;
    chk("mob damage multiplier is 35% of before x the stage pressure (machine-gun nests keep 100%)", b.length > 0 && Math.abs(want - 0.42) < 0.001 && b.every((m) => m.tactic === "mg" ? Math.abs(m.dmg / m.dmg0 - 1) < 0.01 : Math.abs(m.dmg / m.dmg0 - want) < 0.01), { want, sample: b.slice(0, 3).map((m) => [m.unit, m.dmg0, m.dmg]) }); }
}

// ── 4. roaming ambush removed: walking between zones spawns no enemies, drops a heal item, tells the story
if (on(4)) {
  await Q.stage(3);
  T.safe(true, true);
  const g = G();
  T.clearEnemies(); g.waves = []; g.zoneIdx = 1; g.zoneState = "GO"; g.goT = 0; g.bossActive = false;
  const m = T.meta();
  const x0 = m.zoneTrig[0] + 700, x1 = m.zoneTrig[1] - 60;
  const pk0 = D.r41().restDrops;
  let maxRoam = 0;
  for (let x = x0; x < x1; x += 90) { g.player.x = x; await T.ticks(2); const n = g.enemies.filter((e) => e.roam && e.state !== "DYING").length; if (n > maxRoam) maxRoam = n; }
  const log = (g.r38roamLog || []).filter((l) => l.zone === 1);
  out.roam = { maxRoam, log, restDrops: D.r41().restDrops - pk0, story: g.r38story && g.r38story.last };
  chk("no roaming ambush spawns between zones", maxRoam === 0 && log.length > 0 && log.every((l) => l.n === 0), { maxRoam, points: log.length });
  chk("rest point drops a heal item", D.r41().restDrops - pk0 >= 1, D.r41().restDrops - pk0);
}

// ── 5. HUD boss name == stage boss name on every stage that has a boss
if (on(5)) {
  out.bossNames = {};
  let bad = [];
  for (const st of MAP.bossStages) {
    await Q.stage(st);
    T.safe(true, true);
    const ok = await Q.toBoss();
    await T.frames(50);
    await T.sleep(250);
    await T.frames(6);
    const hud = Q.bossHud();
    const name = D.r39stage().bossName;
    const hit = !!(ok && hud && name && hud.indexOf(name) >= 0);
    out.bossNames[st] = { hud, name, ok: hit };
    if (!hit) bad.push(st);
    T.clearEnemies(); G().bossActive = false; G().boss = null;
  }
  chk("HUD boss name matches the stage boss on all stages", bad.length === 0, bad.length ? "mismatch " + bad.join(",") : Object.keys(out.bossNames).length + " stages");
}

// ── 6. Buddha barrier: never in the Wang Geon stage, still works in the Goryeo-war stage
if (on(6)) {
  const run = async (st) => {
    await Q.stage(st);
    T.safe(true, true);
    D.r31autoQuiz(true);
    const ok = await Q.toBoss();
    const g = G();
    await T.ticks(120);
    if (!g.boss) return { boss: false };
    // ST.6 boss changes skin at 50% (Paduban -> Ajibaldo, HP refilled), so push it under 35% more than once
    for (let k = 0; k < 3 && g.boss && !(g.boss.fortress || g.boss.fortressDone); k++) { g.boss.phaseInv = 0; g.boss.hp = g.boss.maxHp * 0.3; await T.ticks(150); }
    return { boss: ok, fortress: !!(g.boss && (g.boss.fortress || g.boss.fortressDone)), log: (g.buddhaLog || []).length, on: D.r41().buddha };
  };
  const a = await run(MAP.wanggeon);
  const b = await run(MAP.goryeoWar);
  out.buddha = { wanggeon: a, goryeoWar: b };
  chk("ST.5 (Wang Geon): Buddha barrier never triggers", a.boss && !a.fortress && !a.on, a);
  if (typeof D.r41bud !== "function") chk("ST.6 (Goryeo wars): Buddha barrier still triggers", b.boss && b.fortress && b.on, b);
  else {
    // PHASE 3 moved the blessing inside ST.6: from the final boss (1361 Red Turbans) to the act-3 mid-boss (1232 Mongol general) — "Buddha blessing only in the Mongol act"
    chk("ST.6 final boss: no Buddha barrier (PHASE 3: the blessing belongs to act 3)", b.boss && !b.fortress, b);
    await Q.stage(MAP.goryeoWar);
    T.safe(true, true);
    D.r31autoQuiz(true);
    await T.engage(2);
    const g = G();
    const mid = () => g.enemies.find((e) => e.isMidBoss && e.state !== "DYING");
    for (let i = 0; i < 120 && !mid() && g.zoneState === "LOCKED"; i++) { for (const e of g.enemies) if (!e.isMidBoss && e.state !== "DYING") e.hp = 0; await T.ticks(8); }
    const m = mid();
    if (m) { m.hp = m.maxHp * 0.3; await T.ticks(14); }
    const c = D.r41bud();
    out.buddha.mongolAct = c;
    chk("ST.6 act 3 (Mongol general): Buddha barrier triggers on the mid-boss", !!m && c.on && c.fortress, c);
  }
}

// ── 7. ST.1 boss arena: leftover roaming mobs are swept on entry
if (on(7)) {
  await Q.stage(1);
  T.safe(true, true);
  const g = G();
  T.clearEnemies(); g.waves = []; g.paleoWaves = null; g.zoneIdx = 3; g.zoneState = "ROAM"; g.bossActive = false; g.r39sealDone = true;
  const m = T.meta();
  g.player.x = m.zoneTrig[3] - 200; g.player.z = 420;
  await T.ticks(2);
  const sw0 = D.r41().arenaSwept;
  // plant three "roaming" beasts the way the old ambush did (DEV spawn helper keeps the engine's own constructor)
  const before = g.enemies.length;
  D.r41spawnRoam(3);
  const planted = g.enemies.length - before;
  g.player.x = m.zoneTrig[3] + 40;
  await T.ticks(6);
  const left = g.enemies.filter((e) => e.roam).length;
  out.arena = { planted, swept: D.r41().arenaSwept - sw0, left, boss: !!g.bossActive };
  chk("ST.1 arena: roaming leftovers removed on entry", planted === 3 && left === 0 && D.r41().arenaSwept - sw0 === 3, out.arena);
}

// ── 8. image loader retry with exponential back-off (2 simulated failures, then success; 4 failures = give up)
if (on(8)) {
  D.r41retrySim(2);
  const r0 = D.r41().retry;
  const t0 = Date.now();
  const a = await D.r41loadTest("assets/fx/r40_hit_spark.webp");
  const ms = Date.now() - t0;
  const r1 = D.r41().retry;
  D.r41retrySim(4);
  const b = await D.r41loadTest("assets/fx/r40_hit_spark.webp");
  const r2 = D.r41().retry;
  D.r41retrySim(0);
  out.retry = { ok: a, ms, tried: r1.tried - r0.tried, recovered: r1.recovered - r0.recovered, giveUp: b, failed: r2.failed - r1.failed, tried2: r2.tried - r1.tried };
  chk("loader recovers after 2 failures (250 + 500 ms back-off)", a === true && r1.tried - r0.tried === 2 && r1.recovered - r0.recovered === 1 && ms >= 700, out.retry);
  chk("loader gives up after 3 retries", b === false && r2.tried - r1.tried === 3 && r2.failed - r1.failed === 1);
}

// ── 9. combo tiers by weapon tier, signature on the 5th, ult takeover, K.O. milestones
if (on(9)) {
  await Q.stage(3);
  T.safe(true, true);
  const g = G();
  g.stats.level = 1; g.stats.weaponTier = 1;
  const lv1 = D.r41().lv;
  g.stats.weaponTier = 2;
  const lv2 = D.r41().lv;
  g.stats.weaponTier = 3;
  const lv3 = D.r41().lv;
  out.tiers = { lv1, lv2, lv3 };
  chk("weapon tier 2 opens the 4th hit, tier 3 opens the 5th", lv1 < 3 && lv2 === 3 && lv3 === 4, out.tiers);
  await T.engage(0);
  await T.ticks(60);
  const s0 = D.r41().stat.sig;
  // 4 hits + one more press = rush -> signature. No enemies in reach: a 15-hit combo would fire the conditional special instead of the rush
  T.clearEnemies(); g.waves = []; g.spawnQ = []; g.special = null;
  await T.ticks(4);
  g.stats.combo = 0;
  let steps = [];
  for (let i = 0; i < 5; i++) { T.tap("j"); await T.ticks(i < 3 ? 17 : 24); steps.push(g.player.comboStep); }
  await T.ticks(80);
  const r = D.r41();
  out.signature = { steps, rushes: g.rushes || 0, sig: r.sig, sigLog: r.sigLog, punch: r.punch, poolDrawn: r.poolDrawn };
  chk("5th press runs the rush and fires the stage signature", (g.rushes || 0) >= 1 && r.stat.sig > s0 && r.sig && r.sig.kind === "hwangryong", out.signature);
  const u0 = r.ultCount;
  D.r41ult();
  await T.frames(70);
  const r2 = D.r41();
  out.ult = { count: r2.ultCount - u0, drawn: r2.ultDrawn };
  chk("ult takes over the screen (overlay + ribbons)", r2.ultCount - u0 === 1 && r2.ultDrawn > 0, out.ult);
  const k0 = r2.ko;
  D.r41ko(Math.max(0, 300 - k0));
  await T.frames(20);
  const r3 = D.r41();
  out.ko = { ko: r3.ko, mile: r3.mile.map((m) => m.n), mileDrawn: r3.mileDrawn };
  chk("K.O. milestones 50 / 100 / 200 / 300", [50, 100, 200, 300].every((n) => r3.mile.some((m) => m.n === n) || k0 >= n) && r3.mileDrawn > 0, out.ko);
}
out.pass = checks.every((c) => c.ok);
out.failed = checks.filter((c) => !c.ok).map((c) => c.name);
return out;
