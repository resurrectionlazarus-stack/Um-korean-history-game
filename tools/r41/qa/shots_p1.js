// PHASE 1 visual check: 4-layer ink ribbon per combo step, signature, K.O. HUD, milestone, ult takeover
const st = (X.v.cfg = { stage: 3 }).stage;
await T.stage(st);
T.safe(true, true);
const g = G();
g.stats.level = 6; g.stats.weaponTier = 3;
await T.engage(0);
await T.ticks(70);
// gather a few enemies in front of the hero
const place = () => { const p = g.player; p.facing = 1; let k = 0; for (const e of g.enemies) { if (e.state === "DYING") continue; e.x = p.x + 90 + (k % 4) * 34; e.z = p.z - 30 + (k % 3) * 28; e.hp = e.maxHp = 9e7; e.hitStun = 30; k++; } };
X.v.place = place;
place();
T.tap("j");
await T.frames(9);
X.v.ret = { arc: g.player._poseLast && g.player._poseLast.arc ? g.player._poseLast.arc.sw : null, r41: D.r41().stat };
//# SHOT p1_combo1
X.v.place();
await T.frames(12); T.tap("j"); await T.frames(10);
//# SHOT p1_combo2
X.v.place();
await T.frames(10); T.tap("j"); await T.frames(11);
//# SHOT p1_combo3
X.v.place();
await T.frames(12); T.tap("j"); await T.frames(13);
//# SHOT p1_combo4_spin
X.v.place();
await T.frames(14); T.tap("j"); await T.frames(52);
X.v.ret = D.r41().sig;
//# SHOT p1_combo5_signature
await T.frames(6);
//# SHOT p1_signature_late
await T.frames(60);
D.r41ko(99);
D.r41ko(1);
await T.frames(8);
X.v.ret = { ko: D.r41().ko, mile: D.r41().mile };
//# SHOT p1_ko_milestone_100
await T.frames(90);
//# SHOT p1_ko_hud
D.r41ult();
await T.frames(34);
//# SHOT p1_ult_takeover
await T.frames(14);
//# SHOT p1_ult_ribbons
