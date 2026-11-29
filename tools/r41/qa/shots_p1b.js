// PHASE 1 visual check 2: per-stage ink ribbon (3rd hit) and the 5th-combo signature
X.v.go = async (st, zone) => {
  await T.stage(st);
  T.safe(true, true);
  const g = G();
  g.stats.level = 6; g.stats.weaponTier = 3;
  await T.engage(zone || 0);
  await T.ticks(60);
  await T.waitFor(() => D.r40art().status !== "loading", 30000);
  await T.frames(30);
  g.waves = []; g.spawnQ = [];
  const p = g.player; p.facing = 1;
  let k = 0;
  for (let i = g.enemies.length - 1; i >= 0; i--) { const e = g.enemies[i]; if (k >= 5) { g.enemies.splice(i, 1); continue; } e.x = p.x + 130 + k * 46; e.z = p.z - 26 + (k % 3) * 26; e.hp = e.maxHp = 9e7; e.hitStun = 200; e.attackCooldown = 999; k++; }
  g.damagePopups.length = 0;
};
X.v.clean = () => { const g = G(); g.damagePopups.length = 0; };
await X.v.go(3);
T.tap("j"); await T.frames(8);
//# SHOT b_st3_hit1
await T.frames(60); X.v.clean(); D.r41sig(); await T.frames(7); X.v.clean();
//# SHOT b_st3_hwangryong_a
await T.frames(10); X.v.clean();
//# SHOT b_st3_hwangryong_b
await X.v.go(4); D.r41sig(); await T.frames(8); X.v.clean();
//# SHOT b_st4_jujak_a
await T.frames(12); X.v.clean();
//# SHOT b_st4_jujak_b
await X.v.go(5); T.tap("j"); await T.frames(8);
//# SHOT b_st5_hit1
await T.frames(60); X.v.clean(); D.r41sig(); await T.frames(9); X.v.clean();
//# SHOT b_st5_maengho
await X.v.go(7); D.r41sig(); await T.frames(12); X.v.clean();
//# SHOT b_st7_hwacha
await X.v.go(8); T.tap("j"); await T.frames(8);
//# SHOT b_st8_hit1
await T.frames(60); X.v.clean(); D.r41sig(); await T.frames(8); X.v.clean();
//# SHOT b_st8_nokdu
await X.v.go(2); D.r41sig(); await T.frames(9); X.v.clean();
//# SHOT b_st2_sun
