// PHASE 5-K art check (HD 1280x720): Ugeumchi gatling gunner (idle · fire · hit), Dongnae Song Sang-hyeon (idle / defend · rally + line),
// Cheok Jun-gyeong ult_cast, Kim Won-bong pistol icon, sujagi → cheokhwabi → Gobu shots, ending 2026 vow / taegeuk, Danbi heroes x1.2.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5k_art.js --dir <OUT> --fx hd
X.v.K = () => D.r41p5k();
// ── 1. 우금치 개틀링 사수(고정 진지)
X.auto = true; await X.Q.stage(8); X.Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(40);
for (const e of G().enemies) if (e.unit === "GATLING") e.attackCooldown = 0;
await T.ticks(80, () => X.v.K().stat.gat.u_fire > 0); await T.ticks(4);
X.v.ret = { gat: X.v.K().stat.gat, frames: X.v.K().gatFrames, n: G().enemies.filter((e) => e.unit === "GATLING").length }; X.auto = false;
//# SHOT a01_gatling_fire
X.auto = true; for (const e of G().enemies) if (e.unit === "GATLING" && !e.r41mv) { e.hitStun = 14; } await T.ticks(2);
X.v.ret = X.v.K().stat.gat; X.auto = false;
//# SHOT a02_gatling_hit
// ── 2. 동래성 송상현(줄 뒤 · 방어 · 독려 + 대사)
X.auto = true; await X.Q.stage(7); X.Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(40);
X.v.ret = X.v.K().song; X.auto = false;
//# SHOT a03_song_idle
X.auto = true; D.r41kSong(240 + 270 * 2 + 59); await T.ticks(3); await T.ticks(20);
X.v.ret = { song: X.v.K().song, stat: X.v.K().stat.song }; X.auto = false;
//# SHOT a04_song_rally_line
// ── 3. 척준경(ST.6) 필살 ult_cast
X.auto = true; await X.Q.stage(6); X.Q.deployHero(1); T.safe(true, true); G().stats.level = 12; await T.ticks(20);
T.clearEnemies(); G().waves = []; await T.ticks(10);
G().stats.ult = 100; D.r41ult(); await T.ticks(60, () => G().player._assetFrame === "ult_cast"); await T.frames(2);
X.v.ret = { frame: G().player._assetFrame, hero: X.v.K().heroUlt }; X.auto = false;
//# SHOT a05_cheok_ult_cast
// ── 4. 김원봉(내부 10) 컷인 · 권총 아이콘
X.auto = true; await X.Q.stage(10); X.Q.deployHero(3); T.safe(true, true); G().stats.level = 21; await T.ticks(20);
T.clearEnemies(); G().waves = []; await T.ticks(10); G().stats.ult = 100; D.r41ult(); await T.ticks(5); await T.frames(2);
X.v.ret = { ico: [...document.querySelectorAll("[data-r41k-ico]")].length, stat: X.v.K().stat.ico }; X.auto = false;
//# SHOT a06_kwb_cutin_pistol
// ── 5. 수자기 → 척화비 → 고부(1894 동학)
X.auto = true; D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
D.r40cine("sujagi"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.frames(10);
D.r41gCineAt(2, 4.5); await T.frames(6); X.v.ret = X.v.K().sujagi; X.auto = false;
//# SHOT a07_sujagi_ship
X.auto = true; D.r41gCineAt(3, 3.4); await T.frames(6); X.auto = false;
//# SHOT a08_cheokhwabi
X.auto = true; D.r41gCineAt(4, 4.0); await T.frames(6); X.auto = false;
//# SHOT a09_gobu_donghak
X.auto = true; D.r40cineSkip(); await T.frames(10); await T.sleep(300);
// ── 6. 엔딩 2026 다짐 · 태극기
X.auto = true; await X.Q.stage(10); await T.ticks(6);
await T.waitFor(() => D.r41p5h().img.every((s) => /:ready$/.test(s)), 20000);
D.r40noCine(false); D.r31autoQuiz(false); await T.sleep(150);
D.r40cine("tribute"); await T.waitFor(() => T.state() === "CINEMA", 6000); await T.waitFor(() => (D.r41cine().seen["tribute:0"] || 0) > 3, 6000);
D.r41gCineAt(3, 4.2); await T.frames(4); X.v.ret = X.v.K().end; X.auto = false;
//# SHOT a10_end_vow_guardians
X.auto = true; D.r41gCineAt(4, 4.5); await T.frames(4); X.v.ret = { mark: D.r41p5h().stat.mark, end: X.v.K().stat.end }; X.auto = false;
//# SHOT a11_end_taegeuk_2026
