    // ═══════════ [R41 P5] P5-D 피드백 외과 패치(App 범위) ═══════════
    // ── 척준경 = 도깨비 · 귀신 무장의 소리: 용 포효 대신 낮게 끓는 짐승 울음(+ 필살은 먼 천둥)
    const r41CheokRoar = (ult) => { sfx("beastGroan", { v: ult ? 1.25 : 0.8, r: ult ? 0.6 : 0.74 }); if (ult) sfx("thunder2", { v: 0.55, r: 0.72 }); };

    // ── ST.5 1막 공산 전투: 포위 물결(양쪽에서 기병 한 쌍 + 방패 정예) · 신숭겸의 후위 호위
    const r41Gs = (g) => g.r41gs && g.r41gs.st === R39_CUR_STAGE ? g.r41gs : (g.r41gs = { st: R39_CUR_STAGE, t0: -1, next: 0, rings: 0, spawned: 0, blocks: 0, lines: [], log: [] });
    const r41GsSpawn = (g, x, z, unit) => {
      const n0 = g.enemies.length;
      spawnEnemyAt(x, clamp(z, 356, 480), { unit, keepPos: true });
      const en = g.enemies.length > n0 ? g.enemies[g.enemies.length - 1] : null;
      if (en) { r41TuneMob(g, en); r41Gs(g).spawned++; } // 웨이브와 같은 길(무쌍 수치 + 구역 압박)
      return en;
    };
    const r41GongsanTick = (g) => {
      const C = R41_GONGSAN;
      if (R39_CUR_STAGE !== C.stage || g.zoneIdx !== C.zone || g.zoneState !== "LOCKED" || g.bossActive || !r41Press()) return;
      const S = r41Gs(g), R = C.ring;
      if (S.t0 < 0) { S.t0 = g.tick; S.next = g.tick + R.first; }
      if (g.tick < S.next || S.rings >= R.max || g.r40x && g.r40x.ssg) return; // 견훤이 쓰러진 뒤의 포위(r40SsgStart)는 따로 온다
      let alive = 0;
      for (let i = 0; i < g.enemies.length; i++) if (g.enemies[i].state !== "DYING") alive++;
      if (alive > R.cap || alive === 0) { S.next = g.tick + 60; return; } // 싸움터가 이미 가득하면 미룬다 · 적이 하나도 없으면(구역이 끝나는 중) 부르지 않는다 — 물결은 최대 max 번이라 구역이 끝나지 않는 일은 없다
      S.rings++;
      S.next = g.tick + R.every;
      const p = g.player, L = g.cameraX - 10, RR = g.cameraX + VIEW_W + 10;
      r41GsSpawn(g, L, p.z - 34, R.cav);
      r41GsSpawn(g, RR, p.z + 34, R.cav);
      addTimer(14, () => { const gg = gameRef.current; if (syncRef.current.gameState === "PLAYING") r41GsSpawn(gg, S.rings % 2 ? gg.cameraX - 14 : gg.cameraX + VIEW_W + 14, gg.player.z, R.guard); });
      g.r41alert = g.tick + 90;
      g.flashAlpha = Math.max(g.flashAlpha, 0.16);
      g.flashColor = "#7f1d1d";
      sfx("warHorn", { v: 0.5, r: 0.82 });
      addDamagePopup(p.x, p.z, p.y + 150, "포위망이 좁혀 온다!", true, "양쪽에서 후백제 기병 — " + S.rings + "/" + R.max, 0, "#fca5a5");
      S.log.push({ tick: g.tick, ring: S.rings, alive });
    };
    // 신숭겸: 왕건 곁(leash)을 떠나지 않는다. 왕건의 등 쪽으로 다가오는 적을 먼저 막아서고, 적이 없으면 왕건과 등을 맞대고 선다
    const r41SsgGuard = (g, e) => {
      const C = R41_GONGSAN.ssg, p = g.player;
      if (e.atk > 0) e.atk--;
      if (e.cd > 0) e.cd--;
      let en = null, bd = 1e9;
      for (let i = 0; i < g.enemies.length; i++) {
        const q = g.enemies[i];
        if (q.state === "DYING" || q.state === "SPAWN") continue;
        const dp = Math.abs(q.x - p.x) + Math.abs(q.z - p.z) * 1.5;
        if (dp > C.leash + 90) continue;
        const d = dp - ((q.x - p.x) * p.facing < 0 ? 130 : 0); // 등 뒤의 적이 먼저
        if (d < bd) { bd = d; en = q; }
      }
      let tx, tz;
      if (en) { // 왕건과 그 적 사이에 선다
        const sx = en.x >= p.x ? 1 : -1;
        tx = p.x + sx * clamp(Math.abs(en.x - p.x) - C.reach, 34, C.back + 30);
        tz = p.z + clamp(en.z - p.z, -36, 36) * 0.7;
      } else { tx = p.x - p.facing * C.back; tz = p.z + 12; }
      if (Math.abs(tx - e.x) > 520) e.x = tx + (e.x < tx ? -480 : 480);
      const dx = clamp(tx - e.x, -C.spd, C.spd), dz = clamp(tz - e.z, -1.8, 1.8);
      if (!(e.atk > 0)) { e.x = clamp(e.x + dx, 40, WORLD_WIDTH - 40); e.z = clamp(e.z + dz, 352, 484); }
      e.mv = Math.abs(dx) > 0.6 && !(e.atk > 0) ? e.mv + 1 : 0;
      if (en) e.face = en.x >= e.x ? 1 : -1;
      else if (Math.abs(dx) > 0.6) e.face = dx > 0 ? 1 : -1;
      else e.face = -p.facing;
      if (en && e.cd <= 0 && Math.abs(en.x - e.x) < C.reach + 24 && Math.abs(en.z - e.z) < 32) {
        r40AllyStrike(g, en, C.k);
        en.hitStun = Math.max(en.hitStun || 0, 22); // 막아선다: 맞은 적은 잠깐 멈추고 밀려난다
        if (!en.heavy && !en.isMidBoss) en.x = clamp(en.x + (en.x >= e.x ? 16 : -16), 40, WORLD_WIDTH - 40);
        e.cd = C.cd;
        e.atk = 12;
        r41Gs(g).blocks++;
        return "hit";
      }
      return e.atk > 0 ? "atk" : e.mv ? "mv" : "idle";
    };
    // 체력이 줄 때마다 한마디(반 · 마지막 한 칸)
    const r41SsgLine = (g, e) => {
      const S = R41_GONGSAN.ssg.say, G = r41Gs(g);
      const k = e.hp === 1 ? "last" : e.hp === Math.ceil(R41_GONGSAN.ssg.hp / 2) ? "mid" : null;
      if (!k || G.lines.indexOf(k) >= 0) return;
      G.lines.push(k);
      r40Say(e, S[k], 170);
    };

    // ── 연격 해금 강조: 화면 중앙 대형 콜아웃 → 그 뒤 첫 4 / 5단 적중 한 번만 슬로 12프레임 + 먹 번짐
    const r41UnlockCall = (g, step, how) => {
      const U = R41_UNLOCK[step];
      if (!U) return false;
      const gun = !!r41Gun();
      const C = { key: "u" + (g.r41callN = (g.r41callN || 0) + 1), kind: "unlock", step, ms: R41_UNLOCK.ms, title: gun ? U.title.replace("연격", "사격").replace("피니시", "마무리 사격") : U.title, keys: U.key, sub: gun ? U.gun : U.sub, how };
      (g.r41first || (g.r41first = {}))[step] = true;
      g.r41unlockT = performance.now();
      R41_UNLOCK_STAT.calls.push({ step, how, lv: g.stats.level, kills: g.stats.kills || 0, tick: g.tick });
      if (R41_UNLOCK_STAT.calls.length > 12) R41_UNLOCK_STAT.calls.shift();
      setR41Call(C);
      sfx("relicAwaken", { v: 0.9 });
      return true;
    };
    // 첫 4 / 5단 적중(r41StepFeel 이 부른다)
    const r41FirstHit = (g, p, step) => {
      if (!g.r41first || !g.r41first[step]) return false;
      g.r41first[step] = false;
      const P = r41Pal(), now = performance.now();
      g.slowMo = Math.max(g.slowMo || 0, R41_UNLOCK.slow);
      g.flashAlpha = Math.max(g.flashAlpha, 0.3);
      g.flashColor = P.core;
      r41Splat(p.x + p.facing * 110, p.z - 60, p.facing, 14, P, 1.6, now);
      r41Splat(p.x + p.facing * 110, p.z - 60, -p.facing, 8, P, 1.2, now);
      addDamagePopup(p.x, p.z, p.y + 156, step === 5 ? "5단 피니시!" : "4단 연격!", true, "첫 적중", 0, "#fde68a");
      R41_UNLOCK_STAT.first.push({ step, tick: g.tick, slow: g.slowMo });
      if (R41_UNLOCK_STAT.first.length > 12) R41_UNLOCK_STAT.first.shift();
      return true;
    };
    // HUD: 다음 단까지 남은 격파 수(레벨 기준 — 5단까지 열렸으면 null)
    const r41NextStep = (g) => {
      const C = r41ComboSt(g);
      if (C.byLv >= 5) return null;
      const step = C.byLv + 1;
      return { step, kills: r41KillsTo(g.stats, step === 5 ? R41_COMBO.lv5 : R41_COMBO.lv4), open: C.max >= step };
    };

    // ── 매 틱(r41P5bTick 바로 뒤)
    const r41P5dTick = (g) => {
      R41_ZI.v = g.zoneIdx;
      r41GongsanTick(g);
    };
