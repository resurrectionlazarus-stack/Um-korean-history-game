// Run sync (Dae Jo-yeong ST.4 by default · Wang Geon with ARG.stage = 5): planted-foot slip per stance transition, measured tick by tick in the engine.
// ARG.feet = { frame: planted-foot centre x in the 512px source } (from tools/r41/run_sync.py). Run once normally and once with --query "&r41sync=0".
const Q = X.Q;
await Q.stage(ARG.stage || 4); // [P5-M] ARG.stage 5 = 왕건 새 달리기 8장
T.safe(true, true);
const g = G();
T.clearEnemies(); g.waves = []; g.zoneState = "GO"; g.zoneIdx = ARG.zone == null ? 1 : ARG.zone; g.bossActive = false;
g.player.x = 1500; g.player.z = 420; g.player.facing = 1;
await T.frames(10);
const feet = ARG.feet;
T.down("d");
await T.ticks(40);
const rows = [];
let lastTick = g.tick;
for (let i = 0; i < 400 && rows.length < 200; i++) {
  await X.pump(1);
  if (g.tick === lastTick) continue;
  lastTick = g.tick;
  const s = D.r41syncOut();
  const name = s.on && s.state === "RUN" ? s.name : s.pose;
  const dx = s.on && s.state === "RUN" ? s.dx : 0;
  const f = feet[name];
  const pdx = s.poseDX && s.poseDX[name] || 0;
  rows.push({ tick: g.tick, x: s.x, stepT: +s.stepT.toFixed(2), name, dx, foot: f == null ? null : +(s.x + dx + (f - s.anchorX + pdx) * s.k).toFixed(2), state: s.state });
}
T.up("d");
// stance transitions: consecutive ticks where the frame changes and both frames have a planted foot
const trans = []; let hold = 0, holdN = 0, start = null;
for (let i = 1; i < rows.length; i++) {
  const a = rows[i - 1], b = rows[i];
  if (a.foot != null && b.foot != null && a.name !== b.name) {
    // slip measured the X-ray way: foot position at the first tick of the new frame vs the first tick of the previous frame
    let j = i - 1; while (j > 0 && rows[j - 1].name === a.name) j--;
    trans.push({ from: a.name, to: b.name, slip: +(b.foot - rows[j].foot).toFixed(2) });
  }
}
// worst drift of the planted foot over a whole stance (contact -> last stance tick)
const stance = []; let s0 = null;
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  if (r.foot == null) { s0 = null; continue; }
  const first = i === 0 || rows[i - 1].foot == null;
  if (first) s0 = r.foot;
  if (s0 != null) stance.push(Math.abs(r.foot - s0));
}
// [P5-N] frame hold lengths (ticks per frame, inner runs only) + body offset - the Kwon Yul (ST.7) baseline has no body surge and holds each frame ~4 ticks
const holds = []; { let n = 0; for (let i = 1; i < rows.length; i++) { if (rows[i].name === rows[i - 1].name) n++; else { holds.push(n + 1); n = 0; } } holds.shift(); }
const holdMed = holds.length ? holds.slice().sort((a, b) => a - b)[Math.floor(holds.length / 2)] : null;
const dxMax = Math.max(...rows.map((r) => Math.abs(r.dx)));
const runN = new Set(rows.filter((r) => r.state === "RUN").map((r) => r.name)).size;
const abs = trans.map((t) => Math.abs(t.slip));
const speed = (rows[rows.length - 1].x - rows[0].x) / (rows[rows.length - 1].tick - rows[0].tick);
const unitPerTick = (rows[rows.length - 1].stepT - rows[0].stepT) / (rows[rows.length - 1].tick - rows[0].tick);
return { syncOn: D.r41syncOut().on, actor: D.r41syncOut().actor, k: D.r41syncOut().k, ticks: rows.length, pxPerTick: +speed.toFixed(3), stepTPerTick: +unitPerTick.toFixed(3), frames: [...new Set(rows.map((r) => r.name))], transitions: trans.length, avgAbsSlipPx: abs.length ? +(abs.reduce((s, v) => s + v, 0) / abs.length).toFixed(2) : null, maxAbsSlipPx: abs.length ? Math.max(...abs) : null, sampleTransitions: trans.slice(0, 8), maxStanceDriftPx: stance.length ? +Math.max(...stance).toFixed(2) : null, bodyOffsetRange: [Math.min(...rows.map((r) => r.dx)), Math.max(...rows.map((r) => r.dx))], holds: holds.slice(0, 24), holdMed, checks: ARG.maxDx != null ? [{ name: "[P5-N] run = Kwon Yul baseline: body surge |dx| <= " + ARG.maxDx + " px · " + (ARG.frames || 8) + " frames · ~4 ticks per frame (" + D.r41syncOut().actor + ")", ok: dxMax <= ARG.maxDx && runN === (ARG.frames || 8) && holdMed >= 3 && holdMed <= 5 && (ARG.pxPerTick == null || Math.abs(speed - ARG.pxPerTick) <= 0.6), detail: { dxMax, runFrames: runN, holdMed, holds: holds.slice(0, 16), pxPerTick: +speed.toFixed(3), refPxPerTick: ARG.pxPerTick == null ? null : ARG.pxPerTick, maxStanceDriftPx: stance.length ? +Math.max(...stance).toFixed(2) : null } }] : ARG.maxDrift != null ? [{ name: "[P5-M] planted contact foot drift <= " + ARG.maxDrift + " px (" + D.r41syncOut().actor + ")", ok: stance.length > 0 && Math.max(...stance) <= ARG.maxDrift, detail: { maxStanceDriftPx: stance.length ? +Math.max(...stance).toFixed(2) : null, pxPerTick: +speed.toFixed(3) } }] : undefined, sample: rows.slice(0, 20), rows: ARG.rows ? rows.map((r) => [r.tick, r.x, r.stepT, r.name, r.dx]) : undefined };
