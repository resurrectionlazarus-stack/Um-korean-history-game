// PHASE 5-O gold-master hero art smoke (iPhone landscape 844×390, touch): run + attack for
// ST.11 Kim Won-bong (internal 10) · ST.4 Dae Jo-yeong · ST.5 Wang Geon · ST.3 Three Kingdoms · ST.8-2 Yang Heon-su (internal 12) · ST.9 (internal 8).
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5o.js --dir <OUT> --size 844x390 --query "&touch=1"
X.v.go = async (st, tier) => {
  X.auto = true; await X.Q.stage(st); X.Q.deployHero(tier || 1); T.safe(true, true); T.clearEnemies(); G().waves = []; G().zoneState = "GO"; G().zoneIdx = 1; G().bossActive = false;
  G().player.x = 1500; G().player.z = 420; G().player.facing = 1; await T.frames(10);
};
X.v.info = () => { const s = D.r41syncOut(), o = D.r41p5o(); return { stage: D.r39stage().stage, actor: s.actor, pose: s.pose, x: Math.round(s.x), pdx: s.poseDX && s.pose ? s.poseDX[s.pose] : null, gun: o.gunDraw.last ? { actor: o.gunDraw.last.actor, pose: o.gunDraw.last.pose, hidden: o.gunDraw.last.hidden } : null, shifted: o.stat.shifted }; };
X.v.run = async () => { T.down("d"); await T.ticks(40); X.v.ret = X.v.info(); X.auto = false; };
X.v.run2 = async () => { X.auto = true; await T.ticks(5); X.v.ret = X.v.info(); X.auto = false; };
X.v.atk = async (n) => { X.auto = true; T.up("d"); await T.ticks(12); for (let i = 0; i < n; i++) { T.tap("j"); await T.ticks(i < n - 1 ? 7 : 3); } X.v.ret = X.v.info(); X.auto = false; };
X.v.err = () => (window.__xr && window.__xr.err ? window.__xr.err.length : -1);
// ── ST.11 김원봉(내부 10)
await X.v.go(10, 3); await X.v.run();
//# SHOT o01_st11_kwb_run
await X.v.run2();
//# SHOT o02_st11_kwb_run_b
await X.v.atk(2);
//# SHOT o03_st11_kwb_atk
// ── ST.4 대조영
await X.v.go(4, 1); await X.v.run();
//# SHOT o04_st04_dae_run
await X.v.run2();
//# SHOT o05_st04_dae_run_b
await X.v.atk(2);
//# SHOT o06_st04_dae_atk
// ── ST.5 왕건
await X.v.go(5, 1); await X.v.run();
//# SHOT o07_st05_wang_run
await X.v.run2();
//# SHOT o08_st05_wang_run_b
await X.v.atk(2);
//# SHOT o09_st05_wang_atk
// ── ST.3 삼국
await X.v.go(3, 1); await X.v.run();
//# SHOT o10_st03_run
await X.v.run2();
//# SHOT o11_st03_run_b
await X.v.atk(2);
//# SHOT o12_st03_atk
// ── ST.8 2부 양헌수(내부 12)
await X.v.go(12, 1); await X.v.run();
//# SHOT o13_st08_yang_run
await X.v.run2();
//# SHOT o14_st08_yang_run_b
await X.v.atk(1);
//# SHOT o15_st08_yang_atk
// ── 8번 2부 3 · 4구역 어재연(내부 12 · hero2)
await X.v.go(12, 1); await T.engage(2); T.clearEnemies(); G().waves = []; G().zoneState = "GO"; G().bossActive = false; G().player.z = 420; G().player.facing = 1; await T.frames(10); await X.v.run();
//# SHOT o16a_st08_eo_run
await X.v.run2();
//# SHOT o16b_st08_eo_run_b
await X.v.atk(1);
//# SHOT o16c_st08_eo_atk
// ── ST.9(내부 8)
await X.v.go(8, 1); await X.v.run();
//# SHOT o16_st09_run
await X.v.run2();
//# SHOT o17_st09_run_b
await X.v.atk(1);
X.v.ret = Object.assign(X.v.info(), { err: X.v.err() });
//# SHOT o18_st09_atk
