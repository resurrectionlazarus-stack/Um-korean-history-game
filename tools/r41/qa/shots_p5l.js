// PHASE 5-L iPhone landscape check (844×390, touch): top bar pause / mute · relic slots · fixed guard · narrowed boss bar · relic manifestation ·
// 3× names + enemy-general band · Song Sang-hyeon grounded · tiger adds (beast art) · small casings · Ugeumchi MG wave · Danbi cut-in · pause relic box · liberation relic row.
//   python -I -X utf8 tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p5l.js --dir <OUT> --size 844x390 --query "&touch=1"
X.v.stop = () => { X.auto = false; };
X.v.box = (s) => { const el = typeof s === "string" ? document.querySelector(s) : s; if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
X.v.L = () => D.r41p5l();
// ── 1. ST.3 보스 등장: 적장 붓 띠 · 상단 바(일시정지 / 음소거) · 좁힌 보스 체력바 · 막기 고정
X.auto = true; await X.Q.stage(3); X.Q.deployHero(1); T.safe(true, true); await T.engage(3);
await T.ticks(400, () => !!D.r41p5l().band); await T.ticks(8);
X.v.ret = { band: X.v.L().band, ctl: [...document.querySelectorAll("[data-r41k-ctl] button")].map((b) => X.v.box(b)), cap: X.v.box("[data-r41k-cap]"), boss: X.v.box("[data-r41l-boss]"), pad: X.v.box('[data-testid="pad-action"]'), guard: X.v.box("[data-r41l-guard]") };
X.v.stop();
//# SHOT l01_boss_band_topbar
X.auto = true; await T.sleep(1900); await T.ticks(60);
X.v.ret = { tag: X.v.L().stat.tag, boss: X.v.box("[data-r41l-boss]"), dir: X.v.box('[data-testid="pad-dir"]'), pad: X.v.box('[data-testid="pad-action"]') };
X.v.stop();
//# SHOT l02_boss_name_bar
// ── 2. 성물 현현(획득 순간) → 슬롯 4칸 · 검기
X.auto = true; await X.Q.stage(3); X.Q.deployHero(1); T.safe(true, true); await T.engage(1); await T.ticks(20); T.clearEnemies(); G().waves = [];
await T.sleep(3200); await T.ticks(30); D.r41lAwaken("era3_golden_dagger"); await T.ticks(3); await T.sleep(420); await T.frames(2);
X.v.ret = { man: X.v.L().man, slow: X.v.L().slow };
X.v.stop();
//# SHOT l03_relic_manifest
X.auto = true; D.r41lKill(); await T.ticks(3);
for (const id of ["legend2_cheonbuin", "era4_hwatong_sword", "legend6_seal"]) { D.r41lAwaken(id); await T.ticks(2); D.r41lKill(); await T.ticks(2); }
D.r41lFam("se", 899); await T.ticks(4);
{ const g = G(), p = g.player; for (let i = 0; i < 3; i++) { D.r41spawn({ keepPos: true }, 150 + i * 40, (i - 1) * 30); const e = g.enemies[g.enemies.length - 1]; if (e) { e.hp = e.maxHp = 9e8; e.attackCooldown = 9999; e.speed = 0; } } }
for (let i = 0; i < 11; i++) { T.tap("j"); await T.ticks(5); }
await T.ticks(3);
X.v.ret = { slots: [...document.querySelectorAll('[data-testid="relic-slots"] .r41l-slot')].map((s) => X.v.box(s)), danbi: X.v.box('[data-testid="hud-danbi"]'), l: X.v.L().l, seal: X.v.L().sealOn };
X.v.stop();
//# SHOT l04_relic_slots_wave
// ── 3. 일시정지 성물함
X.auto = true; { const pb = document.querySelector('[data-r41k-ctl] button[aria-label="일시정지"]'); if (pb) pb.click(); } await T.sleep(300); await T.frames(4);
X.v.ret = { state: T.state(), box: X.v.box('[data-testid="relic-box"]'), rows: document.querySelectorAll('[data-testid="relic-box"] .r41l-row').length };
X.v.stop();
//# SHOT l05_pause_relic_box
X.auto = true; { const rb = document.querySelector('[data-r41k-ctl] button[aria-label="재개"]'); if (rb) rb.click(); } await T.sleep(200); await T.frames(2);
// ── 4. 이름 있는 장수 40px 붓글씨(중간 보스 이름표)
X.auto = true; await X.Q.stage(7); X.Q.deployHero(1); T.safe(true, true); await T.engage(2); await T.sleep(3200); await T.ticks(30); T.clearEnemies(); G().waves = [];
{ const g = G(); D.r41spawn({ unit: "JP_OFFICER", keepPos: true }, 220, 10); const e = g.enemies[g.enemies.length - 1]; if (e) { e.r41name = "왜장 고니시 유키나가"; e.hp = e.maxHp = 9e8; e.attackCooldown = 9999; e.speed = 0; } }
await T.ticks(20, () => !!D.r41p5l().band); await T.ticks(6);
X.v.ret = { tag: X.v.L().stat.tag, band: X.v.L().band };
X.v.stop();
//# SHOT l06_general_name
// ── 5. 동래성 송상현(접지 · 그림자 · 깊이)
X.auto = true; await X.Q.stage(7); X.Q.deployHero(1); T.safe(true, true); await T.engage(0); await T.ticks(260);
X.v.ret = { song: X.v.L().song, body: X.v.L().stat.song.body };
X.v.stop();
//# SHOT l07_song_grounded
// ── 6. 1시대 호랑이 증원(늑대 · 하이에나 원화)
X.auto = true; await X.Q.stage(1); X.Q.deployHero(1); T.safe(true, true); await T.engage(3); await T.ticks(120);
{ const b = G().boss; if (b) { b.hp = b.maxHp * 0.6; await T.ticks(90); b.hp = b.maxHp * 0.28; await T.ticks(110); } }
X.v.ret = { adds: G().enemies.map((e) => ({ role: e.mobRole || null, af: e._assetFrame || null })) };
X.v.stop();
//# SHOT l08_tiger_adds
// ── 7. 김원봉 탄피 1/4 · 금빛 글린트
X.auto = true; await X.Q.stage(10); X.Q.deployHero(1); T.safe(true, true); await T.ticks(10); T.clearEnemies(); G().waves = []; await T.ticks(10);
for (let i = 0; i < 26; i++) { if (i % 3 === 0) T.tap("j"); await T.ticks(1); }
X.v.ret = { cas: X.v.L().cas };
X.v.stop();
//# SHOT l09_casings_small
// ── 8. 우금치(내부 8 · 4구역) 기관총 진지 증원 + 고정 진지 · 이동 포대
X.auto = true; await X.Q.stage(8); X.Q.deployHero(2); T.safe(true, true); await T.engage(3); await T.ticks(30);
await T.ticks(900, () => X.v.L().stat.mg.spawn >= 3); await T.ticks(80);
X.v.ret = { mg: G().enemies.filter((e) => e.unit === "MG_NEST").map((e) => ({ af: e._assetFrame || null, x: Math.round(e.x - G().cameraX), z: Math.round(e.z) })), gat: G().enemies.filter((e) => e.unit === "GATLING").length, spawn: X.v.L().stat.mg.spawn };
X.v.stop();
//# SHOT l10_ugeumchi_mg_wave
// ── 9. 최종 결계 · 단비 10영웅 컷인(돌출 → 일격 → 잔상)
X.auto = true; await X.Q.stage(10); X.Q.deployHero(3); T.safe(true, true); G().stats.level = 21;
await X.Q.toBoss(); await T.ticks(30);
await T.waitFor(() => Object.values(D.r41p5i().cache.st).every((s) => s === "ready"), 20000);
{ const b = G().boss; b.hp = Math.round(b.maxHp * 0.32); await T.ticks(70); b.hp = Math.round(b.maxHp * 0.27); }
await T.ticks(500, () => D.r41p5i().I.st === "summon");
{ const p = D.r41p5i(); await T.ticks(500, () => D.r41p5i().I.vt >= p.em[3] + 9); }
X.v.ret = { vt: D.r41p5i().I.vt, sum: X.v.L().stat.sum };
X.v.stop();
//# SHOT l11_danbi_cutin_strike
X.auto = true; { const p = D.r41p5i(); await T.ticks(200, () => D.r41p5i().I.vt >= p.em[4] + 26); }
X.v.ret = { vt: D.r41p5i().I.vt, sum: X.v.L().stat.sum };
X.v.stop();
//# SHOT l12_danbi_cutin_vanish
