    // ═══════════ [R41 P2] 총기 전용 아키타입(App 범위) — 근접 칼질 · 검기 없음 ═══════════
    const r41GunSnd = (ssang, heavy) => {
      const R = r37();
      if (ssang) { if (!(R && R.play("sfx_pistol_shot"))) sfx("gunPistol"); }
      else if (!(R && R.play("sfx_rifle_shot"))) sfx("shot");
      if (heavy) sfx("shot", { v: 1.1, r: 0.7 });
    };
    // 지금 주인공 원화에 있는 자세 가운데 앞의 것부터 골라 잠깐 고정한다(예약 자세가 들어오면 그것을, 없으면 지금 있는 자세를)
    const r41Pose = (g, p, names, ticks, lift) => {
      const d = g.quality.dpr || 1;
      const HA = (r40ArtView(eraAssetsAny(g.era, d), d) || {}).hero;
      const F = HA && HA.frames;
      if (!F) return null;
      for (let i = 0; i < names.length; i++) if (F[names[i]]) { p._r31pose = { name: names[i], until: g.tick + ticks, lift: lift || 0 }; return names[i]; }
      return null;
    };
    // ── 2.5D 소프트 오토에임: (x, z) 에서 dir 쪽 range 안 · 깊이 ±zTol 안의 가장 가까운 적(보스 포함)
    const r41Aim = (g, x, z, dir, range, zTol) => {
      let best = null, bd = 1e9;
      const L = g.enemies;
      for (let i = 0; i < L.length; i++) {
        const e = L[i];
        if (e.state === "DYING" || e.state === "SPAWN") continue;
        const dx = (e.x - x) * dir;
        if (dx < -6 || dx > range) continue;
        const dz = Math.abs(e.z - z);
        if (dz > zTol + (e.isMidBoss ? 16 : 0)) continue;
        const d = dx + dz * 1.4;
        if (d < bd) { bd = d; best = e; }
      }
      const b = g.boss;
      if (g.bossActive && b && !b.dying) {
        const dx = (b.x - x) * dir;
        const dz = Math.abs(b.z - z);
        if (dx > -40 && dx < range + 60 && dz <= zTol + 40) { const d = dx + dz * 1.4; if (d < bd) { bd = d; best = b; } }
      }
      return best;
    };
    const r41Muzzle = (g, p, dir, s, yOff) => {
      const m = R41_MUZ[R41_MUZ_I.v++ % R41_MUZ.length];
      m.on = true; m.x = p.x + dir * 60; m.y = p.z - p.y - (yOff || 58); m.dir = dir; m.s = s || 1; m.ms = 85; m.t0 = performance.now();
      addLight(p.x + dir * 60, p.z, 60, 74 * (s || 1), "#fde047", 0.85, 6);
    };
    // ── 탄환 한 발(풀): 오토에임이 깊이 속도(vz)를 정한다. o.vz = 산탄 퍼짐
    const r41Fire = (g, p, o) => {
      const dir = o.dir || p.facing;
      const sp = o.speed || R41_GUN.ballV;
      const x0 = p.x + dir * 14;
      const z0 = p.z;
      let vz = 0, aimed = 0;
      const T = o.noAim ? null : o.target !== undefined ? o.target : r41Aim(g, p.x, p.z, dir, o.range || R41_GUN.range, R41_GUN.z);
      if (T) { vz = Math.max(-5, Math.min(5, (T.z - z0) / Math.max(1, Math.abs(T.x - x0) / sp))); aimed = 1; }
      const b = R41_BUL[R41_BUL_I.v++ % R41_BUL.length];
      b.on = true; b.x = x0; b.z = z0; b.y = (p.y || 0) + (o.y || 58); b.vx = dir * sp; b.vz = vz + (o.vz || 0); b.dir = dir;
      b.life = o.life || 24; b.age = 0; b.ratio = o.ratio; b.pierce = o.pierce || 0; b.knock = o.knock || 5; b.kind = o.kind || "ball";
      b.crit = !!o.crit; b.n = 0; b.lvl = o.lvl || 1; b.aimed = aimed; b.brk = !!o.brk; b.hits.length = 0;
      R41_GSTAT.shots++;
      if (aimed) R41_GSTAT.aimed++; else R41_GSTAT.straight++;
      return b;
    };
    const r41Shot = (g, p, o) => {
      const dir = o.dir || p.facing;
      const pistol = o.kind === "pistol";
      const b = r41Fire(g, p, o);
      r41Muzzle(g, p, dir, pistol ? 0.78 : 1.15, o.y);
      if (!pistol) r41Smoke(p.x + dir * 66, p.z - p.y - (o.y || 58), 2, 0.9);
      if (!o.mute) r41GunSnd(pistol, false);
      if (!o.noRecoil) p.vx = -dir * (pistol ? 1.6 : 3.2);
      g.gunShots = (g.gunShots || 0) + 1;
      return b;
    };
    // 산탄: 가운데 탄이 오토에임, 나머지는 그 탄도에서 깊이로 퍼진다
    const r41Shotgun = (g, p, o) => {
      const dir = p.facing;
      const n = o.n || 6;
      const T = r41Aim(g, p.x, p.z, dir, 300, R41_GUN.z);
      for (let i = 0; i < n; i++) r41Fire(g, p, { kind: "pellet", dir, ratio: o.ratio, pierce: 0, knock: o.knock || 13, speed: R41_GUN.pelletV, life: o.life || 9, vz: (i - (n - 1) / 2) * 1.35, lvl: 2, target: T, brk: true });
      r41Muzzle(g, p, dir, 1.7, 58);
      r41Smoke(p.x + dir * 70, p.z - p.y - 58, 4, 1.3);
      r41GunSnd(false, true);
      p.vx = -dir * 6.5;
      g.r41shotguns = (g.r41shotguns || 0) + 1;
    };
    const r41BulletHit = (g, b, e, boss) => {
      b.hits.push(boss ? -1 : e.id);
      g._r31gun = true;
      g._comboStep = b.lvl >= 3 ? 4 : b.lvl === 2 ? 3 : 1;
      // 강한 탄(3타 · 산탄)은 방패 · 방어 병종의 정면 방어를 깨뜨린다(어퍼와 같은 '브레이커' 취급)
      const src0 = g.player._atkSrc;
      if (b.brk) g.player._atkSrc = "upper";
      applyDamageToEnemy(e, b.ratio * (boss ? 1.12 : 1), b.knock * (boss ? 0.4 : 1), 0, 1, b.crit, b.dir);
      g.player._atkSrc = src0;
      g._r31gun = false;
      g._comboStep = 0;
      R41_GSTAT.hits++;
      if (b.aimed) R41_GSTAT.aimedHits++;
      if (b.n++ === 0) {
        g.hitStop = Math.max(g.hitStop, b.lvl >= 3 ? HITSTOP_FIN : b.lvl === 2 ? HITSTOP_HEAVY * 0.7 : HITSTOP_LIGHT * 0.6);
        r41Punch(g, b.dir, b.lvl);
        g.player._hitFlashMs = performance.now();
      }
      if (--b.pierce < 0) b.on = false;
    };
    // ── 폭발(화약통 · 수류탄 · 시한폭탄): 광역 타격 + 화염 · 연기 · 바닥 빛
    const r41Blast = (g, x, z, power) => {
      const R = 150 * power;
      g._r31gun = true;
      const hits = r41Aoe(g, x, z, R, 78, 2.5 * power, 13, 11, 2);
      g._r31gun = false;
      for (let i = g.crates.length - 1; i >= 0; i--) if (Math.abs(g.crates[i].x - x) < R * 0.85 && Math.abs(g.crates[i].z - z) < 70) breakCrate(g.crates[i]);
      const yy = z - 24;
      r31Hfx(13, x, yy, 560, { s: power });
      r31Hfx(15, x, yy, 560, { n: 16, s: power, c: "#fdba74" });
      r31Hfx(4, x, z, 480, { c: "#fb923c", s: 2.2 * power });
      explode(x, z, 24, 1.2 * power, "#fb923c");
      r40Fx("r40_bomb_explosion", x, z, 40, 0.7 * power, 22, 0, 1, 0, 1.1 * power);
      addGroundCraterDecal(x, z, 78 * power);
      addLight(x, z, 40, 200 * power, "#fb923c", 1, 16);
      r41Smoke(x, z - 36, 6, 1.5 * power);
      r41Punch(g, g.player.facing, 3);
      g.hitStop = Math.max(g.hitStop, hits ? HITSTOP_HEAVY : 3);
      if (g.tick !== g._bombSndT) { g._bombSndT = g.tick; sfx("bombBlast"); }
      g.r41pool = { x, z, t0: performance.now(), ms: 700, r: 250 * power, pal: r41Pal() };
      R41_GSTAT.blasts++;
      R41_GSTAT.hits += hits;
      return hits;
    };
    // ── 투척(포물선): dist 만큼 앞 · t 틱 뒤 착지. kind "time" = 착지해도 터지지 않고 fuse 가 0 이 되거나 사격으로 기폭
    const r41Throw = (g, p, o) => {
      const n = R41_NADE[R41_NADE_I.v++ % R41_NADE.length];
      const dir = o.dir || p.facing;
      const T = o.t || 26;
      n.on = true; n.kind = o.kind || "nade"; n.dir = dir;
      n.x = p.x + dir * 22; n.z = p.z; n.y = (p.y || 0) + 72;
      n.vx = dir * o.dist / T; n.vz = ((o.tz != null ? o.tz : p.z) - p.z) / T;
      n.vy = 0.5 * R41_GUN.grav * T - n.y / T;
      n.fuse = o.fuse != null ? o.fuse : -1; n.power = o.power || 1; n.landed = false; n.rot = 0;
      R41_GSTAT.nades++;
      sfx("throw");
      return n;
    };
    // ── 매 틱: 탄환 이동 · 적중, 투척물 포물선 · 기폭, 체공(레인스톰)
    const r41TickGun = (g) => {
      const p = g.player;
      if (r41Gun()) {
        if (g.trailPts.length) g.trailPts.length = 0; // 칼끝 궤적 없음
        if (p._r41hover > g.tick && p.y > 0) p.vy = Math.max(p.vy, 0.45);
      }
      const BL = R41_BUL;
      let live = 0;
      for (let i = 0; i < BL.length; i++) {
        const b = BL[i];
        if (!b.on) continue;
        live++;
        const x0 = b.x;
        b.x += b.vx; b.z += b.vz; b.age++;
        if (--b.life <= 0 || b.x < g.cameraX - 90 || b.x > g.cameraX + VIEW_W + 90) { b.on = false; continue; }
        const lo = Math.min(x0, b.x) - 22, hi = Math.max(x0, b.x) + 22;
        const L = g.enemies;
        for (let k = 0; k < L.length && b.on; k++) {
          const e = L[k];
          if (e.state === "DYING" || e.state === "SPAWN" || e.x < lo || e.x > hi) continue;
          if (Math.abs(e.z - b.z) > (e.isMidBoss ? 40 : R41_GUN.zHit)) continue;
          if (b.hits.indexOf(e.id) >= 0) continue;
          r41BulletHit(g, b, e, false);
        }
        const bo = g.boss;
        if (b.on && g.bossActive && bo && !bo.dying && bo.x > lo - 50 && bo.x < hi + 50 && Math.abs(bo.z - b.z) < 64 && b.hits.indexOf(-1) < 0) r41BulletHit(g, b, bo, true);
      }
      R41_GSTAT.live = live;
      const NL = R41_NADE;
      for (let i = 0; i < NL.length; i++) {
        const n = NL[i];
        if (!n.on) continue;
        if (!n.landed) {
          n.x += n.vx; n.z += n.vz; n.vy -= R41_GUN.grav; n.y += n.vy; n.rot += 0.32 * n.dir;
          if (n.y <= 0) {
            n.y = 0; n.landed = true;
            if (n.kind !== "time") { n.on = false; r41Blast(g, n.x, n.z, n.power); continue; }
            spawnDust(n.x, n.z, 4, 2);
          }
        }
        if (n.fuse >= 0 && --n.fuse <= 0) { n.on = false; r41Blast(g, n.x, n.z, n.power); }
      }
    };
    // ── 포수(화승총 · 모신나강): 1~3타 관통탄 → 4타 산탄 → 5타 대구경 관통 저격탄
    const r41Snipe = (g, p) => {
      const dir = p.facing;
      const T = r41Aim(g, p.x, p.z, dir, 900, R41_GUN.z);
      const slope = T ? Math.max(-0.18, Math.min(0.18, (T.z - p.z) / Math.max(40, Math.abs(T.x - p.x)))) : 0;
      let hits = 0;
      g._r31gun = true;
      g._comboStep = 4;
      for (let i = 0; i < g.enemies.length; i++) {
        const e = g.enemies[i];
        if (e.state === "DYING" || e.state === "SPAWN") continue;
        const dx = (e.x - p.x) * dir;
        if (dx < -10 || dx > 960 || Math.abs(e.z - (p.z + slope * dx)) > 34) continue;
        applyDamageToEnemy(e, 3.6, 16, 6, 1, true, dir);
        hits++;
      }
      const b = g.boss;
      if (g.bossActive && b && !b.dying) { const dx = (b.x - p.x) * dir; if (dx > -40 && dx < 1000 && Math.abs(b.z - (p.z + slope * dx)) < 70) { applyDamageToEnemy(b, 3.9, 5, 0, 1, true, dir); hits++; } }
      g._r31gun = false;
      g._comboStep = 0;
      const y0 = p.z - p.y - 60;
      r41Beam(p.x + dir * 56, y0, p.x + dir * 990, y0 + slope * 990, 11, 260, r41Pal().core);
      r41Muzzle(g, p, dir, 2.3, 60);
      r41Smoke(p.x + dir * 74, y0, 5, 1.5);
      r41GunSnd(false, true);
      sfx("megaCrash", { v: 0.5, r: 1.3 });
      p.vx = -dir * 9;
      r41Punch(g, dir, 3);
      if (hits) g.hitStop = Math.max(g.hitStop, HITSTOP_FIN);
      g.flashAlpha = Math.max(g.flashAlpha, 0.2);
      g.flashColor = "#fff7ed";
      addDamagePopup(p.x, p.z, p.y + 138, "관통 저격!", true, hits ? hits + " HIT" : null, 0, "#fde68a");
      R41_GSTAT.snipes++;
      R41_GSTAT.shots++;
      if (T) { R41_GSTAT.aimed++; if (hits) R41_GSTAT.aimedHits++; } else R41_GSTAT.straight++;
      R41_GSTAT.hits += hits;
      g.r41sig = { kind: "snipe", tick: g.tick, stage: R39_CUR_STAGE, hits };
      r40OnFinisher(g, p);
      p.comboStep = 0;
      p.comboResetTimer = 0;
    };
    const r41PosuStep = (g, p, step) => {
      if (step <= 3) {
        p.maxAttackTimer = p.attackTimer = 15;
        queueActiveFrame(4, () => { const gg = gameRef.current; r41Shot(gg, gg.player, { kind: "ball", ratio: [1.5, 1.7, 2.05][step - 1], pierce: 2, knock: step === 3 ? 9 : 5, lvl: step === 3 ? 2 : 1, brk: step === 3 }); });
      } else if (step === 4) {
        p.maxAttackTimer = p.attackTimer = 20;
        queueActiveFrame(6, () => { const gg = gameRef.current; r41Shotgun(gg, gg.player, { n: 6, ratio: 0.9, knock: 13, life: 10 }); r40OnFinisher(gg, gg.player); addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 110, "산탄 사격!", true, null, 0, "#fdba74"); });
      } else {
        p.maxAttackTimer = p.attackTimer = 30;
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 22);
        queueActiveFrame(12, () => { const gg = gameRef.current; r41Snipe(gg, gg.player); }, false);
      }
    };
    // ── 쌍권총(김원봉): 1~3타 교대 연사 → 4타 회전 양방향 난사 → 5타 시한폭탄 투척 뒤 공중 사격 기폭
    const r41SsangStep = (g, p, step) => {
      if (step <= 3) {
        p.maxAttackTimer = p.attackTimer = 11;
        r41Pose(g, p, [step % 2 ? "pistol" : "dual", "atk2"], 11, 0);
        const ratio = [0.82, 0.88, 1.05][step - 1];
        queueActiveFrame(2, () => {
          const gg = gameRef.current;
          r41Shot(gg, gg.player, { kind: "pistol", ratio, pierce: 1, knock: 3, speed: R41_GUN.pistolV, y: 62 });
          addTimer(4, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.downTimer > 0 || !r41Gun()) return; r41Shot(g3, p3, { kind: "pistol", ratio, pierce: 1, knock: step === 3 ? 7 : 3, speed: R41_GUN.pistolV, y: 54, lvl: step === 3 ? 2 : 1 }); });
        });
      } else if (step === 4) {
        p.maxAttackTimer = p.attackTimer = 24;
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 20);
        r41Pose(g, p, ["spin", "dual", "atk2"], 24, 0);
        const f0 = p.facing;
        for (let i = 0; i < 8; i++) addTimer(2 + Math.round(i * 2.6), () => {
          const g3 = gameRef.current, p3 = g3.player;
          if (p3.downTimer > 0 || !r41Gun()) return;
          const d = i % 2 ? -f0 : f0;
          p3.facing = d;
          r41Shot(g3, p3, { kind: "pistol", dir: d, ratio: 0.74, pierce: 1, knock: 6, speed: R41_GUN.pistolV, y: 52 + (i % 3) * 6, vz: (i - 3.5) * 0.3, lvl: i === 7 ? 2 : 1, noRecoil: true, mute: i % 2 === 1 });
          if (i === 7) { p3.facing = f0; r40OnFinisher(g3, p3); }
        });
        addDamagePopup(p.x, p.z, p.y + 110, "회전 난사!", true, null, 0, "#fca5a5");
      } else {
        p.maxAttackTimer = p.attackTimer = 34;
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 32);
        r41Pose(g, p, ["bomb", "atk2"], 12, 0);
        const T = r41Aim(g, p.x, p.z, p.facing, 440, 64);
        const dist = T ? Math.max(120, Math.min(330, Math.abs(T.x - p.x))) : 220;
        const nb = r41Throw(g, p, { kind: "time", dist, tz: T ? T.z : p.z, t: 16, fuse: 50, power: 1.5 });
        addTimer(12, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.downTimer > 0) return; p3.vy = 9.5; r41Pose(g3, p3, ["dual", "atk2"], 18, 0); });
        addTimer(21, () => {
          const g3 = gameRef.current, p3 = g3.player;
          if (!nb.on || nb.kind !== "time" || p3.downTimer > 0) return;
          const d = nb.x >= p3.x ? 1 : -1;
          r41Beam(p3.x + d * 44, p3.z - p3.y - 58, nb.x, nb.z - nb.y - 10, 5, 150, "#fef3c7");
          r41Muzzle(g3, p3, d, 1, 58);
          r41GunSnd(true, false);
          R41_GSTAT.shots++; R41_GSTAT.aimed++; R41_GSTAT.aimedHits++; R41_GSTAT.timeBombs++;
          nb.fuse = 1;
          g3.r41sig = { kind: "timebomb", tick: g3.tick, stage: R39_CUR_STAGE };
          addDamagePopup(p3.x, p3.z, p3.y + 138, "의열 기폭!", true, null, 0, "#fca5a5");
          r40OnFinisher(g3, p3);
        });
        p.comboStep = 0;
        p.comboResetTimer = 0;
      }
    };
    // ── 공중 J: 포수 = 도약 하향 사선 사격(한 번 뛰어 3발) · 쌍권총 = 체공 하향 난사 레인스톰(한 번 뛰어 1회)
    const r41AirShot = (g, p) => {
      if ((p.airHits || 0) >= 3) return;
      p.airHits = (p.airHits || 0) + 1;
      p.maxAttackTimer = p.attackTimer = 12;
      p.state = "ATTACK"; p.atkAnim = "shoot"; p._atkSrc = "gun"; p._fin = false;
      r41Pose(g, p, ["jumpshot", "atk2"], 12, 0);
      p.vy = Math.max(p.vy, 4.4);
      queueActiveFrame(3, () => {
        const gg = gameRef.current, pp = gg.player;
        const dir = pp.facing;
        const T = r41Aim(gg, pp.x, pp.z, dir, 430, 64);
        const ix = T ? T.x : pp.x + dir * (110 + pp.y * 0.9);
        const iz = T ? T.z : pp.z;
        r41Beam(pp.x + dir * 46, pp.z - pp.y - 56, ix, iz - 26, 4.5, 130, "#fde68a");
        r41Muzzle(gg, pp, dir, 1.1, 56);
        r41GunSnd(false, false);
        gg._r31gun = true;
        const h = r41Aoe(gg, ix, iz, 58, 40, 1.9, 7, 0, 1);
        gg._r31gun = false;
        spawnDust(ix, iz, 5, 2.4);
        r41Smoke(ix, iz - 10, 2, 0.8);
        R41_GSTAT.air++; R41_GSTAT.shots++;
        if (T) { R41_GSTAT.aimed++; if (h) R41_GSTAT.aimedHits++; } else R41_GSTAT.straight++;
        R41_GSTAT.hits += h;
      });
    };
    const r41AirRain = (g, p) => {
      if (p.airHits) return;
      p.airHits = 1;
      p._r41hover = g.tick + 26;
      p.vy = Math.max(p.vy, 2.4);
      p.maxAttackTimer = p.attackTimer = 26;
      p.state = "ATTACK"; p.atkAnim = "shoot"; p._atkSrc = "gun"; p._fin = true;
      r41Pose(g, p, ["dual", "pistol", "atk2"], 26, 0);
      p.invincibleTimer = Math.max(p.invincibleTimer || 0, 24);
      const dir = p.facing;
      for (let i = 0; i < 10; i++) addTimer(2 + i * 2, () => {
        const g3 = gameRef.current, p3 = g3.player;
        if (p3.downTimer > 0 || !r41Gun()) return;
        const T = i % 3 === 0 ? r41Aim(g3, p3.x, p3.z, dir, 300, 70) : null;
        const ix = T ? T.x : p3.x + dir * (-30 + i * 32) + rand(-14, 14);
        const iz = T ? T.z : p3.z + (i % 3 - 1) * 30;
        r41Beam(p3.x + dir * (i % 2 ? 30 : 44), p3.z - p3.y - 56, ix, iz - 20, 3.4, 110, "#fef3c7");
        if (i % 2 === 0) { r41Muzzle(g3, p3, dir, 0.8, 56); r41GunSnd(true, false); }
        g3._r31gun = true;
        const h = r41Aoe(g3, ix, iz, 52, 36, 0.8, 4, 0, 1);
        g3._r31gun = false;
        spawnDust(ix, iz, 3, 2);
        R41_GSTAT.shots++; R41_GSTAT.hits += h;
        if (T) { R41_GSTAT.aimed++; if (h) R41_GSTAT.aimedHits++; } else R41_GSTAT.straight++;
      });
      addDamagePopup(p.x, p.z, p.y + 120, "RAIN STORM!", true, null, 0, "#fca5a5");
      R41_GSTAT.air++;
      g.r41rains = (g.r41rains || 0) + 1;
    };
    // ── J: 지상 연속 사격 / 공중 하향 사격
    const r41GunAttack = (g, p) => {
      if (p.guardTimer > 0) return;
      if (p.grab) { grabStrike(); return; }
      if (p.attackTimer > 3) { p.bufferAtk = true; return; }
      const kind = r41Gun();
      if (p.y > 10) { if (kind === "ssang") r41AirRain(g, p); else r41AirShot(g, p); return; }
      const lv = r41Lv(g);
      const N = lv >= SKILL_LV.rush ? 5 : lv >= SKILL_LV.finisher ? 4 : 3;
      p.comboStep = p.comboResetTimer > 0 ? p.comboStep % N + 1 : 1;
      p.comboResetTimer = 60;
      p._lastAtkDir = p.facing;
      const step = p.comboStep;
      p._atkSrc = "gun"; p._fin = step >= 4; p._spinAtk = p._r31slam = false;
      p.state = "ATTACK"; p.atkAnim = "shoot";
      p.lastAttackClass = "FIREARM";
      g.attackClassLog = g.attackClassLog || [];
      g.attackClassLog.push("FIREARM");
      if (g.attackClassLog.length > 12) g.attackClassLog.shift();
      (g.r41gunSteps || (g.r41gunSteps = [])).push(step);
      if (g.r41gunSteps.length > 12) g.r41gunSteps.shift();
      if (kind === "ssang") r41SsangStep(g, p, step); else r41PosuStep(g, p, step);
    };
    // ── K: 포수 = 전술 슬라이딩(구르기) 회피 + 근접 산탄 / 쌍권총 = 롱코트 잔상 고속 스텝 + 좌우 견제 사격
    const r41GunDash = (g, p) => {
      const kind = r41Gun();
      const dir = p.facing;
      p.cdDash = r40Has("hwarang") ? 112 : 150;
      r40OnDash(g, p);
      p._dashTick = g.tick;
      p._spinAtk = p._r31slam = false;
      p._fin = false;
      p._atkSrc = "gun";
      p.comboResetTimer = 58;
      sfx("dash");
      g.speedlineAlpha = 0.45;
      if (kind === "ssang") {
        p.vx = dir * 30;
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 26);
        p.maxAttackTimer = p.attackTimer = 17;
        p.state = "ATTACK"; p.atkAnim = "shoot";
        r41Pose(g, p, ["step", "dual", "pistol", "atk2"], 17, 0);
        for (let i = 0; i < 7; i++) p.ghosts.push({ x: p.x + dir * i * 24, z: p.z, y: p.y, facing: dir, anim: "run", fi: i % 6, alpha: 0.8 - i * 0.1, shadow: true, name: ["run", "run3", "run5", "run7"][i % 4] });
        [3, 7, 11, 15].forEach((d, i) => addTimer(d, () => {
          const g3 = gameRef.current, p3 = g3.player;
          if (p3.downTimer > 0 || !r41Gun()) return;
          r41Shot(g3, p3, { kind: "pistol", dir: i % 2 ? -dir : dir, ratio: 0.72, pierce: 1, knock: 7, speed: R41_GUN.pistolV, y: 56, noRecoil: true });
        }));
        setPlayerBubble("🧥 롱코트 스텝 — 좌우 견제 사격!", 70);
      } else {
        p.vx = dir * 32;
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 24);
        // 슬라이딩 동안은 공격 상태(관성 유지 · 방향 입력 무시)로 두고, 자세는 슬라이딩 원화(없으면 낮게 깐 달리기 한 장)로 고정
        p.maxAttackTimer = p.attackTimer = 11;
        p.state = "ATTACK"; p.atkAnim = "shoot";
        if (!r41Pose(g, p, ["slide"], 12, 0)) r41Pose(g, p, ["run4", "run"], 12, -8);
        for (let i = 0; i < 4; i++) addTimer(i * 3, () => { const p3 = gameRef.current.player; spawnDust(p3.x - dir * 16, p3.z, 3, 2.2); });
        for (let i = 1; i <= 3; i++) p.ghosts.push({ x: p.x - dir * i * 22, z: p.z, y: p.y, facing: dir, anim: "run", fi: i, alpha: 0.5 - i * 0.12 });
        addTimer(11, () => {
          const g3 = gameRef.current, p3 = g3.player;
          if (p3.downTimer > 0 || !r41Gun()) return;
          p3.maxAttackTimer = p3.attackTimer = 14;
          p3.state = "ATTACK"; p3.atkAnim = "shoot";
          r41Shotgun(g3, p3, { n: 7, ratio: 1, knock: 15, life: 7 });
        });
        setPlayerBubble("💨 전술 슬라이딩 — 근접 산탄!", 70);
      }
      R41_GSTAT.slides++;
    };
    // ── L: 포수 = 화약통 포물선 투척(광역 폭발) / 쌍권총 = 연쇄 수류탄 3발
    const r41GunSpecial = (g, p) => {
      const kind = r41Gun();
      p.cdUpper = 180;
      r40OnUpper(g, p);
      p._atkSrc = "gun"; p._fin = false; p._spinAtk = p._r31slam = false;
      p.maxAttackTimer = p.attackTimer = 18;
      p.state = "ATTACK"; p.atkAnim = "shoot";
      r41Pose(g, p, ["throw", "bomb", "atk2"], 16, 0);
      p.invincibleTimer = Math.max(p.invincibleTimer || 0, 16);
      const T = r41Aim(g, p.x, p.z, p.facing, 470, 72);
      if (kind === "ssang") {
        const d0 = T ? Math.max(110, Math.min(250, Math.abs(T.x - p.x) - 70)) : 150;
        const tz = T ? T.z : p.z;
        for (let i = 0; i < 3; i++) addTimer(3 + i * 6, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.downTimer > 0) return; r41Throw(g3, p3, { kind: "nade", dist: d0 + i * 105, tz, t: 22, power: 0.82 }); });
        setPlayerBubble("💣 연쇄 수류탄!", 80);
      } else {
        const d = T ? Math.max(130, Math.min(380, Math.abs(T.x - p.x))) : 240;
        const tz = T ? T.z : p.z;
        addTimer(4, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.downTimer > 0) return; r41Throw(g3, p3, { kind: "keg", dist: d, tz, t: 28, power: 1.3 }); });
        setPlayerBubble("🧨 화약통 투척 — 광역 폭발!", 80);
      }
      g.r41specials = (g.r41specials || 0) + 1;
    };
    // ── 필살기(U): 총기 주인공은 검기 대신 화면을 가르는 일제사격 탄막
    const r41GunUlt = (g, trueUlt) => {
      const n = trueUlt ? 16 : 11;
      for (let i = 0; i < n; i++) addTimer(20 + i * 3, () => {
        const g3 = gameRef.current;
        const y = 250 + (i * 37) % 210;
        const L2R = i % 2 === 0;
        r41Beam(g3.cameraX + (L2R ? -20 : VIEW_W + 20), y, g3.cameraX + (L2R ? VIEW_W + 20 : -20), y + (i % 3 - 1) * 26, 6, 190, i % 3 ? "#fde68a" : "#ffffff");
        if (i % 4 === 0) r41GunSnd(r41Gun() === "ssang", true);
      });
      g.r41gunUlts = (g.r41gunUlts || 0) + 1;
    };
