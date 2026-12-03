// PHASE 5-H visual check — Kim Jwa-jin navy coat in live play (atk1 / point = R41-Ending-8 retouch · idle / shoot reference), enemies cleared, banners gone.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5h_kjj.js --dir <OUT> --fx hd
X.auto = true; await X.Q.stage(9); X.Q.deployHero(2); T.safe(true, true);
await T.engage(2); await T.ticks(60);
window.__PERF_OFF && (window.__PERF_OFF.popups = true);
X.v.kj = () => (G().r40ents || []).find((q) => q.role === "kjj");
await T.ticks(400, () => !!X.v.kj());
T.clearEnemies(); G().waves = []; G().mission = null;
await T.ticks(420);
T.clearEnemies(); G().waves = [];
{ const e = X.v.kj(), p = G().player; if (e) { p.x = e.x + 260; p.z = e.z; p.facing = -1; } }
await T.ticks(30);
// AI sets e.pose every tick: pin it with a getter for the capture only
X.v.force = (pose) => { const e = X.v.kj(); if (!e) return null; Object.defineProperty(e, "pose", { configurable: true, enumerable: true, get: () => pose, set: () => {} }); return e.pose; };
X.v.ret = { kj: !!X.v.kj(), pose: X.v.force("point") }; await T.ticks(3);
X.auto = false;
//# SHOT k01_kimjwajin_point
X.auto = true; X.v.ret = { pose: X.v.force("atk1") }; await T.ticks(3); X.auto = false;
//# SHOT k02_kimjwajin_atk1
X.auto = true; X.v.ret = { pose: X.v.force("idle") }; await T.ticks(3); X.auto = false;
//# SHOT k03_kimjwajin_idle_ref
X.auto = true; X.v.ret = { pose: X.v.force("shoot") }; await T.ticks(3); X.auto = false;
//# SHOT k04_kimjwajin_shoot_ref
