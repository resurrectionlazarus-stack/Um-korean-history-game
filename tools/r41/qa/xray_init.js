// X-ray harness, injected BEFORE the page's own scripts (CDP Page.addScriptToEvaluateOnNewDocument).
// The build is not modified: this only replaces the browser clock the page sees.
//  - requestAnimationFrame is queued and pumped by the harness with a virtual timestamp that advances 16.667 ms (a hair over 1000/60, see STEP below)
//    per frame, so the game's fixed-step loop runs exactly one simulation tick per pumped frame (deterministic sampling).
//  - performance.now() returns the same virtual clock (cutscene timers, FX timers and the loop agree with each other).
//  - while idle, a 16 ms interval pumps one frame (about real time); __xr.pump(n) runs n frames as fast as the CPU allows.
(() => {
  if (window.__xr) return;
  const realNow = performance.now.bind(performance);
  const X = window.__xr = { STEP: 16.667, frames: 0, auto: true, samplers: [], err: [], realNow, t0: Date.now() };
  let vnow = realNow();
  try { Object.defineProperty(performance, "now", { value: () => vnow, configurable: true, writable: true }); } catch (e) { performance.now = () => vnow; }
  const q = [];
  let id = 0;
  window.requestAnimationFrame = (cb) => { q.push([++id, cb]); return id; };
  window.cancelAnimationFrame = (i) => { const k = q.findIndex((e) => e[0] === i); if (k >= 0) q.splice(k, 1); };
  X.frame = () => {
    vnow += X.STEP;
    const L = q.splice(0, q.length);
    for (let i = 0; i < L.length; i++) { try { L[i][1](vnow); } catch (e) { X.err.push(String(e && e.stack || e).slice(0, 300)); } }
    X.frames++;
    for (let i = 0; i < X.samplers.length; i++) { try { X.samplers[i](); } catch (e) { X.err.push("sampler: " + String(e && e.stack || e).slice(0, 300)); } }
  };
  setInterval(() => { if (X.auto) X.frame(); }, 16);
  const ch = new MessageChannel();
  let res = null;
  ch.port1.onmessage = () => { const r = res; res = null; if (r) r(); };
  X.yield = () => new Promise((r) => { res = r; ch.port2.postMessage(0); });
  // pump n frames; yields to the event loop every 2 frames so React state, image decodes and timers keep flowing
  X.pump = async (n, until) => {
    const was = X.auto;
    X.auto = false;
    let i = 0;
    for (; i < n; i++) {
      X.frame();
      if ((i & 1) === 1) await X.yield();
      if (until && until()) { i++; break; }
    }
    if ((i & 1) === 1) await X.yield(); // always give the event loop (React, image decodes) a turn before returning
    X.auto = was;
    return i;
  };
  window.addEventListener("error", (e) => X.err.push("error: " + String(e.message).slice(0, 200)));
  window.addEventListener("unhandledrejection", (e) => X.err.push("rejection: " + String(e.reason && e.reason.message || e.reason).slice(0, 200)));
})();
