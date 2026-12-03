// PHASE 5-I visual check — Kim Won-bong casings (x1.8 · ink outline · glint) / afterimages (alpha 0.70), final commander barrier,
// Danbi time portal + 10-hero relay summon (6 armed heroes hold their T3 weapons), barrier shatter + last-hit popup, groggy.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5i.js --dir <OUT> --fx hd
X.auto = true; await X.Q.stage(10); X.Q.deployHero(3); T.safe(true, true); G().stats.level = 21; await T.ticks(10);
T.clearEnemies(); G().waves = []; await T.ticks(10);
window.__PERF_OFF && (window.__PERF_OFF.popups = true);
T.down("d"); await T.ticks(26);
X.v.ret = D.r41p5i().kw; X.auto = false;
//# SHOT i01_kwb_run_ghosts
X.auto = true; T.up("d"); await T.ticks(6);
X.v.gl0 = D.r41p5i().stat.glint;
for (let i = 0; i < 140; i++) { if (i % 6 === 0) T.tap("j"); await T.ticks(1); const s = D.r41p5i().stat; if (s.glint > X.v.gl0 && i > 20) break; }
X.v.ret = { kw: D.r41p5i().kw, glint: D.r41p5i().stat.glint }; X.auto = false;
//# SHOT i02_kwb_casings_glint
X.auto = true; await X.Q.toBoss(); await T.ticks(200);
{ const b = G().boss; b.hp = Math.round(b.maxHp * 0.32); }
await T.ticks(90); X.v.ret = D.r41p5i().I; X.auto = false;
//# SHOT i03_barrier_dome
X.auto = true; { const b = G().boss; b.hp = Math.round(b.maxHp * 0.05); }
await T.ticks(400, () => D.r41p5i().I.st === "summon");
await T.ticks(44); X.v.ret = { vt: D.r41p5i().I.vt, stat: D.r41p5i().stat.danbi }; X.auto = false;
//# SHOT i04_danbi_portal_cast
X.auto = true; X.v.at = async (i) => { const P = D.r41p5i(); const want = P.em[i] + 24; await T.ticks(Math.max(0, want - P.I.vt)); X.v.ret = { vt: D.r41p5i().I.vt, k: D.r41p5i().I.k, pct: D.r41p5i().boss.pct, hero: D.r41p5i().stat.hero, wpn: D.r41p5i().stat.wpn }; X.auto = false; };
await X.v.at(0);
//# SHOT i05_hero01_hunter
X.auto = true; await X.v.at(1);
//# SHOT i06_hero02_haemosu
X.auto = true; await X.v.at(2);
//# SHOT i07_hero03_kimyusin
X.auto = true; await X.v.at(3);
//# SHOT i08_hero04_daejoyeong
X.auto = true; await X.v.at(4);
//# SHOT i09_hero05_wanggeon
X.auto = true; await X.v.at(5);
//# SHOT i10_hero06_cheok
X.auto = true; await X.v.at(6);
//# SHOT i11_hero07_gwonyul
X.auto = true; await X.v.at(7);
//# SHOT i12_hero08_yang_eo
X.auto = true; await X.v.at(8);
//# SHOT i13_hero09_jeonbongjun
X.auto = true; await X.v.at(9);
//# SHOT i14_hero10_hongbeomdo_shatter
X.auto = true; await T.ticks(24); X.v.ret = { I: D.r41p5i().I.st, shatter: D.r41p5i().stat.shatter }; X.auto = false;
//# SHOT i15_last_hit_popup
X.auto = true; await T.ticks(90); X.v.ret = D.r41p5i().boss; X.auto = false;
//# SHOT i16_groggy
