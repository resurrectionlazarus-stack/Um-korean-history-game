// PHASE 5-E visual check — Wang Geon unify ultimate · Kim Won-bong slide / crossfire · mobile gatling · new battle backgrounds · final ending shots.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5e.js --dir <OUT> --fx hd
window.__PERF_OFF.popups = true;
X.v.hold = () => { const g = G(); T.clearEnemies(); g.waves = []; g.spawnQ = []; g.waveSpawnCd = 0; };
X.v.reset = () => { const g = G(), p = g.player; p.attackTimer = 0; p.comboStep = 0; p.comboResetTimer = 0; p.rush = null; p.pendingHit = null; p.cdDash = 0; p._finRot = -1; p.vx = 0; g.special = null; g.stats.combo = 0; };
X.v.scene = async (st, lv, tier) => { X.auto = true; await X.Q.stage(st); T.safe(true, true); X.Q.deployHero(tier || 1); if (lv) G().stats.level = lv; await T.ticks(20); X.v.hold(); await T.sleep(2100); const g = G(), p = g.player; p.x = Math.max(360, T.meta().zoneTrig[0] - 420); p.z = 440; p.facing = 1; X.v.reset(); await T.ticks(6); };
X.v.out = (o) => { const p = G().player; X.v.ret = Object.assign({ frame: p._assetFrame, e: D.r41p5e().kwb }, o || {}); X.auto = false; };

// ── 1. 왕건 필살 = 천명(unify)
await X.v.scene(5, 12, 3);
X.auto = true; G().stats.ult = 100; D.r41ult(); await T.ticks(60, () => G().player._assetFrame === "ult_cast"); await T.ticks(26); await T.frames(2); X.v.out({ wg: D.r41p5e().wg.ultName });
//# SHOT e01_st5_ult_unify
// ── 2. 김원봉 slide(K) · crossfire(4타)
await X.v.scene(10, 12, 3);
X.auto = true; T.tap("k"); await T.ticks(6, () => G().player._assetFrame === "slide"); await T.ticks(3); await T.frames(2); X.v.out();
//# SHOT e02_kwb_slide
X.auto = true; await T.ticks(40); X.v.reset(); const p = G().player; p.comboStep = 3; p.comboResetTimer = 30; T.tap("j"); await T.ticks(20, () => G().player._assetFrame === "crossfire"); await T.ticks(5); await T.frames(2); X.v.out();
//# SHOT e03_kwb_crossfire
// ── 3. 우금치 이동식 개틀링
X.auto = true; await X.Q.stage(8); X.Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(20); D.r41gatTime(2000); await T.ticks(60); { const g = G(); g.cameraX = Math.min(g.cameraX + 260, 99999); } await T.frames(3); X.v.out({ gat: D.r41p5e().gat });
//# SHOT e04_st8_gatling_move
// ── 4. 새 배경: ST.12 병인 · 신미 / ST.9 간도
X.auto = true; await X.Q.stage(12); X.Q.deployHero(2); await T.engage(0); X.v.hold(); await T.ticks(120); await T.frames(3); X.v.out({ bg: D.r41p5e().bg });
//# SHOT e05_st12_byeongin
X.auto = true; await T.engage(2); X.v.hold(); await T.ticks(140); await T.frames(3); X.v.out({ bg: D.r41p5e().bg });
//# SHOT e06_st12_shinmi
X.auto = true; await X.Q.stage(9); X.Q.deployHero(2); await T.engage(1); X.v.hold(); await T.ticks(120); await T.frames(3); X.v.out({ bg: D.r41p5e().bg });
//# SHOT e07_st9_gando
// ── 5. 감사 컷씬 호명 · 광복 초상 교차
X.auto = true; D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150); D.r40cine("liberation1945"); await T.waitFor(() => D.r41cine().key === "liberation1945", 5000); D.r40cineNext(); await T.frames(4); D.r40cineNext(); await T.sleep(1800); X.v.out({ c: D.r41cine().key + ":" + D.r41cine().i });
//# SHOT e08_fin_faces
X.auto = true; D.r40cine("tribute"); await T.waitFor(() => D.r41cine().key === "tribute", 5000); await T.sleep(4400); await T.waitFor(() => D.r41cine().i === 1, 3000); await T.sleep(2200); X.v.out({ c: D.r41cine().key + ":" + D.r41cine().i });
//# SHOT e09_tribute_names
