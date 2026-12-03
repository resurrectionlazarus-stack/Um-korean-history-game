// R41 QA helpers on top of xray_lib.js (evaluated once after the page booted): X.Q
(() => {
  const X = window.__xr, T = X.T, G = T.G;
  const D = () => window.__RELIC_DEV;
  const Q = X.Q = {};
  // ── melee / gun bot: walks to the nearest enemy and mashes the attack key through the game's own input handlers
  const bot = Q.bot = { on: false, keys: { a: 0, d: 0, w: 0, s: 0 }, reach: 92, every: 4, taps: 0, key: "j" };
  const setKey = (k, on) => { if (!!bot.keys[k] === !!on) return; bot.keys[k] = on ? 1 : 0; if (on) T.down(k); else T.up(k); };
  Q.release = () => { for (const k of ["a", "d", "w", "s"]) setKey(k, 0); };
  X.samplers.push(() => {
    if (!bot.on) return;
    const g = G();
    if (T.state() !== "PLAYING") { Q.release(); return; }
    const p = g.player; let tgt = null, bd = 1e9;
    const list = g.bossActive && g.boss && !g.boss.dying ? g.enemies.concat([g.boss]) : g.enemies;
    for (const e of list) { if (e.state === "DYING" || e.state === "SPAWN") continue; const d = Math.abs(e.x - p.x) + Math.abs(e.z - p.z) * 2; if (d < bd) { bd = d; tgt = e; } }
    if (!tgt) { setKey("a", 0); setKey("w", 0); setKey("s", 0); setKey("d", g.zoneState !== "LOCKED"); return; }
    const dx = tgt.x - p.x, dz = tgt.z - p.z, reach = bot.reach;
    setKey("d", dx > reach); setKey("a", dx < -reach);
    setKey("s", dz > 12); setKey("w", dz < -12);
    if (Math.abs(dx) <= reach + 34 && Math.abs(dz) <= 28 || bot.always) {
      if (Math.abs(dx) > 8 && Math.sign(dx) !== p.facing) setKey(dx > 0 ? "d" : "a", 1);
      if (g.tick % bot.every === 0) { T.tap(bot.key); bot.taps++; }
    }
  });
  Q.botOn = (o) => { Object.assign(bot, { reach: 92, every: 4, always: false, key: "j" }, o || {}); bot.on = true; };
  Q.botOff = () => { bot.on = false; Q.release(); };
  // ── per-tick sampler of density numbers while `fn` runs for n ticks
  Q.sample = async (n, each) => {
    const g = G(); const t0 = g.tick; let maxAlive = 0, sumAlive = 0, sumAtk = 0, maxAtk = 0, k = 0, empty = 0, lk = 0, lSum = 0, lAtk = 0;
    let guard = 0, last = -1;
    while (g.tick - t0 < n && guard++ < n * 6 + 900) {
      await X.pump(1);
      if (T.state() !== "PLAYING" || g.tick === last) continue;
      last = g.tick;
      const a = T.alive(), at = T.attackers();
      if (a > maxAlive) maxAlive = a; if (at > maxAtk) maxAtk = at;
      sumAlive += a; sumAtk += at; k++; if (!a) empty++;
      if (g.zoneState === "LOCKED" && !g.bossActive) { lk++; lSum += a; lAtk += at; } // zone battles only (walking between zones excluded)
      if (each) each(g);
    }
    return { ticks: g.tick - t0, samples: k, maxAlive, avgAlive: k ? +(sumAlive / k).toFixed(2) : 0, maxAttackers: maxAtk, avgAttackers: k ? +(sumAtk / k).toFixed(2) : 0, emptyPct: k ? +(100 * empty / k).toFixed(1) : 0, battleTicks: lk, battleAvgAlive: lk ? +(lSum / lk).toFixed(2) : 0, battleAvgAttackers: lk ? +(lAtk / lk).toFixed(2) : 0 };
  };
  // stage jump that keeps frames flowing while art loads (the virtual clock must run for the loaders to be kicked)
  Q.stage = async (st) => {
    const was = X.auto; X.auto = true;
    D().r39stage(st);
    // [P5-F] combo kill gate (50% / 80% of the stage kill goal) is OFF in the harness unless a script sets X.gate41 = true
    // (older suites raise the level directly to test 4 / 5-hit features; qa_p5d_smoke and qa_p5f_smoke test the gate itself)
    if (D().r41fGateOn && !X.gate41) D().r41fGateOn(false);
    const g = G();
    g.mission = null; g.front4 = null;
    await T.waitFor(() => D().assets.status(g.era) === "ready", 90000);
    await T.waitFor(() => { const s = D().r40art().status; return s === "ready" || s === "idle" && !D().r40art().names; }, 20000);
    await T.waitFor(() => D().r40art().status !== "loading", 60000);
    X.auto = was;
    await T.frames(20);
    return { stage: D().r39stage().stage, era: g.era, art: D().r40art().status };
  };
  Q.hero = (lv, tier) => { const g = G(); if (lv) g.stats.level = lv; if (tier) g.stats.weaponTier = tier; };
  Q.bossHud = () => T.bossHud();
  // jump to the stage boss: engage the arena, drop the pre-boss waves (the engine then spawns the boss by its own rule)
  // a hero as the title-screen "deploy" makes it: stage baseline attack / level, and the stage-entry power the mobs are balanced against
  Q.deployHero = (tier) => { const g = G(), st = g.stats, S = D().r39stage(); st.atk = Math.max(st.atk, 210 + 110 * (g.era - 1)); st.level = Math.max(st.level, (S.stage - 1) * 2 + 1); st.weaponTier = 1; st.weaponAtkBonus = 0; st.powerAtEraStart = st.atk + st.level * 38; st.hp = st.maxHp; if (tier) st.weaponTier = tier; return { atk: st.atk, level: st.level, p0: st.powerAtEraStart }; };
  Q.toBoss = async () => { const g = G(); T.clearEnemies(); g.waves = []; g.r33final = false; g.r33midDone = {}; g.midSpawned = {}; g.zoneIdx = 3; g.zoneState = "ROAM"; g.bossActive = false; g.r39sealDone = true; g.player.x = T.meta().zoneTrig[3] + 40; g.player.z = 420; await T.ticks(4); for (let i = 0; i < 40 && !g.bossActive; i++) { g.waves = []; T.clearEnemies(); await T.ticks(5); } return !!g.bossActive; };
  "QA41 lib ready";
})();
