    // ═══════════ [R41 P3b] 실제 피격 아군 · 스테이지 기믹(App 범위) ═══════════
    //  아군은 g.r40ents 에 r41 = true 로 둔다. 적의 예고 공격(resolveMobTele · 보스 예고) · 총탄(g.mobShots) · 돌격이 실제로 맞히고,
    //  hp(맞을 수 있는 횟수)가 다하면 fall 자세로 쓰러졌다가 옅어진다. 일부 적은 가까운 아군을 표적으로 삼는다(r41Target).
    const r41HasPose = (e, name) => { const SA = r40SA(); const A = SA && (SA.props[e.art] || r41EntArt(SA, e)); return !!(A && A.frames[name]); };
    const r41Tracer = (x0, y0, x1, y1, col, w, ms) => { const b = R41_BEAM[R41_BEAM_I.v++ % R41_BEAM.length]; b.on = true; b.x0 = x0; b.y0 = y0; b.x1 = x1; b.y1 = y1; b.w = w || 3; b.ms = ms || 130; b.col = col || "#fde68a"; b.t0 = performance.now(); return b; };
    const r41AlLog = (g) => g.r41al || (g.r41al = { hits: 0, falls: 0, spawned: 0, strikes: 0, bossHits: 0, bossDmg: 0, byKind: {}, by: {}, log: [] });
    const R41_FALL_TEXT = { uib: "군민이 쓰러졌다…", ming: "명군이 쓰러졌다…", nong: "농민군이 쓰러졌다…" };
    const r41Ally = (g, kind, x, z, o) => {
      const K = R41_ALLY[kind];
      const A = r41AlLog(g);
      const e = r40Ent(g, K.art, clamp(x, 40, WORLD_WIDTH - 40), clamp(z, 352, 484), Object.assign({ role: "a41", r41: true, kind41: kind, K, pose: K.P.idle, hp: K.hp, kb: 0, hurt: 0, inv: 20, rot: 0, dx41: 0, immortal: !!K.immortal, r41art: K.kindArt || null, name: K.name || null, side: (A.spawned * 37 % 5 - 2) * 9, slot: A.spawned % 5 }, o || {}));
      e.hp0 = e.hp;
      A.spawned++;
      return e;
    };
    const r41AllyFall = (g, e, how) => {
      const A = r41AlLog(g);
      A.falls++;
      A.byKind[e.kind41] = (A.byKind[e.kind41] || 0) + 1;
      if (A.log.length < 80) A.log.push({ kind: e.kind41, how, tick: g.tick });
      e.r41was = e.kind41;
      e.r41 = false;
      e.role = "down";
      e.pose = e.K.P.fall;
      e.t = 0;
      e.keep = how === "siege" ? 9999 : 260;
      e.flash = 6;
      e.rot = 0;
      e.dx41 = 0;
      e.lift = 0;
      e.name = null;
      e.sayT = 0;
      if (how !== "siege") {
        sfx("hurt", { v: 0.5 });
        if (A.falls % 3 === 1) addDamagePopup(e.x, e.z, 84, R41_FALL_TEXT[e.r41was] || "쓰러졌다…", false, null, 0, "#fca5a5");
      }
    };
    const r41AllyHurt = (g, e, dmg, dir, how) => {
      if (!e.r41 || e.role === "down" || e.inv > 0) return false;
      const A = r41AlLog(g);
      A.hits++;
      A.by[how] = (A.by[how] || 0) + 1;
      e.hp -= dmg;
      e.inv = 16;
      e.hurt = 12;
      e.flash = 8;
      e.kb = dir * (how === "charge" ? 9 : how === "shot" ? 3.5 : 6.5);
      e.atk = 0;
      spawnHitSpark(e.x, e.z, 64, how !== "shot");
      if (e.immortal && e.hp < 1) e.hp = 1;
      const X = g.r41x;
      if (e.esc && X && X.escort) X.escort.hits++;
      if (e.hp <= 0) r41AllyFall(g, e, how);
      return true;
    };
    // 아군이 최종 보스를 때릴 때 — 보스의 무적 구간 · 결계를 지키고, 체력 15% 아래로는 깎지 않는다(막타는 주인공의 몫)
    const r41AllyHitBoss = (g, b, k) => {
      if (!b || b.dying || g.bossIntro > 0 || b.phaseInv > 0 || b.quizTriggered) return 0;
      const floor = Math.max(1, b.maxHp * (b.fortress ? BUDDHA_FLOOR : 0.15));
      if (b.hp <= floor) return 0;
      const dmg = Math.min(b.hp - floor, Math.round(b.maxHp * (k && k < 0.02 ? k : 0.0025)));
      b.hp -= dmg;
      b.flashTimer = Math.max(b.flashTimer || 0, 4);
      spawnHitSpark(b.x, b.z, 90, false);
      const A = r41AlLog(g);
      A.bossHits++;
      A.bossDmg += dmg;
      return dmg;
    };
    // 견훤의 호랑이 발톱(세 줄 먹 발톱 + 눈빛)
    const r41Claw = (g, x, z, d, big) => {
      const P = R41_PAL.maengho;
      const s = big ? 1.5 : 1;
      for (let i = 0; i < 3; i++) r41Ink({ follow: false, x: x - d * 16 * s + d * i * 26 * s, y: z - 84 * s + i * 7, rx: 84 * s, ry: 74 * s, rot: 0.86, a0: Math.PI * 1.02, a1: Math.PI * 0.2, w: 17 * s, dir: d, ms: 260, delay: i * 34, lvl: 2, pal: P });
      const X = g.r41x;
      if (X) X.claws = (X.claws || 0) + 1;
    };
    // 방향 히스테리시스: 표적은 40틱 동안 붙잡고(죽으면 곧 바꾼다), 몸은 14px 넘게 벌어졌을 때만 · 12틱에 한 번만 돌린다(제자리 뒤집힘 방지)
    const r41Face = (g, e, dir) => { if (dir !== e.face && g.tick - (e.faceT || -99) > 12) { e.face = dir; e.faceT = g.tick; } };
    const r41Tgt = (g, e, seek) => {
      let en = e.tgt;
      if (!en || g.tick >= e.tgtT || en.state === "DYING" || (en === g.boss ? !g.bossActive || en.dying : !g.enemies.includes(en))) { en = r40Near(g, e.x, e.z, seek); e.tgt = en; e.tgtT = g.tick + 40; }
      return en;
    };
    // 싸우는 아군의 한 틱(의병 · 명군 · 견훤): 가까운 적 · 보스에게 다가가 때린다
    const r41Step = (g, e) => {
      const K = e.K, p = g.player;
      if (e.atk > 0) e.atk--;
      if (e.cd > 0) e.cd--;
      const en = r41Tgt(g, e, K.seek || 760);
      let tx, tz;
      if (en) {
        const dxE = en.x - e.x;
        if (Math.abs(dxE) > 14) r41Face(g, e, dxE > 0 ? 1 : -1);
        tx = en.x - e.face * K.reach;
        tz = en.z + e.side * 0.35;
      } else {
        tx = p.x - 90 - e.slot * 34;
        tz = clamp(p.z + e.side, 356, 480);
        if (Math.abs(tx - e.x) > 700) e.x = tx + (e.x < tx ? -640 : 640); // 멀리 떨어지면 곧 따라붙는다
      }
      const dx = clamp(tx - e.x, -K.spd, K.spd), dz = clamp(tz - e.z, -1.6, 1.6);
      const busy = e.atk > 0;
      if (!busy) { e.x = clamp(e.x + dx, 40, WORLD_WIDTH - 40); e.z = clamp(e.z + dz, 352, 484); }
      const moving = !busy && Math.abs(dx) > 0.6;
      e.mv = moving ? e.mv + 1 : 0;
      if (!en && moving && Math.abs(tx - e.x) > 14) r41Face(g, e, dx > 0 ? 1 : -1);
      if (en && e.cd <= 0 && Math.abs(en.x - e.x) < K.reach + 26 && Math.abs(en.z - e.z) < 32) {
        const boss = en === g.boss;
        r40AllyStrike(g, en, boss ? K.bossK || 0.0025 : K.k);
        e.cd = K.cd + e.slot * 2;
        e.atk = 12;
        r41AlLog(g).strikes++;
        if (e.kind41 === "gyeon") { r41Claw(g, e.x + e.face * 70, e.z, e.face, false); g.r41eyes = { x: e.x + e.face * 24, y: e.z - 150, t0: performance.now(), ms: 420, pal: R41_PAL.maengho, dir: e.face }; }
        return "hit";
      }
      return busy ? "atk" : moving ? "mv" : "idle";
    };
    // 우금치 농민군: 왼쪽에서 달려 올라(run ↔ run2) 죽창을 내지른다(atk — 새 자세가 없으면 run 을 앞으로 내밀어). 몸은 앞으로 기운다
    const r41NongStep = (g, e) => {
      const K = e.K;
      if (e.atk > 0) e.atk--;
      if (e.cd > 0) e.cd--;
      if (e.cheer > 0) { // 싸움이 끝났다 — 만세 뒤 물러난다
        e.cheer--;
        e.pose = "idle";
        e.rot = 0;
        e.dx41 = 0;
        e.lift = Math.abs(Math.sin((g.tick + e.slot * 7) * 0.22)) * 8;
        if (e.cheer === 0) e.leave = true;
        return;
      }
      const en = r41Tgt(g, e, 1100);
      let tx, tz;
      if (en) {
        const dxE = en.x - e.x;
        if (Math.abs(dxE) > 14) r41Face(g, e, dxE > 0 ? 1 : -1);
        tx = en.x - e.face * K.reach;
        tz = en.z + e.side * 0.4;
      } else {
        tx = g.cameraX + 220 + e.slot * 64;
        tz = clamp(400 + e.side * 2, 356, 480);
        if (Math.abs(tx - e.x) > 14) r41Face(g, e, tx > e.x ? 1 : -1);
      }
      const dx = clamp(tx - e.x, -K.spd, K.spd), dz = clamp(tz - e.z, -1.8, 1.8);
      const thrust = e.atk > 0;
      if (!thrust) { e.x = clamp(e.x + dx, 40, WORLD_WIDTH - 40); e.z = clamp(e.z + dz, 352, 484); }
      const moving = !thrust && Math.abs(dx) > 0.6;
      e.mv = moving ? e.mv + 1 : 0;
      if (en && e.cd <= 0 && Math.abs(en.x - e.x) < K.reach + 26 && Math.abs(en.z - e.z) < 32) {
        r40AllyStrike(g, en, en === g.boss ? 0.0012 : K.k);
        e.cd = K.cd + e.slot * 3;
        e.atk = 12;
        r41AlLog(g).strikes++;
      }
      if (e.atk > 0) { e.pose = r41HasPose(e, "atk") ? "atk" : "run"; e.dx41 = 10 * Math.sin(Math.PI * (1 - e.atk / 12)); e.rot = 0.16; e.lift = 0; }
      else if (moving) { e.pose = (e.mv >> 3 & 1) && r41HasPose(e, "run2") ? "run2" : "run"; e.dx41 = 0; e.rot = 0.1; e.lift = Math.abs(Math.sin(e.mv * 0.5)) * 2.6; }
      else { e.pose = "idle"; e.dx41 = 0; e.rot = 0; e.lift = 0; }
    };
    // 견훤 귀부(935): 싸우지 않고 주인공 뒤를 따른다
    const r41EscortStep = (g, e) => {
      const p = g.player, P = e.K.P;
      const tx = p.x - 84 * (p.facing || 1), tz = clamp(p.z + 18, 356, 480);
      if (Math.abs(tx - e.x) > 760) e.x = tx + (e.x < tx ? -700 : 700);
      const dx = clamp(tx - e.x, -3.3, 3.3), dz = clamp(tz - e.z, -1.6, 1.6);
      e.x = clamp(e.x + dx, 40, WORLD_WIDTH - 40);
      e.z = clamp(e.z + dz, 352, 484);
      const moving = Math.abs(dx) > 0.6;
      e.mv = moving ? e.mv + 1 : 0;
      if (moving && Math.abs(tx - e.x) > 14) e.face = dx > 0 ? 1 : -1;
      e.pose = moving && (e.mv >> 3 & 1) ? P.walk : P.idle;
      e.lift = moving ? Math.abs(Math.sin(e.mv * 0.4)) * 1.8 : 0;
    };
    // r40TickP6 의 조연 목록 순회에서 불린다(true = 이 조연은 처리 끝)
    const r41AllyTick = (g, e, L, i) => {
      if (e.inv > 0) e.inv--;
      if (e.kb) { e.x = clamp(e.x + e.kb, 40, WORLD_WIDTH - 40); e.kb *= 0.78; if (Math.abs(e.kb) < 0.4) e.kb = 0; }
      const P = e.K.P;
      if (e.leave) { // 구역이 끝났다 — 왼쪽으로 물러나며 옅어진다
        e.x -= 3.2;
        e.face = -1;
        e.rot = 0;
        e.dx41 = 0;
        e.pose = (e.t >> 3 & 1) ? P.walk : P.idle;
        e.a -= 0.022;
        if (e.a <= 0) L.splice(i, 1);
        return true;
      }
      if (e.hurt > 0) { e.hurt--; e.pose = P.hit; e.rot = -0.12 * Math.min(1, e.hurt / 8); e.dx41 = 0; e.mv = 0; e.lift = 0; return true; }
      e.rot = 0;
      if (e.hold > 0) { e.hold--; e.pose = e.holdPose || P.idle; return true; }
      if (e.kind41 === "nong") { r41NongStep(g, e); return true; }
      if (e.esc) { r41EscortStep(g, e); return true; }
      const r = r41Step(g, e);
      e.pose = r === "hit" || r === "atk" ? P.atk : r === "mv" && (e.mv >> 3 & 1) ? P.walk : P.idle;
      e.lift = r === "mv" ? Math.abs(Math.sin(e.mv * 0.45)) * 2 : 0;
      return true;
    };
    // 적 · 보스의 예고 공격(가르기 · 찌르기 · 포격)이 터지는 순간 — 범위 안의 아군도 맞는다
    const r41TeleAllies = (g, tl, o, inside) => {
      const X = g.r41x;
      if (!X || !X.allyN) return;
      const L = g.r40ents;
      const heavy = o === g.boss || !!o.isMidBoss || tl.act === "blast";
      const ox = tl.shape === "circle" ? tl.x : o.x;
      for (let i = 0; i < L.length; i++) {
        const e = L[i];
        if (!e.r41 || e.role === "down" || e.inv > 0 || !inside(tl, e)) continue;
        r41AllyHurt(g, e, heavy ? 2 : 1, e.x >= ox ? 1 : -1, "melee");
      }
    };
    // 적의 표적 고르기 — 잡몹의 일부(X.aggro)는 가까운 아군을 노린다. 기관포 진지는 X.aggroMg. 중간보스 · 돌격 중인 적은 늘 주인공
    const r41PickAlly = (g, en) => {
      const X = g.r41x, L = g.r40ents;
      const U = en.unit ? UNIT_SPECS[en.unit] : null;
      const mg = !!U && U.tactic === "mg";
      if (Math.random() > (mg ? X.aggroMg : X.aggro)) return null;
      let best = null, bd = mg ? 900 : 520;
      for (let i = 0; i < L.length; i++) {
        const e = L[i];
        if (!e.r41 || e.role === "down" || e.leave || e.x < g.cameraX - 20 || e.x > g.cameraX + VIEW_W + 20) continue;
        const d = Math.abs(e.x - en.x) + Math.abs(e.z - en.z) * 1.5;
        if (d < bd) { bd = d; best = e; }
      }
      return best;
    };
    const r41Target = (g, en, p) => {
      const X = g.r41x;
      if (!X || !X.allyN || en.isMidBoss || en.charge) { if (en._r41t) en._r41t = null; return p; }
      if (g.tick >= (en._r41tT || 0)) {
        en._r41tT = g.tick + 36 + (Math.floor((en.id || 0) * 97) % 13);
        en._r41t = r41PickAlly(g, en);
      }
      const t = en._r41t;
      if (!t || !t.r41 || t.role === "down" || t.leave) { en._r41t = null; return p; }
      return t;
    };
    // ── 김좌진(청산리 · 간도): 능동형 사령관 — 사격 거리를 지키며 적 · 보스를 쏘고, 6초마다 point 자세로 측면 일제사격을 부른다
    const r41KjjVolley = (g, e, J) => {
      J.volleys++;
      const p = g.player;
      const side = J.volleys % 2 ? -1 : 1;
      const x0 = side < 0 ? g.cameraX + 30 : g.cameraX + VIEW_W - 30;
      let n = 0;
      for (let i = 0; i < g.enemies.length && n < 7; i++) {
        const en = g.enemies[i];
        if (en.state === "DYING" || en.state === "SPAWN" || Math.abs(en.x - p.x) > VIEW_W) continue;
        n++;
        const k = n;
        addTimer(k * 3, () => {
          if (en.state === "DYING") return;
          r41Tracer(x0, 286 + (k % 4) * 9, en.x, en.z - 50, "#fef3c7", 3, 150);
          r40AllyStrike(gameRef.current, en, 0.22);
          en.hitStun = Math.max(en.hitStun || 0, 40);
          spawnSparks(en.x, en.z, 50, 3, -side);
        });
      }
      const b = g.boss;
      if (g.bossActive && b && !b.dying) {
        n++;
        addTimer(4, () => {
          const gg = gameRef.current, bb = gg.boss;
          if (!bb || bb.dying) return;
          r41Tracer(x0, 296, bb.x, bb.z - 90, "#fef3c7", 4, 170);
          if (r40AllyStrike(gg, bb, 0.012)) J.bossVolley++;
        });
      }
      J.volleyHits += n;
      sfx("gunRifle", { v: 0.85 });
      addTimer(5, () => sfx("gunRifle", { v: 0.7 }));
      g.r41volleyFx = { t0: performance.now(), ms: 460, side, x0 };
      if (J.volleys === 1 || J.volleys % 2 === 0) addDamagePopup(p.x, p.z, p.y + 150, "북로군정서 일제사격!", true, "측면 능선 · " + n + "곳 명중", 0, "#a7f3d0");
    };
    const r41Kjj = (g, e) => {
      const J = g.r41kjj || (g.r41kjj = { ticks: 0, fight: 0, idle: 0, aim: 0, shots: 0, bossShots: 0, volleys: 0, volleyHits: 0, bossVolley: 0, vt: 200 });
      const p = g.player;
      J.ticks++;
      if (e.inv > 0) e.inv--;
      if (e.kb) { e.x = clamp(e.x + e.kb, 40, WORLD_WIDTH - 40); e.kb *= 0.78; if (Math.abs(e.kb) < 0.4) e.kb = 0; }
      if (e.hurt > 0) { e.hurt--; e.pose = "idle"; e.rot = -0.1; e.dx41 = 0; return; }
      e.rot = 0;
      if (e.hold > 0) {
        e.hold--;
        e.pose = "point";
        e.dx41 = 0;
        if (e.volleyAt && e.hold === e.volleyAt) { e.volleyAt = 0; r41KjjVolley(g, e, J); }
        return;
      }
      if (e.cd > 0) e.cd--;
      if (e.atk > 0) e.atk--;
      const en = r40Near(g, e.x, e.z, 900);
      const fight = !!en && g.zoneState === "LOCKED";
      if (fight) J.fight++;
      if (fight && --J.vt <= 0) { // 6초마다 지휘
        J.vt = 360;
        e.hold = 46;
        e.volleyAt = 22;
        e.pose = "point";
        e.face = en.x >= e.x ? 1 : -1;
        r40Say(e, J.volleys % 2 ? "기관총 중대, 사격 개시!" : "북로군정서 — 측면에서 쏴라!", 110);
        return;
      }
      let tx, tz;
      if (en) {
        const dxE = en.x - e.x, ad = Math.abs(dxE);
        if (ad > 14) e.face = dxE > 0 ? 1 : -1;
        tx = ad > 300 ? en.x - e.face * 240 : ad < 120 ? en.x - e.face * 180 : e.x; // 사격 거리 120~300 을 지킨다(붙지도, 멀어지지도 않는다)
        tz = en.z + (e.side || -18) * 0.4;
      } else {
        tx = p.x - 120;
        tz = clamp(p.z - 22, 356, 480);
        if (Math.abs(tx - e.x) > 700) e.x = tx + (e.x < tx ? -640 : 640);
      }
      const dx = clamp(tx - e.x, -3.2, 3.2), dz = clamp(tz - e.z, -1.6, 1.6);
      const busy = e.atk > 0;
      if (!busy) { e.x = clamp(e.x + dx, 40, WORLD_WIDTH - 40); e.z = clamp(e.z + dz, 352, 484); }
      const moving = !busy && (Math.abs(dx) > 0.6 || Math.abs(dz) > 0.8);
      e.mv = moving ? e.mv + 1 : 0;
      if (!en && Math.abs(dx) > 0.6) e.face = dx > 0 ? 1 : -1;
      const aim = !!en && Math.abs(en.x - e.x) < 640 && Math.abs(en.z - e.z) < 46;
      if (aim && e.cd <= 0) {
        const boss = en === g.boss;
        if (r40AllyStrike(g, en, boss ? 0.004 : 0.11) && boss) J.bossShots++;
        r41Tracer(e.x + e.face * 34, e.z - 78, en.x, en.z - (en.y || 0) - 56, "#fde68a", 3, 110);
        r40Fx("r40_muzzle_tracer", e.x + e.face * 40, e.z, 80, 0.5, 6, 0, e.face, 1);
        sfx("gunRifle", { v: 0.4 });
        e.cd = 38;
        e.atk = 10;
        J.shots++;
      }
      e.pose = e.atk > 0 || aim ? "atk1" : "idle";
      e.dx41 = e.atk > 0 ? -3 * (e.atk / 10) : 0;
      e.lift = e.mv ? Math.abs(Math.sin(e.mv * 0.45)) * 2.2 : 0;
      if (fight) { if (aim) J.aim++; else if (!e.mv) J.idle++; }
    };
    // ── 이름 있는 정예(예약 원화 스킨이 MANIFEST 에 오면 그 그림으로 — 그 전에는 병종 원화를 키워서)
    const r41SpawnNamed = (g, unit, name, skin, scale, hpK) => {
      const L = r38SpawnBase(g);
      spawnEnemyAt(L + VIEW_W + 70, 420, { unit, flank: 1 });
      const en = g.enemies[g.enemies.length - 1];
      if (!en) return null;
      en.r41name = name;
      en._r41skin = skin;
      en.mobScale = scale;
      en.maxHp = Math.round(en.maxHp * hpK);
      en.hp = en.maxHp;
      en.heavy = true;
      en.dmgMult = (en.r41d0 || 1) * 0.8;
      return en;
    };
    const R41_BOSS_LINES = {
      7: "📜 왜군 총대장 우키타 히데이에 — 1593년 행주에서 권율 장군에게 크게 패한 장수예요. 7년 전쟁의 마지막 싸움이에요!",
      11: "📜 청의 선봉장 용골대예요. 남한산성을 에워싼 기마대 — 물러설 곳이 없어요!",
      12: "📜 1871년 광성보 — 미군 상륙 부대가 몰려와요. 어재연 장군, 수자기 아래에서 끝까지 싸워요!"
    };
    // ── 스테이지가 바뀔 때
    const r41StageSetup = (g, st) => {
      g.r41x = { st, allyN: 0, aggro: st === 7 ? 0.5 : 0.3, aggroMg: st === 8 ? 0.8 : 0.3, siege: null, quiet: -1, escort: null, gyeon: null, tiger: null, hwacha: null, jinpo: null, byeol: null, cheoin: false, ming: null, wind: false, yong: false, aesul: false, eoj: false, suj: false, arrow: false, claws: 0 };
      g.r41al = null;
      r41AlLog(g);
      g.r41nong = null;
      g.r41bud = null;
      g.r41kjj = null;
      g.r41sweep = null;
      g.r41volleyFx = null;
      r41RelicText(st);
      const S = R39_STAGES[st];
      if (st === 12 && S) eraObjOf().heroTitle = S.over.heroTitle; // 2부를 다시 시작하면 양헌수부터
      if (st === 11 && g.bgAct2) { // 호란(정묘 1627 · 병자 1636)은 처음부터 겨울 — 설원 배경 · 눈
        bgRef.current = g.bgAct2;
        g.eraAct = 2;
        g.weatherMotes = makeMotes({ ...eraObjOf(), weatherType: "WINTER_SNOW" });
      }
    };
    // ── 구역 돌입
    const r41OnEngageP3 = (g, st, zi) => {
      const X = g.r41x, p = g.player;
      if (!X) return;
      const L0 = g.cameraX;
      if (st === 7 && zi === 0 && !X.siege) { // 부산진 · 동래성 — 60초 절망의 수성전
        X.siege = { phase: "run", t: 0, max: 3600, wave: 0, sent: 8 };
        for (let i = 0; i < 8; i++) r41Ally(g, "uib", p.x - 40 + (i % 4) * 74 + (i > 3 ? 34 : 0), 362 + (i * 41) % 118);
        sfx("warHorn", { v: 0.9, r: 0.85 });
        addTimer(30, () => setPlayerBubble("⚠️ 60초를 버텨라 — 왜군 선봉이 동래성을 에워쌌다!", 190));
        addTimer(170, () => setCompanionBubble("📜 1592년 4월 — 동래 부사 송상현은 '싸워서 죽기는 쉬워도 길을 빌려주기는 어렵다'며 군민과 함께 끝까지 싸웠어요.", 270));
      }
      if (st === 7 && zi === 1 && !X.ming) { // 평양성 탈환 — 조선 · 명 연합군
        X.ming = { cd: 420, sent: 8 };
        for (let i = 0; i < 5; i++) r41Ally(g, "ming", L0 - 30 - i * 44, 366 + (i * 43) % 112, i ? { name: null } : null);
        for (let i = 0; i < 3; i++) r41Ally(g, "uib", L0 - 60 - i * 50, 380 + (i * 37) % 96);
        addTimer(40, () => addDamagePopup(gameRef.current.player.x, gameRef.current.player.z, gameRef.current.player.y + 150, "조선 · 명 연합군!", true, "원군과 함께 평양성 성문을 넘어라", 0, "#fde047"));
        addTimer(130, () => setCompanionBubble("📜 1593년 1월 — 조선군과 이여송이 이끈 명나라 원군이 평양성을 되찾았어요. 왜군은 한양으로 물러났지요.", 250));
      }
      if (st === 7 && zi === 2 && !X.hwacha) X.hwacha = { cd: 320, n: 0, hits: 0 }; // 행주대첩 — 신기전 화차
      if (st === 5 && zi === 1 && !X.aesul) { // 고창 — 후백제 장수 애술의 기병대가 앞장선다(견훤은 웨이브 뒤의 중간보스)
        X.aesul = true;
        addTimer(70, () => {
          const gg = gameRef.current;
          if (R39_CUR_STAGE !== 5 || gg.zoneIdx !== 1 || gg.zoneState !== "LOCKED") return;
          const en = r41SpawnNamed(gg, "JURCHEN_CAV", "후백제 장수 애술", "r41:aesul", 1.24, 7);
          if (en && gg.r41x) gg.r41x.aesulEnt = en;
          setPlayerBubble("⚠️ 후백제 장수 애술의 기병대! 고창 벌판을 가른다", 150);
        });
      }
      if (st === 5 && zi === 2 && !X.escort) { // 935 견훤 귀부 — 금산사를 빠져나온 견훤을 지킨다
        const e = r41Ally(g, "gyeon", p.x - 110, p.z + 20, { esc: true, name: "견훤(귀부)", hold: 50 });
        r40Say(e, "신검 이놈… 고려로 가자!", 170);
        X.escort = { ent: e, hits: 0, done: false };
        X.aggro = 0.45;
        addTimer(40, () => setPlayerBubble("🛡 금산사를 빠져나온 견훤을 지켜라 — 신검의 추격대가 온다!", 190));
      }
      if (st === 5 && zi === 3 && !X.gyeon) { // 936 일리천 — 견훤이 고려군 앞에 선다(호랑이 기운)
        let e = X.escort && X.escort.ent;
        if (!e || !e.r41 || !(g.r40ents || []).includes(e)) e = r41Ally(g, "gyeon", p.x - 120, p.z + 20, null);
        e.esc = false;
        e.leave = false;
        e.a = 1;
        e.aura = true;
        e.name = "견훤(상보)";
        e.hold = 60;
        r40Say(e, "신검아 — 아비가 왔다!", 180);
        X.gyeon = e;
        X.aggro = 0.2;
        addTimer(80, () => {
          const gg = gameRef.current;
          for (let i = 0; i < gg.enemies.length; i++) if (gg.enemies[i].state !== "DYING" && !gg.enemies[i].isMidBoss) gg.enemies[i].hitStun = Math.max(gg.enemies[i].hitStun || 0, 90);
          addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 150, "견훤이 고려군 앞에 섰다!", true, "후백제 군사들이 창을 내려놓는다 — 적 전체 경직", 0, "#fdba74");
          sfx("bossRoar", { v: 0.7, r: 0.8 });
        });
      }
      if (st === 6 && zi === 1 && !X.byeol) X.byeol = { cd: 280, n: 0, hits: 0 }; // 윤관의 별무반 — 신기군 돌격
      if (st === 6 && zi === 2 && !X.cheoin) { // 처인성 — 김윤후와 백성들
        X.cheoin = true;
        for (let i = 0; i < 4; i++) r41Ally(g, "uib", L0 - 30 - i * 46, 368 + (i * 43) % 108, i ? null : { name: "처인성의 백성" });
        addTimer(50, () => setCompanionBubble("📜 1232년 처인성 — 승려 김윤후와 부곡의 백성들이 힘을 합쳐 몽골군에 맞섰어요. 부처님의 가호가 함께해요!", 250));
      }
      if (st === 6 && zi === 3 && !X.jinpo) X.jinpo = { cd: 320, n: 0, hits: 0 }; // 진포 — 최무선의 화포
      if (st === 11 && zi === 1 && !X.yong) { // 용골산성 — 정봉수와 의병
        X.yong = true;
        for (let i = 0; i < 4; i++) r41Ally(g, "uib", L0 - 30 - i * 46, 368 + (i * 43) % 108, i ? null : { name: "의병장 정봉수" });
        addTimer(50, () => setCompanionBubble("📜 1627년 정묘호란 — 정봉수와 의병들은 용골산성에서 후금군을 끝까지 막아 냈어요.", 240));
      }
    };
    const r41BossSpawned = (g, b, st) => {
      const X = g.r41x;
      if (!X) return;
      if (st === 5 && X.gyeon && X.gyeon.r41) { X.gyeon.hold = 50; r40Say(X.gyeon, "저 아이의 군사는 내가 안다 — 함께 가자!", 180); }
      if (R41_BOSS_LINES[st]) addTimer(150, () => setCompanionBubble(R41_BOSS_LINES[st], 250));
    };
    // ── 구역 클리어 직후(zi = 방금 올라간 번호). true = 컷신을 틀었다(끝나면 offer 를 부른다)
    const r41OnZoneClear = (g, st, zi, offer) => {
      const X = g.r41x;
      const L = g.r40ents || [];
      for (let i = 0; i < L.length; i++) { const e = L[i]; if (e.r41 && e.role === "a41" && e.kind41 !== "gyeon" && !e.cheer) e.leave = true; }
      if (!X) return false;
      if (st === 5 && zi === 2 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("gochang", offer)); return true; }
      if (st === 5 && zi === 3) {
        const E = X.escort;
        if (E && !E.done) {
          E.done = true;
          if (E.hits <= 4) { g.stats.score += 5000; addDamagePopup(g.player.x, g.player.z, g.player.y + 150, "무사 호위!", true, "+5,000 · 견훤이 고려에 닿았다", 0, "#fde047"); }
        }
        if (r40CineOk(g)) { addTimer(40, () => r40PlayCine("gwibu", offer)); return true; }
      }
      return false;
    };
    const r41ClearText = (g) => { const X = g.r41x; if (X && X.quiet === g.zoneIdx) { X.quiet = -1; return "동래성이 무너졌다…"; } return "ZONE CLEAR!"; };
    // ── 구역을 닫지 않고 붙잡는다(60초 수성전 · 절망 컷신이 끝날 때까지)
    const r41HoldZone = (g) => {
      const X = g.r41x, S = X && X.siege;
      if (!S || R39_CUR_STAGE !== 7 || g.zoneIdx !== 0) return false;
      if (S.phase === "run") { if (!g.waves.length) g.waves.push(9); return true; }
      return S.phase === "cine";
    };
    // ── 천문령(698): 고갯길 매복 — 통나무와 불화살
    const r41Cheonmun = (g, sg) => {
      sg.used = true;
      sg.volley = 60;
      sfx("warHorn", { v: 0.8, r: 1.1 });
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 150, "천문령 매복!", true, "고갯마루의 통나무와 불화살", 0, "#fdba74");
      g.r41pool = { x: g.cameraX + VIEW_W / 2, z: 420, t0: performance.now(), ms: 1300, r: 520, pal: R41_PAL.jujak };
      for (let k = 0; k < 3; k++) addTimer(k * 12, () => {
        const gg = gameRef.current;
        sfx("bombBlast", { v: 0.55 });
        addTrauma(0.3);
        for (let i = 0; i < gg.enemies.length; i++) {
          const en = gg.enemies[i];
          if (en.state === "DYING" || en.state === "SPAWN" || Math.abs(en.x - gg.player.x) > VIEW_W) continue;
          applyDamageToEnemy(en, 0.9, 6, 5, 1, true, en.x >= gg.player.x ? 1 : -1);
          en.hitStun = Math.max(en.hitStun || 0, 70);
          if (gg.r40sig) gg.r40sig.hits++;
          if (k === 0) explode(en.x, en.z, 26, 1.1, "#ff4d1a");
        }
        r41Embers(gg.cameraX + VIEW_W * (0.25 + 0.25 * k), 420, 16, "#ff9e2c", 1.4);
      });
      addTimer(60, () => setCompanionBubble("📜 698년 천문령 — 대조영은 험한 고갯길에 군사를 숨겼다가 당나라 추격군을 크게 물리쳤어요. 그리고 동모산에 나라를 세웠지요.", 260));
    };
    // ── 동래성 60초가 끝났다: 화면이 어두워지고 절망 3컷(파천 · 방화 · 만행) → 구역은 그 뒤에 닫힌다
    const r41SiegeEnd = (g, X, S) => {
      S.phase = "cine";
      const A = r41AlLog(g);
      (g.r41siegeLog || (g.r41siegeLog = [])).push({ tick: g.tick, t: S.t, falls: A.falls, hits: A.hits, ko: g.stats.ko || 0, alive: g.enemies.length, maxAlive: g.maxAlive || 0 });
      g.waves = [];
      g.spawnQ = [];
      g.waveSpawnCd = 0;
      for (let i = 0; i < g.enemies.length; i++) { const en = g.enemies[i]; if (en.state !== "DYING") { en.state = "DYING"; en.stateTimer = 20; en.hp = 0; } } // 어둠 속으로(격파 수에는 넣지 않는다)
      if (g.mobShots) g.mobShots.length = 0;
      if (g.mobTele) g.mobTele.length = 0;
      const L = g.r40ents || [];
      for (let i = 0; i < L.length; i++) if (L[i].r41 && L[i].role === "a41") r41AllyFall(g, L[i], "siege");
      X.quiet = 1;
      g.flashAlpha = 1;
      g.flashColor = "#000000";
      g.letterboxTarget = 54;
      addTrauma(0.8);
      sfx("megaCrash", { v: 0.9 });
      g.player.invincibleTimer = Math.max(g.player.invincibleTimer || 0, 90);
      addTimer(26, () => {
        const gg = gameRef.current;
        const done = () => {
          const g2 = gameRef.current;
          const S2 = g2.r41x && g2.r41x.siege;
          if (S2) S2.phase = "done";
          g2.letterboxTarget = 0;
          const L2 = g2.r40ents || [];
          for (let i = 0; i < L2.length; i++) if (L2[i].role === "down" && L2[i].r41was) L2[i].keep = 0;
        };
        if (r40CineOk(gg) && syncRef.current.gameState === "PLAYING") r40PlayCine("imjin_despair", done);
        else done();
      });
    };
    // ── 행주대첩: 신기전 화차 일제 발사(화면을 가르는 불화살)
    const r41Hwacha = (g, H) => {
      H.n++;
      const p = g.player;
      const x0 = g.cameraX + 40;
      addDamagePopup(p.x, p.z, p.y + 150, "신기전 화차 발사!", true, "행주산성의 화차 — 화면을 가르는 불화살", 0, "#fdba74");
      sfx("throw");
      for (let k = 0; k < 10; k++) addTimer(k * 3, () => {
        const z = 360 + (k * 53) % 120;
        r40Fx("r40_singijeon_rocket", x0, z, 60 + (k % 3) * 14, 0.5, 26, 0, 1, 0, 0.5, 26, 0);
        r41Tracer(x0, z - 62, x0 + VIEW_W * 0.9, z - 62 + (k % 2 ? 8 : -8), "#fdba74", 3, 240);
        if (k % 2 === 0) sfx("shot", { v: 0.35 });
      });
      addTimer(14, () => {
        const gg = gameRef.current;
        H.hits += r41Aoe(gg, gg.cameraX + VIEW_W / 2, 420, VIEW_W / 2, 80, 0.75, 7, 6, 1);
        r41Embers(gg.cameraX + VIEW_W * 0.6, 420, 20, "#fb923c", 1.3);
        addTrauma(0.3);
      });
    };
    // ── 진포(1380): 최무선의 화포 — 적이 몰린 곳 세 군데에 포격
    const r41Jinpo = (g, J) => {
      J.n++;
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 150, "최무선의 화포!", true, "진포 — 화통도감의 화약 무기", 0, "#fdba74");
      sfx("bombBlast", { v: 0.7, r: 0.9 });
      const T = [];
      for (let i = 0; i < g.enemies.length && T.length < 3; i++) { const en = g.enemies[i]; if (en.state !== "DYING" && en.state !== "SPAWN" && Math.abs(en.x - p.x) < VIEW_W && Math.abs(en.x - p.x) > 90) T.push([en.x, en.z]); }
      const b = g.boss;
      if (g.bossActive && b && !b.dying && T.length < 3) T.push([b.x, b.z]);
      while (T.length < 3) T.push([g.cameraX + 200 + T.length * 260, 380 + T.length * 36]);
      for (let k = 0; k < 3; k++) addTimer(12 + k * 8, () => {
        const gg = gameRef.current;
        const x = T[k][0], z = T[k][1];
        explode(x, z, 40, 1.8, "#fb923c");
        r40Fx("r40_bomb_explosion", x, z, 40, 0.7, 20, 0, 1, 0, 1.1);
        J.hits += r41Aoe(gg, x, z, 110, 80, 0.8, 9, 9, 1);
        addTrauma(0.25);
        sfx("bombBlast", { v: 0.6 });
      });
    };
    // ── 스테이지별 매 틱
    const r41Tick7 = (g, X) => {
      const S = X.siege;
      if (S && S.phase === "run" && g.zoneIdx === 0 && g.zoneState === "LOCKED") {
        S.t++;
        if (g.waves.length < 2) g.waves.push(9 + S.wave++ % 4); // 끝없이 몰려온다(동시 25~30)
        if (S.t < S.max - 720 && S.t % 300 === 150 && X.allyN < 6 && S.sent < 20) { // 성 안의 군민이 달려 나온다
          for (let i = 0; i < 3; i++) r41Ally(g, "uib", g.cameraX - 30 - i * 40, 366 + (i * 53 + S.t) % 110);
          S.sent += 3;
        }
        if (S.t === 1500) setPlayerBubble("⚠️ 성벽이 흔들린다 — 왜군의 조총이 비처럼 쏟아진다!", 170);
        if (S.t === 2400) { addTrauma(0.6); sfx("megaCrash", { v: 0.6 }); setPlayerBubble("⚠️ 남문이 무너졌다! 그래도 물러서지 않는다 —", 170); }
        if (S.t === 3240) { g.letterboxTarget = 40; setCompanionBubble("…더는 버틸 수 없어요. 동래성이 무너지고 있어요…", 200); }
        if (S.t >= S.max) r41SiegeEnd(g, X, S);
      }
      const M = X.ming;
      if (M && g.zoneIdx === 1 && g.zoneState === "LOCKED" && --M.cd <= 0) { // 명 원군의 증원
        M.cd = 480;
        if (X.allyN < 5 && M.sent < 18) { for (let i = 0; i < 3; i++) r41Ally(g, i === 2 ? "uib" : "ming", g.cameraX - 30 - i * 42, 370 + (i * 47 + M.sent * 11) % 104, { name: null }); M.sent += 3; }
      }
      const H = X.hwacha;
      if (H && g.zoneIdx === 2 && g.zoneState === "LOCKED" && --H.cd <= 0) { H.cd = 540; r41Hwacha(g, H); }
    };
    const r41Tick5 = (g, X) => {
      if (g.zoneIdx === 1 && g.zoneState === "LOCKED") { // 고창의 맹호 견훤(2막 중간보스) — 공격이 터질 때마다 세 줄 발톱 + 충격파
        for (let i = 0; i < g.enemies.length; i++) {
          const en = g.enemies[i];
          if (!en.isMidBoss || en.state === "DYING") continue;
          if (!en.r41tiger) { en.r41tiger = true; en._r41atk = 0; en.maxHp = Math.round(en.maxHp * 1.2); en.hp = en.maxHp; X.tiger = en; }
          if (en.atkAnim > 0 && !(en._r41atk > 0)) {
            const d = en.facing;
            r41Claw(g, en.x + d * 110, en.z, d, true);
            addShock(en.x + d * 110, en.z, R41_PAL.maengho.primary, 200, 18);
            spawnDust(en.x + d * 110, en.z, 8, 3.6);
            addTrauma(0.3);
            g.r41eyes = { x: en.x + d * 22, y: en.z - en.y - 150, t0: performance.now(), ms: 520, pal: R41_PAL.maengho, dir: d };
            X.tigerClaws = (X.tigerClaws || 0) + 1;
          }
          en._r41atk = en.atkAnim;
        }
      }
    };
    const r41Tick6 = (g, X) => {
      const p = g.player;
      if (g.r41bud && !g.buddhaFx && (g.r41bud.state === "DYING" || !g.enemies.includes(g.r41bud))) g.r41bud = null;
      if (g.zoneState !== "LOCKED") return;
      let mid = null;
      for (let i = 0; i < g.enemies.length; i++) if (g.enemies[i].isMidBoss && g.enemies[i].state !== "DYING") mid = g.enemies[i];
      if (g.zoneIdx === 0 && mid && !X.wind && mid.hp <= mid.maxHp * 0.55) { // 귀주대첩 — 바람이 바뀌었다
        X.wind = true;
        addDamagePopup(p.x, p.z, p.y + 150, "남풍이 분다!", true, "강감찬의 화살비 — 귀주대첩(1019)", 0, "#bae6fd");
        sfx("warHorn", { v: 0.8, r: 1.2 });
        for (let k = 0; k < 3; k++) addTimer(8 + k * 10, () => {
          const gg = gameRef.current;
          for (let q = 0; q < 6; q++) r41Tracer(gg.cameraX + 60 + q * 150 + k * 30, 250, gg.cameraX + 180 + q * 150 + k * 30, 400 + (q * 37) % 80, "#e0f2fe", 2, 200);
          X.windHits = (X.windHits || 0) + r41Aoe(gg, gg.cameraX + VIEW_W / 2, 420, VIEW_W / 2, 80, 0.5, 4, 4, 1);
          sfx("throw", { v: 0.5 });
        });
        addTimer(70, () => setCompanionBubble("📜 1019년 귀주 — 싸움이 한창일 때 바람이 남쪽에서 불어 고려군의 화살에 힘이 실렸어요. 강감찬 장군의 큰 승리였지요.", 250));
      }
      const B = X.byeol;
      if (B && g.zoneIdx === 1 && !g.r41sweep && --B.cd <= 0) { // 별무반 신기군(기병) 돌격
        B.cd = 600;
        B.n++;
        g.r41sweep = { kind: "byeol", x: g.cameraX - 80, v: 17, z: clamp(p.z, 372, 464), n: 0, src: B };
        addDamagePopup(p.x, p.z, p.y + 150, "별무반 신기군 돌격!", true, "윤관의 기병이 전장을 가른다", 0, "#bae6fd");
        sfx("dash");
        if (B.n === 1) addTimer(60, () => setCompanionBubble("📜 윤관의 별무반은 말을 탄 신기군, 걷는 신보군, 승려로 이뤄진 항마군으로 짜였어요. 기병이 강한 여진에 맞서려고 만든 부대예요.", 250));
      }
      if (g.zoneIdx === 2) { // 대몽 항쟁 — 부처님의 가호는 살리타이와 싸울 때만
        if (mid) {
          g.r41bud = mid;
          const had = !!mid.fortress;
          stepBuddhaBarrier(g, mid);
          if (!had && mid.fortress) { X.bud = (X.bud || 0) + 1; setCompanionBubble("⛩️ 몽골 철기의 방진! 피해가 95% 줄고 쓰러뜨릴 수 없어요 — 팔만대장경의 서원으로 부처님께 기원해요!", 210); }
          if (mid.fortressDone && !mid.fortress && !X.arrow && mid.hp <= mid.maxHp * 0.12) { // 처인성 — 김윤후의 화살
            X.arrow = true;
            r41Tracer(g.cameraX + 10, 300, mid.x, mid.z - 110, "#fef3c7", 4, 260);
            mid.hp = 0;
            addDamagePopup(mid.x, mid.z, 150, "김윤후의 화살!", true, "처인성 — 몽골 장수 살리타이 사살(1232)", 0, "#fde047");
            sfx("crit");
            addTrauma(0.5);
          }
        }
      }
      const J = X.jinpo;
      if (J && g.zoneIdx === 3 && --J.cd <= 0) { J.cd = g.bossActive ? 620 : 440; r41Jinpo(g, J); }
    };
    const r41Tick8 = (g, X) => { // 우금치 — 죽창 농민군의 소모 돌격(5~6명씩 5초마다 · 보스가 쓰러질 때까지)
      const N = g.r41nong;
      if (!N || N.over || g.zoneIdx !== 3 || g.zoneState !== "LOCKED") return;
      const L = g.r40ents || [];
      const b = g.boss;
      if (g.bossActive) N.bossSeen = true;
      if (N.bossSeen && (!b || b.dying)) {
        N.over = true;
        for (let i = 0; i < L.length; i++) if (L[i].r41 && L[i].kind41 === "nong") L[i].cheer = 110;
        return;
      }
      if (--N.t > 0) return;
      let live = 0;
      for (let i = 0; i < L.length; i++) if (L[i].r41 && L[i].kind41 === "nong") live++;
      if (live >= 12) { N.t = 60; return; }
      N.waves++;
      N.t = 300;
      const n = 5 + (N.waves & 1);
      const x0 = g.cameraX - 40;
      for (let i = 0; i < n; i++) {
        const e = r41Ally(g, "nong", x0 - i * 34, 360 + (i * 47 + N.waves * 29) % 120, { art: (i + N.waves) % 2 ? "st08_nongmin_b" : "st08_nongmin_a", hp: 2 + (i + N.waves) % 2, pose: "run" });
        if (i === 0) r40Say(e, N.waves % 2 ? "보국안민!" : "우금티 고개를 넘자!", 130);
      }
      N.sent = (N.sent || 0) + n;
      if (N.waves === 1 || N.waves % 3 === 0) addDamagePopup(g.player.x, g.player.z, g.player.y + 150, "보국안민!", true, "농민군 " + N.waves + "차 돌격", 0, "#a7f3d0");
      if (!(g.era >= 2 && r37WarCry(n))) sfx("warHorn", { v: 0.45, r: 1.2 });
    };
    const r41Tick12 = (g, X) => { // 양요 — 3 · 4구역의 주인공은 어재연 · 광성보의 수자기
      if (g.zoneIdx >= 2 && !X.eoj) {
        X.eoj = true;
        eraObjOf().heroTitle = "진무중군 어재연 (임시 원화: 홍범도)";
        g.flashAlpha = Math.max(g.flashAlpha, 0.4);
        g.flashColor = "#e2e8f0";
        addTimer(20, () => setPlayerBubble("🔫 1871년 신미양요 — 진무중군 어재연! 광성보를 지켜라", 200));
        (g.r41legLog || (g.r41legLog = [])).push({ hero2: true, tick: g.tick });
      }
      const b = g.boss;
      if (!X.suj && b && b.dying) {
        X.suj = true;
        const L = g.r40ents || [];
        for (let i = 0; i < L.length; i++) if (L[i].role === "sujagi") { L[i].role = "still"; L[i].pose = "fallen"; }
        addDamagePopup(g.player.x, g.player.z, g.player.y + 150, "광성보 함락…", true, "어재연 장군 전사 · 수자기 피탈(1871)", 0, "#fca5a5");
      }
    };
    // ── 매 PLAYING 틱: 아군 피격(총탄 · 돌격) + 스테이지 기믹
    const r41TickP3 = (g) => {
      const X = g.r41x;
      if (!X) return;
      const st = R39_CUR_STAGE, L = g.r40ents || [];
      let n = 0;
      for (let i = 0; i < L.length; i++) { const e = L[i]; if (e.r41 && e.role !== "down" && !e.leave) n++; }
      X.allyN = n;
      if (n) {
        const SH = g.mobShots;
        if (SH && SH.length) for (let i = SH.length - 1; i >= 0; i--) { // 총탄 · 화살이 아군을 맞힌다
          const s = SH[i];
          if (s.cannon) continue;
          const x0 = s.x - s.vx, z0 = s.z - s.vz, vv = s.vx * s.vx + s.vz * s.vz || 1;
          for (let k = 0; k < L.length; k++) {
            const e = L[k];
            if (!e.r41 || e.role === "down" || e.inv > 0) continue;
            const u = clamp(((e.x - x0) * s.vx + (e.z - z0) * s.vz) / vv, 0, 1);
            if (Math.abs(e.x - (x0 + s.vx * u)) < 18 && Math.abs(e.z - (z0 + s.vz * u)) < 15) {
              r41AllyHurt(g, e, 1, s.vx >= 0 ? 1 : -1, "shot");
              spawnSparks(e.x, e.z, s.y, 3, s.vx > 0 ? 1 : -1);
              SH.splice(i, 1);
              break;
            }
          }
        }
        for (let i = 0; i < g.enemies.length; i++) { // 기병 돌격 · 돌진 베기
          const en = g.enemies[i];
          if (!en.charge || en.state === "DYING") continue;
          for (let k = 0; k < L.length; k++) { const e = L[k]; if (e.r41 && e.role !== "down" && !(e.inv > 0) && Math.abs(e.x - en.x) < 62 && Math.abs(e.z - en.z) < 34) r41AllyHurt(g, e, en.isMidBoss ? 2 : 1, en.charge.dir, "charge"); }
        }
        const b = g.boss;
        if (g.bossActive && b && b.charge && !b.dying) for (let k = 0; k < L.length; k++) { const e = L[k]; if (e.r41 && e.role !== "down" && !(e.inv > 0) && Math.abs(e.x - b.x) < 84 && Math.abs(e.z - b.z) < 42) r41AllyHurt(g, e, 2, b.charge.dir || (e.x >= b.x ? 1 : -1), "charge"); }
      }
      const SW = g.r41sweep;
      if (SW) { // 신기군 돌격이 지나가는 줄
        SW.x += SW.v;
        for (let i = 0; i < g.enemies.length; i++) {
          const en = g.enemies[i];
          if (en.state === "DYING" || en.state === "SPAWN" || en._r41sw === SW || Math.abs(en.x - SW.x) > 70 || Math.abs(en.z - SW.z) > 64) continue;
          en._r41sw = SW;
          applyDamageToEnemy(en, 0.9, 12, 6, 1, true, 1);
          SW.n++;
          if (SW.src) SW.src.hits++;
        }
        if ((g.tick & 3) === 0) spawnDust(SW.x - 40, SW.z, 2, 3);
        if (SW.x > g.cameraX + VIEW_W + 120) g.r41sweep = null;
      }
      if (st === 7) r41Tick7(g, X);
      else if (st === 5) r41Tick5(g, X);
      else if (st === 6) r41Tick6(g, X);
      else if (st === 8) r41Tick8(g, X);
      else if (st === 12) r41Tick12(g, X);
    };
