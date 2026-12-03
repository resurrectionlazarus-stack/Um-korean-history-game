// PHASE 5-G visual check — Kim Won-bong movement afterimages / casings, final ending + tribute re-staging.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5g.js --dir <OUT> --fx hd
X.auto = true; await X.Q.stage(10); X.Q.deployHero(1); T.safe(true, true); await T.ticks(10);
T.clearEnemies(); G().waves = []; await T.ticks(10);
window.__PERF_OFF && (window.__PERF_OFF.popups = true);
T.down("d"); await T.ticks(30);
X.v.ret = D.r41p5g().kw; X.auto = false;
//# SHOT g01_kwb_run
X.auto = true; T.tap("c"); await T.ticks(9);
X.v.ret = D.r41p5g().kw; X.auto = false;
//# SHOT g02_kwb_jump
X.auto = true; await T.ticks(30); T.up("d"); await T.ticks(10);
for (let i = 0; i < 30; i++) { if (i % 8 === 0) T.tap("j"); await T.ticks(1); }
X.v.ret = D.r41p5g().kw; X.auto = false;
//# SHOT g03_kwb_crossfire
X.auto = true; await T.ticks(40); T.tap("k"); await T.ticks(5);
X.v.ret = D.r41p5g().kw; X.auto = false;
//# SHOT g04_kwb_dash
X.auto = true;
D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
D.r40cine("liberation1945"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.waitFor(() => (D.r41cine().seen["liberation1945:0"] || 0) > 3, 6000);
D.r41gCineAt(0, 3.2); await T.frames(4);
X.auto = false;
//# SHOT g05_lib01_kenburns
X.auto = true; D.r41gCineAt(2, 0.45); await T.frames(2); X.auto = false;
//# SHOT g06_crossfade_to_montage
X.auto = true; D.r41gCineAt(4, 3.4); await T.frames(3); X.auto = false;
//# SHOT g07_montage_eojaeyeon
X.auto = true; D.r41gCineAt(5, 3.4); await T.frames(3); X.auto = false;
//# SHOT g08_montage_last
X.auto = true; D.r41gCineAt(6, 3.4); await T.frames(3); X.auto = false;
//# SHOT g09_film_strip
X.auto = true; D.r40cine("tribute"); await T.waitFor(() => D.r41cine().key === "tribute", 6000); D.r41gCineAt(0, 3.4); await T.frames(3); X.auto = false;
//# SHOT g10_tribute_dedication
X.auto = true; D.r41gCineAt(1, 6); await T.frames(3); X.auto = false;
//# SHOT g11_tribute_scroll
X.auto = true; D.r41gCineAt(2, 1.8); await T.frames(3); X.auto = false;
//# SHOT g12_taeguk_emerging
X.auto = true; D.r41gCineAt(2, 6.2); await T.frames(3); X.auto = false;
//# SHOT g13_taeguk_thanks
