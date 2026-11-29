// PHASE 2 visual check: gunner (Hong Beom-do) and dual pistols (Kim Won-bong)
X.v.go = async (st) => {
  X.auto = true;
  await X.Q.stage(st);
  T.safe(true, true);
  const g = G();
  X.Q.deployHero(3); g.stats.level = 6;
  await T.engage(0);
  await T.ticks(50);
  X.auto = false;
  g.waves = []; g.spawnQ = [];
  const p = g.player; p.facing = 1;
  let k = 0;
  for (let i = g.enemies.length - 1; i >= 0; i--) { const e = g.enemies[i]; if (k >= 6) { g.enemies.splice(i, 1); continue; } e.x = p.x + 170 + k * 62; e.z = p.z - 36 + (k % 3) * 34; e.hp = e.maxHp = 9e7; e.hitStun = 400; e.attackCooldown = 999; k++; }
  g.damagePopups.length = 0;
};
X.v.clean = () => { G().damagePopups.length = 0; };
await X.v.go(9);
T.tap("j"); await T.frames(7);
//# SHOT p2_posu_shot1
await T.frames(12); T.tap("j"); await T.frames(17); T.tap("j"); await T.frames(17); X.v.clean(); T.tap("j"); await T.frames(9);
//# SHOT p2_posu_shotgun
await T.frames(22); X.v.clean(); T.tap("j"); await T.frames(15);
//# SHOT p2_posu_snipe
await T.frames(50); X.v.clean(); G().player.cdDash = 0; T.tap("k"); await T.frames(7);
//# SHOT p2_posu_slide
await T.frames(8);
//# SHOT p2_posu_slide_shotgun
await T.frames(50); X.v.clean(); G().player.cdUpper = 0; T.tap("l"); await T.frames(20);
//# SHOT p2_posu_keg_fly
await T.frames(15);
//# SHOT p2_posu_keg_blast
await T.frames(50); X.v.clean(); T.tap("c"); await T.frames(9); T.tap("j"); await T.frames(6);
//# SHOT p2_posu_airshot
await X.v.go(10);
T.tap("j"); await T.frames(5);
//# SHOT p2_ssang_shot1
await T.frames(8); T.tap("j"); await T.frames(13); T.tap("j"); await T.frames(13); X.v.clean(); T.tap("j"); await T.frames(12);
//# SHOT p2_ssang_spin
await T.frames(20); X.v.clean(); T.tap("j"); await T.frames(22);
//# SHOT p2_ssang_timebomb_shot
await T.frames(4);
//# SHOT p2_ssang_timebomb_blast
await T.frames(60); X.v.clean(); T.tap("c"); await T.frames(9); T.tap("j"); await T.frames(12);
//# SHOT p2_ssang_rainstorm
await T.frames(70); X.v.clean(); G().player.cdDash = 0; T.tap("k"); await T.frames(8);
//# SHOT p2_ssang_step
