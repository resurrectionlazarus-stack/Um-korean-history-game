// R41 P5-F — Dongnae siege calibration: first 30 s (1800 ticks) of the 60 s siege, the hero cannot die (HP is restored every
// sample and the damage taken is summed). Runs: P5-F siege OFF (= P5-E behaviour) vs ON, with the fighting bot and standing idle.
//   python -I -X utf8 tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p5f_siege.js --out tools/r41/evidence/qa_p5f_siege.json
// ARG.runs = [{ off, dmgK, bot, gate }] (default below) · gate (default on) = the P5-F combo gate as in real play: kills reset per stage, so the siege opens at 3-hit combo
const Q = X.Q;
const RUNS = ARG && ARG.runs || [{ off: true, bot: true }, { off: false, bot: true }, { off: true, bot: false }, { off: false, bot: false }];
const out = [];
for (const r of RUNS) {
  D.r41fSiegeCfg(Object.assign({ off: !!r.off }, r.dmgK ? { dmgK: r.dmgK } : {}));
  X.gate41 = r.gate !== false; await Q.stage(7); D.r41fGateOn(X.gate41); Q.deployHero(1); await T.ticks(6);
  const g = G();
  T.safe(true, false, false);
  await T.engage(0); await T.ticks(10);
  const maxHp = g.stats.maxHp, h0 = T.hits.dmg, n0 = T.hits.n, ko0 = g.stats.ko || 0;
  const f0 = JSON.parse(JSON.stringify(D.r41p5f().stat.siege));
  if (r.bot) Q.botOn();
  const per5 = [];
  let att = 0, n = 0, maxAtt = 0, alive = 0;
  for (let t = 0; t < 1800; t += 30) {
    await T.ticks(30);
    const L = g.enemies.filter((e) => e.state !== "DYING");
    const a = L.filter((e) => e.state === "ATTACK" || e.windupTimer > 0 || e.uBusy > 0).length;
    att += a; n++; maxAtt = Math.max(maxAtt, a); alive = Math.max(alive, L.length);
    if ((t + 30) % 300 === 0) per5.push(+((T.hits.dmg - h0) / maxHp).toFixed(2));
  }
  Q.botOff();
  const f1 = D.r41p5f().stat.siege, cfg = D.r41p5f().siege;
  out.push({ run: r, combo: D.r41p5f().combo, maxHp, dmg30: T.hits.dmg - h0, x30: +((T.hits.dmg - h0) / maxHp).toFixed(2), hpPer5s: per5, hitSamples: T.hits.n - n0, ko: (g.stats.ko || 0) - ko0, avgAttacking: +(att / n).toFixed(2), maxAttacking: maxAtt, maxAlive: alive, maxAtk: cfg.maxAtk, press: cfg.press, volley: f1.volley - f0.volley, shots: (f1.shots || 0) - (f0.shots || 0), shotHit: (f1.shotHit || 0) - (f0.shotHit || 0), rush: f1.rush - f0.rush, siegeT: g.r41x && g.r41x.siege ? g.r41x.siege.t : null });
  T.safe(true, true);
}
D.r41fSiegeCfg({ off: false }); X.gate41 = false;
return { pass: out.length, total: RUNS.length, fails: [], runs: out };
