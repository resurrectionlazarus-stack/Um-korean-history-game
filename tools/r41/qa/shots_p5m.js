// PHASE 5-M visual check - Wang Geon run (ST.5) · Yi Seong-gye aim / draw1-3 / release + arrow sprite & trail · Song Sang-hyeon 3 poses (228) ·
// Ugeumchi 1894 gatling nest · ink UI (印 seal · enemy-general brush band · ruby hearts · [史] badge) · ending 2026 semicon / kpop + caption + ✦ corner.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5m.js --dir <OUT> --fx hd --size 1280x720
X.v.M = () => D.r41p5m();
// 1. Wang Geon running (ST.5)
X.auto = true; await X.Q.stage(5); X.Q.deployHero(1); T.safe(true, true); T.clearEnemies(); G().waves = []; G().zoneState = "GO"; G().zoneIdx = 1; G().bossActive = false;
G().player.x = 1500; G().player.z = 420; G().player.facing = 1; await T.frames(10);
T.down("d"); await T.ticks(40, () => D.r41syncOut().name === "run"); await T.ticks(1);
X.v.ret = D.r41syncOut(); X.auto = false;
//# SHOT m01_wang_run_contact
X.auto = true; await T.ticks(14, () => D.r41syncOut().name === "run5"); await T.ticks(1); X.v.ret = D.r41syncOut(); X.auto = false;
//# SHOT m01b_wang_run5_contact
X.auto = true; T.up("d"); await T.ticks(4);
// 2. Yi Seong-gye snipe: aim -> draw1 -> draw2 -> draw3 -> release (arrow sprite + trail)
await X.Q.stage(6); X.Q.deployHero(2); T.safe(true, true); await T.ticks(10);
D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(200); await T.frames(4); X.auto = true;
D.r40cine("ending");
await T.waitFor(() => D.r40cineState() && D.r40cineState().key === "ajibaldo", 6000);
for (let i = 0; i < 40 && !(D.r40cineState() && D.r40cineState().snipe); i++) { D.r40cineNext(); await T.sleep(100); await T.frames(2); }
await T.waitFor(() => D.r40cineState().snipe && D.r40cineState().snipe.phase === "ready" && X.v.M().snipe === "aim", 8000); await T.frames(2);
X.v.ret = X.v.M().snipe; X.auto = false;
//# SHOT m02a_snipe_aim
X.auto = true; await T.waitFor(() => X.v.M().snipe === "draw1", 8000); await T.frames(1); X.v.ret = X.v.M().snipe; X.auto = false;
//# SHOT m02b_snipe_draw1
X.auto = true; await T.waitFor(() => X.v.M().snipe === "draw2", 4000); await T.frames(1); X.v.ret = X.v.M().snipe; X.auto = false;
//# SHOT m02c_snipe_draw2
X.auto = true; await T.waitFor(() => X.v.M().snipe === "draw3", 4000); await T.sleep(300); await T.frames(1); X.v.ret = X.v.M().snipe; X.auto = false;
//# SHOT m02d_snipe_draw3
X.auto = true; D.r40snipePress(10.02); await T.frames(2); await T.sleep(260); await T.frames(1); X.v.ret = { fg: X.v.M().snipe, arrow: X.v.M().stat.arrow }; X.auto = false;
//# SHOT m02e_snipe_release_arrow
X.auto = true; for (let i = 0; i < 60 && T.state() !== "PLAYING"; i++) { if (T.state() === "CINEMA" || T.state() === "SNIPE") D.r41finSkip(); await T.sleep(60); await T.frames(3); }
D.r40noCine(true); D.r31autoQuiz(true);
// 3. Song Sang-hyeon at Dongnae (idle / rally / defend all centred on 228)
await X.Q.stage(7); X.Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(240); await T.frames(4);
X.v.ret = { song: X.v.M().song, fc: X.v.M().songFc }; X.auto = false;
//# SHOT m03_song_dongnae
// 4. Ugeumchi (internal 8 · zone 4) 1894 gatling nests
X.auto = true; await X.Q.stage(8); X.Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(30);
await T.ticks(900, () => D.r41p5l().stat.mg.spawn >= 2 && X.v.M().stat.mg.burst >= 2); await T.ticks(40);
{ const g = G(), m = g.enemies.find((e) => e.unit === "MG_NEST" && e.state !== "DYING"); if (m) { g.player.x = m.x - 260; g.player.z = m.z; } }
await T.ticks(8); await T.frames(3);
X.v.ret = { mg: X.v.M().stat.mg, res: X.v.M().mgRes }; X.auto = false;
//# SHOT m04_ugeumchi_gatling_nest
// 5. ink UI: relic manifestation 印 seal · ruby hearts (touch capsule) · enemy-general brush band
X.auto = true; await X.Q.stage(3); X.Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(20); T.clearEnemies(); G().waves = [];
if (D.r41jTouch) D.r41jTouch(true);
await T.sleep(2400); await T.ticks(30); D.r41lAwaken("era3_golden_dagger"); await T.ticks(3); await T.sleep(520); await T.frames(2);
X.v.ret = X.v.M().stat.ui; X.auto = false;
//# SHOT m05a_ui_seal_hearts
X.auto = true; D.r41lKill(); await T.ticks(3);
G().stats.hp = Math.round(G().stats.maxHp * 0.5); await T.ticks(8);
await X.Q.stage(3); X.Q.deployHero(1); T.safe(true, true); await T.engage(3); await T.ticks(400, () => X.v.M().stat.ui.band > 0); await T.ticks(14); await T.frames(2);
X.v.ret = X.v.M().stat.ui; X.auto = false;
//# SHOT m05b_ui_band_brush
X.auto = true; T.tap("p"); await T.ticks(2); await T.frames(3); X.v.ret = !!document.querySelector(".r41l-box-h .r41l-shi"); X.auto = false;
//# SHOT m05c_ui_pause_box
X.auto = true; T.tap("p"); await T.ticks(2);
{ const d = document.createElement("div"); d.id = "r41m-ui-probe"; d.style.cssText = "position:fixed;left:24px;top:120px;z-index:99999;padding:14px 18px;background:rgba(8,6,4,.92);color:#f3ead7;font:700 22px 'Nanum Myeongjo',serif;border:1px solid #c9a24a;border-radius:8px;line-height:1.7";
  d.innerHTML = '<div><span class="r41l-shi">史</span>역사 해설 낙관(史)</div><div>체력 <span class="r41l-ht"></span><span class="r41l-ht"></span><i><span class="r41l-ht"></span></i> (빈 하트 = 회색)</div>'; document.body.appendChild(d); }
await T.frames(3); X.auto = false;
//# SHOT m05d_ui_badge_hearts_probe
X.auto = true; { const d = document.getElementById("r41m-ui-probe"); if (d) d.remove(); } if (D.r41jTouch) D.r41jTouch(false);
// 6. ending 2026 cuts (last: after the ending the stage loop stops)
await X.Q.stage(10); await T.ticks(6);
await T.waitFor(() => D.r41p5h().img.every((s) => /:ready$/.test(s)), 15000);
D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
D.r40cine("liberation1945"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.waitFor(() => (D.r41cine().seen["liberation1945:0"] || 0) > 3, 6000);
D.r41gCineAt(3, 6.2); await T.frames(3); X.auto = false;
//# SHOT m06a_wipe_2026_han
X.auto = true; D.r41gCineAt(4, 1.6); await T.frames(3); X.v.ret = X.v.M().stat.end; X.auto = false;
//# SHOT m06b_end_semicon_2026
X.auto = true; D.r41gCineAt(5, 1.6); await T.frames(3); X.v.ret = X.v.M().stat.end; X.auto = false;
//# SHOT m06c_end_kpop_2026
