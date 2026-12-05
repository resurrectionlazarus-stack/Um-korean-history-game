// PHASE 2 QA — gun-only archetypes: no melee / no slash FX at all, Z-axis soft auto-aim, the full move set of both archetypes.
// ARG.cases = [{ stage, kind, zone?, unit, prep? }]  (stage numbers follow the build's own table; kind = "posu" | "ssang")
const Q = X.Q;
const checks = [];
const chk = (name, ok, info) => { checks.push({ name, ok: !!ok, info: info === undefined ? null : info }); return !!ok; };
const out = { checks, cases: {} };
// internal stage ids (PHASE 3 numbering): 12 = display 8 leg 2 (양헌수 · 어재연) · 9 = display 10 (홍범도) · 10 = display 11 (김원봉)
const CASES = ARG && ARG.cases || [{ stage: 12, kind: "posu", unit: "FR_RIFLE" }, { stage: 9, kind: "posu", unit: "JP_BAYONET" }, { stage: 10, kind: "ssang", unit: "JP_BAYONET" }];

for (const C of CASES) {
  const tag = "ST." + C.stage + " " + C.kind;
  const R = out.cases[tag] = {};
  await Q.stage(C.stage);
  if (C.prep) await (0, eval)("(" + C.prep + ")")(X, T, D, G);
  T.safe(true, true);
  const g = G(), p = g.player;
  Q.deployHero(3);
  g.stats.level = Math.max(g.stats.level, 6);
  await T.engage(C.zone || 0);
  await T.ticks(20);
  const hold = () => { T.clearEnemies(); g.waves = []; g.spawnQ = []; g.waveSpawnCd = 0; };
  hold();
  const dummy = (dx, dz) => { D.r41spawn({ unit: C.unit, keepPos: true }, dx, dz); const e = g.enemies[g.enemies.length - 1]; e.hp = e.maxHp = 9e8; e.hitStun = 9999; e.attackCooldown = 9999; e.speed = 0; e.state = "ACTIVE"; e.stateTimer = 0; e.x = p.x + dx; e.z = p.z + dz; return e; };
  // watch every tick: no sword arcs, no ink ribbons, no melee frame, while the gun hero acts
  const W = R.watch = { ticks: 0, maxRibbonSlashes: 0, maxInkLive: 0, maxEll: 0, maxSlashFx: 0, atk1Frames: 0, poses: {} };
  let lastTick = -1;
  // sword arcs made by the HERO only: an enemy officer's telegraphed slash also draws a (dark-red rimmed) arc into the same list
  const heroRibbons = () => g.ribbonSlashes.filter((r) => r.colorOuter !== "#450a0a" && r.colorOuter !== "#9f1239").length;
  const watcher = () => { if (g.tick === lastTick) return; lastTick = g.tick; const s = D.r41gun(); W.ticks++; W.maxRibbonSlashes = Math.max(W.maxRibbonSlashes, heroRibbons()); W.maxInkLive = Math.max(W.maxInkLive, s.inkLive); W.maxEll = Math.max(W.maxEll, s.fx3dEll); if (s.pose === "atk1") W.atk1Frames++; if (s.pose) W.poses[s.pose] = (W.poses[s.pose] || 0) + 1; };
  X.samplers.push(watcher);
  const kindNow = D.r41gun().kind;
  chk(tag + ": stage runs the " + C.kind + " archetype", kindNow === C.kind, kindNow);
  R.pad = D.r41gun().pad;
  chk(tag + ": pad labels are gun actions", R.pad.length === 3 && R.pad[0] === "사격" && !R.pad.includes("어퍼") && !R.pad.includes("돌진"), R.pad);

  // ── A. Z-axis soft auto-aim: target 40px deeper / shallower is hit, a target 75px off is not aimed at
  const aim = async (dz) => {
    hold(); p.x = T.meta().zoneTrig[C.zone || 0] + 200; p.z = 420; p.facing = 1; p.attackTimer = 0; p.comboStep = 0; p.comboResetTimer = 0;
    await T.ticks(3);
    const e = dummy(250, dz);
    D.r41gunReset();
    const hp0 = e.hp;
    T.tap("j");
    let vz = null, aimedFlag = null;
    for (let i = 0; i < 26; i++) { await T.ticks(1); const b = D.r41bullets()[0]; if (b && vz == null) { vz = b.vz; aimedFlag = b.aimed; } }
    const s = D.r41gun().stat;
    return { dz, vz, aimedFlag, shots: s.shots, aimed: s.aimed, straight: s.straight, hits: s.hits, aimedHits: s.aimedHits, dmg: Math.round(hp0 - e.hp) };
  };
  R.aimDown = await aim(40);
  R.aimUp = await aim(-40);
  R.aimOut = await aim(75);
  chk(tag + ": auto-aim bends the shot to a target 40px deeper and hits", R.aimDown.vz > 0.5 && R.aimDown.aimedFlag === 1 && R.aimDown.aimedHits >= 1 && R.aimDown.dmg > 0, R.aimDown);
  chk(tag + ": auto-aim bends the shot to a target 40px shallower and hits", R.aimUp.vz < -0.5 && R.aimUp.aimedHits >= 1 && R.aimUp.dmg > 0, R.aimUp);
  chk(tag + ": no aim outside the 48px band (straight shot, miss)", R.aimOut.aimedFlag === 0 && Math.abs(R.aimOut.vz) < 0.01 && R.aimOut.hits === 0 && R.aimOut.dmg === 0, R.aimOut);

  // ── B. 3 -> 4 -> 5 combo, all gunfire
  hold(); await T.ticks(2);
  for (let i = 0; i < 4; i++) dummy(170 + i * 70, (i % 3 - 1) * 26);
  dummy(-150, 10);
  D.r41gunReset();
  p.comboStep = 0; p.comboResetTimer = 0; p.attackTimer = 0;
  const steps = [];
  for (let i = 0; i < 5; i++) { T.tap("j"); await T.ticks(i === 3 ? 30 : i === 4 ? 44 : C.kind === "ssang" ? 13 : 17); steps.push(D.r41gun().steps.slice(-1)[0]); }
  await T.ticks(60);
  let s = D.r41gun();
  R.combo = { steps: s.steps, shots: s.stat.shots, hits: s.stat.hits, shotguns: s.shotguns, snipes: s.stat.snipes, timeBombs: s.stat.timeBombs, blasts: s.stat.blasts, sig: s.sig };
  chk(tag + ": J runs steps 1-2-3-4-5", JSON.stringify(s.steps.slice(0, 5)) === "[1,2,3,4,5]", s.steps);
  if (C.kind === "posu") chk(tag + ": 4th = shotgun, 5th = piercing sniper shot", s.shotguns >= 1 && s.stat.snipes === 1 && s.sig && s.sig.kind === "snipe" && s.sig.hits >= 2, R.combo);
  else chk(tag + ": 4th = two-way spin fire, 5th = time bomb detonated by a mid-air shot", s.stat.timeBombs === 1 && s.stat.blasts >= 1 && s.sig && s.sig.kind === "timebomb" && s.stat.shots >= 14, R.combo);

  // ── C. K dash
  hold(); await T.ticks(2); dummy(210, 0); dummy(-160, 0);
  D.r41gunReset(); p.cdDash = 0; p.attackTimer = 0;
  const x0 = p.x;
  let far = 0;
  T.tap("k");
  for (let i = 0; i < 40; i++) { await T.ticks(1); far = Math.max(far, Math.abs(p.x - x0)); }
  s = D.r41gun();
  R.dash = { slides: s.stat.slides, shots: s.stat.shots, hits: s.stat.hits, movedPeak: Math.round(far), movedEnd: Math.round(p.x - x0), shotguns: s.shotguns };
  // peak displacement: the gunner's point-blank shotgun kicks him back a little after the slide
  chk(tag + ": K = evasive move + gunfire (no dash slash)", s.stat.slides === 1 && far > 110 && s.stat.shots >= (C.kind === "ssang" ? 4 : 7) && s.stat.hits >= 1, R.dash);

  // ── D. air J
  hold(); await T.ticks(2); dummy(200, 20); dummy(120, -20);
  D.r41gunReset(); p.attackTimer = 0;
  T.tap("c"); await T.ticks(9);
  const yAir = p.y;
  T.tap("j"); await T.ticks(12); if (C.kind === "posu") { T.tap("j"); await T.ticks(12); }
  await T.ticks(40);
  s = D.r41gun();
  R.air = { y: Math.round(yAir), air: s.stat.air, shots: s.stat.shots, hits: s.stat.hits, rains: s.rains, beams: s.stat.beams };
  chk(tag + ": jump + J = downward gunfire (no air slash)", yAir > 10 && s.stat.air >= 1 && s.stat.beams >= (C.kind === "ssang" ? 8 : 1) && s.stat.hits >= 1, R.air);

  // ── E. L special
  hold(); await T.ticks(2); dummy(240, 10); dummy(300, -20);
  D.r41gunReset(); p.cdUpper = 0; p.attackTimer = 0;
  T.tap("l"); await T.ticks(8);
  const flying = D.r41nades().length;
  await T.ticks(70);
  s = D.r41gun();
  R.special = { nadesFlying: flying, nades: s.stat.nades, blasts: s.stat.blasts, hits: s.stat.hits };
  chk(tag + ": L = thrown explosive on a parabola, area blast", s.stat.nades === (C.kind === "ssang" ? 3 : 1) && s.stat.blasts === s.stat.nades && flying >= 1 && s.stat.hits >= 1, R.special);

  // ── F. U ult: barrage, no slash arcs
  hold(); await T.ticks(2); dummy(220, 0);
  D.r41gunReset();
  const u0 = D.r41gun().gunUlts;
  D.r41ult(); await T.frames(90);
  s = D.r41gun();
  R.ult = { gunUlts: s.gunUlts - u0, beams: s.stat.beams, ribbonSlashes: heroRibbons(), allRibbons: s.ribbonSlashes };
  chk(tag + ": U = volley barrage (no sword arcs)", s.gunUlts - u0 === 1 && s.stat.beams >= 8 && heroRibbons() === 0, R.ult);

  // ── G. a real fight with the bot (keeps the firing distance)
  T.clearEnemies(); g.zoneIdx = C.zone || 0; g.zoneState = "ROAM"; p.x = T.meta().zoneTrig[C.zone || 0] - 80;
  T.safe(true, false, true);
  D.r41gunReset();
  const ko0 = D.r41().ko;
  Q.botOn({ reach: 230, every: 5 });
  const smp = await Q.sample(900);
  Q.botOff();
  T.safe(true, true);
  s = D.r41gun();
  R.fight = { ko: D.r41().ko - ko0, shots: s.stat.shots, hits: s.stat.hits, aimed: s.stat.aimed, aimedHits: s.stat.aimedHits, hitRate: s.stat.shots ? +(s.stat.hits / s.stat.shots).toFixed(2) : 0, maxAlive: smp.maxAlive, battleAvgAlive: smp.battleAvgAlive, melee: s.stat.melee, slash: s.stat.slash };
  chk(tag + ": bot fight — kills by gunfire, auto-aimed shots land", R.fight.ko >= 8 && R.fight.aimedHits >= 10 && R.fight.hitRate >= 0.5, R.fight);

  // ── totals for this case
  X.samplers.splice(X.samplers.indexOf(watcher), 1);
  const st = D.r41gun().stat;
  chk(tag + ": melee hitbox calls = 0, slash ribbons = 0 over the whole run", st.melee === 0 && st.slash === 0 && W.maxRibbonSlashes === 0 && W.maxInkLive === 0 && W.maxEll === 0, { melee: st.melee, slash: st.slash, watch: W });
  // P2 (temporary R40 art): atk1 was a sword swing and had to stay unused. P5-A (289-file pack): the gun heroes have their own 18-pose
  // sets where atk1 = standing aimed shot, drawn with the separate gun rig — so the rule is now "only gun-set poses, and the rig is on every frame".
  { const P5 = typeof D.r41p5 === "function" ? D.r41p5() : null; const rig = !!(P5 && P5.hero && P5.hero.gun && P5.hero.tiers === 3);
    // P5-E: Kim Won-bong's slide / crossfire carry the pistols inside the art itself (R41-Final-Art-30) — the rig is hidden on purpose there
    // P5-O: the gold-master Kim Won-bong art (R41-P5O-HeroGM) draws both Mausers in every pose — the rig is hidden on every frame (muzzles = MANIFEST muz41)
    const GUN18 = ["idle", "run", "run2", "run3", "run4", "run5", "run6", "run7", "run8", "atk1", "atk2", "atk3", "atk_prep", "atk4_heavy", "atk5_fin", "air_atk", "ult_cast", "hit"];
    const OWN = C.kind === "ssang" ? GUN18.concat(["slide", "crossfire"]) : [];
    const GUNSET = GUN18.concat(OWN.filter((k) => !GUN18.includes(k)));
    const stray = Object.keys(W.poses).filter((k) => !GUNSET.includes(k));
    const own = OWN.reduce((n, k) => n + (W.poses[k] || 0), 0);
    chk(tag + ": only gun-set poses are drawn (atk1 = aimed shot with the gun rig; no sword frame)", rig ? stray.length === 0 && P5.gun.n > 0 && P5.gun.hidden <= own + P5.gun.n * 0.2 : W.atk1Frames === 0, { rig, stray, own, gun: P5 && P5.gun && { n: P5.gun.n, hidden: P5.gun.hidden }, poses: W.poses }); }
  chk(tag + ": gun FX drawn", D.r41gun().drawn > 0, D.r41gun().drawn);
}
// sword heroes are untouched: melee still works on a sword stage
{
  await Q.stage(3);
  T.safe(true, true);
  const g = G();
  await T.engage(0); await T.ticks(40);
  const k = D.r41gun().kind;
  const ink0 = D.r41().inkCount;
  T.tap("j"); await T.ticks(20);
  chk("sword stage: no gun archetype, ink ribbon slashes still fire", k === null && D.r41().inkCount > ink0, { kind: k, ink: D.r41().inkCount - ink0 });
}
out.pass = checks.every((c) => c.ok);
out.failed = checks.filter((c) => !c.ok).map((c) => c.name);
return out;
