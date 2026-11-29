// real-clock frame stability with a full musou wave (run with --real; fx=lite or hd). ARG = { stage, zone, sec }
const Q = X.Q;
const st = ARG && ARG.stage || 7, zone = ARG && ARG.zone || 0, sec = ARG && ARG.sec || 12;
await Q.stage(st);
T.safe(true, false, true);
T.clearEnemies();
const hero = Q.deployHero(ARG && ARG.tier || 2);
await T.engage(zone);
const g = G();
Q.botOn();
// warm-up 2 s, then measure
await T.sleep(2000);
const dts = []; const renders = []; let alive = 0, n = 0, maxAlive = 0;
const secSum = []; let flushSum = 0, artSum = 0, pn = 0, stepSum = 0, stepsSum = 0;
let last = performance.now();
const t0 = last;
await new Promise((res) => {
  const f = (t) => {
    const now = performance.now();
    dts.push(now - last); last = now;
    if (g.perf) renders.push(g.perf.render || 0);
    if (g.perf && g.perf.sec) { const S = g.perf.sec; for (let i = 0; i < S.length; i++) secSum[i] = (secSum[i] || 0) + S[i]; flushSum += g.perf.flush || 0; artSum += g.perf.art || 0; stepSum += g.perf.step || 0; stepsSum += g.perf.steps || 0; pn++; }
    const a = T.alive(); alive += a; n++; if (a > maxAlive) maxAlive = a;
    // keep the wave supply up for the whole measurement
    if (g.zoneState === "LOCKED" && (g.waves || []).length < 2) g.waves.push(24);
    if (now - t0 < sec * 1000) requestAnimationFrame(f); else res();
  };
  requestAnimationFrame(f);
});
Q.botOff();
dts.shift();
const sorted = dts.slice().sort((a, b) => a - b);
const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
const avg = dts.reduce((s, v) => s + v, 0) / dts.length;
const rs = renders.slice().sort((a, b) => a - b);
return {
  stage: st, zone, hero, frames: dts.length, sec: +((performance.now() - t0) / 1000).toFixed(2),
  fpsAvg: +(1000 / avg).toFixed(1), frameMsAvg: +avg.toFixed(2), frameMsP50: +pct(0.5).toFixed(2), frameMsP95: +pct(0.95).toFixed(2), frameMsP99: +pct(0.99).toFixed(2), frameMsMax: +sorted[sorted.length - 1].toFixed(2),
  fpsLow1pct: +(1000 / pct(0.99)).toFixed(1), over20ms: dts.filter((d) => d > 20).length, over34ms: dts.filter((d) => d > 34).length,
  renderMsAvg: rs.length ? +(rs.reduce((s, v) => s + v, 0) / rs.length).toFixed(2) : null, renderMsP95: rs.length ? +rs[Math.floor(rs.length * 0.95)].toFixed(2) : null, renderMsMax: rs.length ? +rs[rs.length - 1].toFixed(2) : null,
  secAvg: secSum.map((v) => +(v / pn).toFixed(2)), flushAvg: pn ? +(flushSum / pn).toFixed(2) : null, artAvg: pn ? +(artSum / pn).toFixed(2) : null, stepMsAvg: pn ? +(stepSum / pn).toFixed(2) : null, stepsPerFrame: pn ? +(stepsSum / pn).toFixed(2) : null, preN: g.r41preN || 0, perfKeys: g.perf ? Object.keys(g.perf) : null,
  aliveAvg: +(alive / n).toFixed(1), maxAlive, quality: g.quality ? { tier: g.quality.tier, dpr: g.quality.dpr } : null, ko: D.r41 ? D.r41().ko : null, stat: D.r41 ? D.r41().stat : null,
  particles: g.particles.length, hfx: g.hfxLive || 0, popups: g.damagePopups.length, gpu: (() => { try { const c = document.createElement("canvas"); const gl = c.getContext("webgl"); const e = gl.getExtension("WEBGL_debug_renderer_info"); return gl.getParameter(e.UNMASKED_RENDERER_WEBGL); } catch (e) { return "n/a"; } })()
};
