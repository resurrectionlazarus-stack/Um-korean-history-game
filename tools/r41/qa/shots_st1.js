// ST.1 mob render check: the four beasts side by side (outline / ground alignment), then a musou wave
X.auto = true;
await X.Q.stage(1);
T.safe(true, true);
const g = G();
T.clearEnemies(); g.waves = []; g.paleoWaves = null; g.zoneState = "LOCKED"; g.waveSpawnCd = 0;
g.player.x = 900; g.player.z = 430; g.cameraX = 480;
await T.frames(10);
const roles = ["WOLF", "HYENA", "BEAR", "RHINO"];
roles.forEach((r, i) => D.r41spawn({ role: r }, 110 + i * 120, -40 + (i % 2) * 50));
D.r41spawn({ role: "RHINO", elite: true }, -170, 10);
await T.frames(3);
for (const e of g.enemies) { e.hitStun = 0; e.attackCooldown = 9999; e.speed = 0; e.state = "ACTIVE"; e.stateTimer = 0; e.facing = -1; }
g.enemies[g.enemies.length - 1].facing = 1;
await T.frames(40);
g.damagePopups.length = 0;
X.auto = false;
X.v.ret = D.r41mobDraw();
//# SHOT st1_mobs_idle
X.auto = false;
for (const e of G().enemies) { e.speed = 2.4; e.attackCooldown = 20; }
await T.frames(26);
X.v.ret = D.r41mobDraw();
//# SHOT st1_mobs_move
