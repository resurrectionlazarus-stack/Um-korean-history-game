// PHASE 5-C visual check — the 14 replaced hero poses (Kim Yu-sin · Wang Geon · Yang Heon-su atk1 · Hong Beom-do hit)
//  and the 10 dedicated FX of Wang Geon (ST.5) / Cheok Jun-gyeong (ST.6): combo 3 / 4 / 5 · dash · great slash · ultimate.
//  Clean scenes: no zone battle (no damage numbers over the art) unless a hit is needed; the hero stands in the opening stretch of the stage.
X.v.C = () => D.r41p5c();
window.__PERF_OFF.popups = true; // damage numbers off: they cover the art being judged (capture only)
X.v.stop = () => { X.auto = false; };
X.v.hold = () => { const g = G(); T.clearEnemies(); g.waves = []; g.spawnQ = []; g.waveSpawnCd = 0; };
X.v.reset = () => { const g = G(), p = g.player; p.attackTimer = 0; p.comboStep = 0; p.comboResetTimer = 0; p.rush = null; p.pendingHit = null; p.cdDash = 0; p._finRot = -1; p.vx = 0; g.special = null; g.stats.combo = 0; };
X.v.dummy = (dx, dz, unit) => { const g = G(), p = g.player; D.r41spawn({ unit: unit || "KHITAN_INF", keepPos: true }, dx, dz); const e = g.enemies[g.enemies.length - 1]; e.hp = e.maxHp = 9e8; e.hitStun = 9999; e.attackCooldown = 9999; e.speed = 0; e.state = "ACTIVE"; e.stateTimer = 0; e.x = p.x + dx; e.z = p.z + dz; return e; };
// stage `st`, hero at Lv.`lv` / weapon tier `tier`, standing still before the first zone trigger (ROAM: nothing spawns), callout gone
X.v.scene = async (st, lv, tier) => { X.auto = true; await X.Q.stage(st); T.safe(true, true); X.Q.deployHero(tier || 1); if (lv) G().stats.level = lv; await T.ticks(20); X.v.hold(); await T.sleep(2100); const g = G(), p = g.player; p.x = Math.max(360, T.meta().zoneTrig[0] - 420); p.z = 440; p.facing = 1; X.v.reset(); await T.ticks(6); D.r41hfxReset(); X.v.where(); };
// screen position of the hero inside the page (for cropping the captures)
X.v.where = () => { const g = G(), p = g.player, c = document.querySelector("canvas"), r = c.getBoundingClientRect(); X.v.at = { x: Math.round(r.left + (p.x - g.cameraX) / 960 * r.width), y: Math.round(r.top + (p.z - p.y) / 540 * r.height), k: +(r.width / 960).toFixed(3) }; return X.v.at; };
// J taps with the combo cadence (척준경 is 20% faster); stops as soon as the hero draws `pose`
X.v.combo = async (n, pose, gap) => { for (let i = 0; i < n; i++) { T.tap("j"); await T.ticks(i < 3 ? (gap || 15) : (gap ? gap + 5 : 21), () => i === n - 1 && pose && G().player._assetFrame === pose); } };
X.v.out = (o) => { const c = X.v.C(), p = G().player; X.v.ret = Object.assign({ at: X.v.where(), frame: p._assetFrame, put: c.put, drawn: Object.keys(c.drawn), swapped: c.swapped }, o || {}); X.auto = false; };

// ── 1. ST.3 김유신: 새 6자세
await X.v.scene(3, 12, 3);
X.auto = true; await X.v.combo(3, "atk_prep"); await T.frames(2); X.v.out({ dx: D.r41p5().hero.poseDX });
//# SHOT c01_st3_atk_prep
X.auto = true; await T.ticks(8, () => G().player._assetFrame === "atk3"); await T.ticks(2); await T.frames(2); X.v.out();
//# SHOT c02_st3_atk3
X.auto = true; await T.ticks(8); await X.v.combo(1, "atk4_heavy"); await T.ticks(3); await T.frames(2); X.v.out();
//# SHOT c03_st3_atk4_heavy
X.auto = true; await T.ticks(12); T.tap("j"); await T.ticks(70, () => G().player._assetFrame === "atk5_fin"); await T.ticks(2); await T.frames(2); X.v.out();
//# SHOT c04_st3_atk5_fin
X.auto = true; await T.ticks(140); X.v.reset(); G().stats.ult = 100; D.r41ult(); await T.ticks(60, () => G().player._assetFrame === "ult_cast"); await T.ticks(14); await T.frames(2); X.v.out({ ult: X.v.C().ultArt });
//# SHOT c05_st3_ult_cast
// jump = C; the air attack is drawn with air_atk while the hero is off the ground
X.auto = true; await T.ticks(160); X.v.reset(); T.tap("c"); await T.ticks(9); T.tap("j"); await T.ticks(40, () => G().player._assetFrame === "air_atk"); await T.ticks(1); await T.frames(2); X.v.out({ y: Math.round(G().player.y) });
//# SHOT c06_st3_air_atk

// ── 2. ST.5 왕건: 새 6자세 + 전용 FX
await X.v.scene(5, 12, 3);
X.auto = true; await X.v.combo(3, "atk3"); await T.ticks(5); await T.frames(2); X.v.out();
//# SHOT c07_st5_combo3_arc
X.auto = true; await T.ticks(6); await X.v.combo(1, "atk4_heavy"); await T.ticks(6); await T.frames(2); X.v.out();
//# SHOT c08_st5_combo4_slash_shock
X.auto = true; await T.ticks(10); T.tap("j"); await T.ticks(80, () => (X.v.C().put.fin || 0) > 0); await T.ticks(7); await T.frames(2); X.v.out();
//# SHOT c09_st5_combo5_fin
X.auto = true; await T.ticks(150); X.v.reset(); await T.ticks(4); T.tap("k"); await T.ticks(5); await T.frames(2); X.v.out();
//# SHOT c10_st5_dash_start
X.auto = true; await T.ticks(4); await T.frames(2); X.v.out();
//# SHOT c11_st5_dash_hit
X.auto = true; await T.ticks(80); X.v.reset(); G().stats.ult = 100; D.r41ult(); await T.ticks(60, () => G().player._assetFrame === "ult_cast"); await T.ticks(26); await T.frames(2); X.v.out({ ultArt: X.v.C().ultArt, ultArt2: X.v.C().ultArt2 });
//# SHOT c12_st5_ult_dragon
X.auto = true; await T.ticks(160); X.v.reset(); T.tap("c"); await T.ticks(9); T.tap("j"); await T.ticks(40, () => G().player._assetFrame === "air_atk"); await T.ticks(1); await T.frames(2); X.v.out({ y: Math.round(G().player.y) });
//# SHOT c12b_st5_air_atk
// 일리천(최종막): 견훤이 곁에 있을 때 = 금룡 + 맹호(용호 합격)
X.auto = true; await T.ticks(200); await T.engage(3); await T.ticks(40); X.v.hold(); await T.sleep(2100); X.v.reset(); D.r41hfxReset(); G().stats.ult = 100; D.r41ult(); await T.ticks(26); await T.frames(2); X.v.out({ ultArt: X.v.C().ultArt, ultArt2: X.v.C().ultArt2, allies: D.r41allies().map((a) => a.kind + ":" + a.pose) });
//# SHOT c13_st5_ult_dragon_tiger

// ── 3. ST.6 척준경: 전용 FX
await X.v.scene(6, 12, 3);
X.auto = true; await X.v.combo(3, null, 13); await T.frames(2); X.v.out();
//# SHOT c14_st6_combo3_arc
X.auto = true; X.v.reset(); await T.ticks(30); for (let i = 0; i < 3; i++) { T.tap("j"); await T.ticks(i < 2 ? 13 : 9, () => i === 2 && (X.v.C().put.cleave || 0) >= 1); } await T.ticks(3); await T.frames(2); X.v.out();
//# SHOT c15_st6_cleave
X.auto = true; await T.ticks(40); X.v.reset(); await T.ticks(6); for (let i = 0; i < 4; i++) { T.tap("j"); await T.ticks(i < 2 ? 13 : i === 2 ? 14 : 9, () => i === 3 && (X.v.C().put.cleave || 0) >= 5); } await T.ticks(4); await T.frames(2); X.v.out();
//# SHOT c16_st6_combo4_cleave
X.auto = true; await T.ticks(160); X.v.hold(); X.v.reset(); await T.ticks(4); for (let i = 0; i < 2; i++) X.v.dummy(230 + i * 70, 0); D.r41hfxReset(); T.tap("k"); await T.ticks(5); await T.frames(2); X.v.out();
//# SHOT c17_st6_dash_charge
X.auto = true; await T.ticks(20, () => (X.v.C().put.charge || 0) >= 2); await T.ticks(3); await T.frames(2); X.v.out();
//# SHOT c18_st6_ram
X.auto = true; await T.ticks(80); X.v.hold(); X.v.reset(); G().stats.ult = 100; D.r41ult(); await T.ticks(48); await T.frames(2); X.v.out({ ultArt: X.v.C().ultArt });
//# SHOT c19_st6_ult_dragonfang

// ── 4. 총기 2장: 양헌수 atk1(서서 조준) · 홍범도 hit
await X.v.scene(12, 15, 1);
X.auto = true; T.tap("j"); await T.ticks(7); await T.frames(2); X.v.out({ gun: D.r41p5().gun.last, fixed: D.r41p5().fixed });
//# SHOT c20_yangheonsu_atk1
await X.v.scene(9, 17, 1);
X.auto = true; { const g = G(), p = g.player; p._r31pose = { name: "hit", until: g.tick + 40, lift: 0 }; } await T.ticks(4); await T.frames(2); X.v.out({ gun: D.r41p5().gun.last, fixed: D.r41p5().fixed });
//# SHOT c21_hongbeomdo_hit
