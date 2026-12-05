    // ═══════════ [R41 P5] P5-M 개틀링 연사 · 군민 위기(App 범위) ═══════════
    // 우금치(내부 8) · 청산리(내부 9) 기관총 / 개틀링: 한 번의 난사(15 ~ 18발)에 녹음 한 번(1.4초) — 같은 진지는 1.25초 안에 다시 틀지 않는다(발마다 '탕'을 겹치지 않는다)
    const r41mMgShot = (g, o, tl) => {
      if (R41M_OFF || !R41M_MG.st[R39_CUR_STAGE]) return false;
      const now = performance.now();
      if (o._r41mMg != null && now - o._r41mMg < R41M_MG.hold) { R41M_STAT.mg.hold++; return true; }
      o._r41mMg = now;
      sfx("gatlingBurst", { v: 1 });
      R41M_STAT.mg.burst++;
      return true;
    };
    // 군민 위기: 동래성(ST.7 1막) 수성 중 주기 · 피격 / 병자호란(내부 11 · 3 · 4구역) · 우금치(내부 8 · 3 · 4구역) 들어설 때 + 14초마다 낮게(0.5 · 쿨다운 6초)
    const r41mTick = (g) => {
      if (R41M_OFF || !g || !g.stats) return;
      const st = R39_CUR_STAGE, z = g.zoneIdx, M = g.r41m || (g.r41m = { st: -1, z: -1, hp: g.stats.hp, next: 0 });
      const Z = R41M_PANIC.zones[st], war = !!(Z && Z.indexOf(z) >= 0), siege = r41fSiegeOn(g);
      if (M.st !== st || M.z !== z) {
        M.st = st; M.z = z;
        if (war) { sfx("civilianPanic", { v: 1 }); R41M_STAT.panic.zone++; M.next = g.tick + R41M_PANIC.every; }
      } else if (war && g.tick >= M.next && g.enemies && g.enemies.length) {
        sfx("civilianPanic", { v: 0.9 }); R41M_STAT.panic.bg++; M.next = g.tick + R41M_PANIC.every;
      }
      if (siege && g.tick >= M.next) { sfx("civilianPanic", { v: 1.05 }); R41M_STAT.panic.siege++; M.next = g.tick + R41M_PANIC.siegeEvery; }
      if ((siege || war) && g.stats.hp < M.hp - 0.5) { sfx("civilianPanic", { v: 1.1 }); R41M_STAT.panic.hurt++; }
      M.hp = g.stats.hp;
    };
