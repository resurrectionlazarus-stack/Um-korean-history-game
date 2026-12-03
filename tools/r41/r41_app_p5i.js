    // ═══════════ [R41 P5] P5-I 최종 보스 강화 · 단비 「신시 어셈블」(App 범위) ═══════════
    // 이 판이 어셈블 대상인가: 마지막 스테이지(내부 10)의 1945 최종 사령관 · 보스러시 아님
    const r41iOn = (g) => R39_CUR_STAGE === R41I.stage && r41F45On() && r41IsFinal() && !g.r40rush;
    // 3페이즈 진입(enterFinalPhase) — 검붉은 압도 결계
    const r41iPhase = (g, b, n) => {
      const I = b._r41i;
      if (!I || n !== 3 || I.st !== "idle") return;
      I.st = "barrier"; I.bt = 0; I.floor = Math.min(b.hp, Math.round(b.maxHp * R41I.bar.floor));
      R41I_STAT.barrier++;
      addDamagePopup(b.x, b.z, 260, R41I.barName + "!", true, "받는 피해 −85%", 0, "#fb7185");
      addShock(b.x, b.z, "#be123c", 260, 24);
    };
    // 영웅 k 번째 일격(1 ~ 10): 보스 체력을 15% 선까지 나눠 깎는다 — 소환으로는 절대 죽이지 않는다
    const r41iStrike = (g, b, I, i) => {
      const H = R41I_HEROES[i], k = i + 1, end = Math.round(b.maxHp * R41I.endHp);
      const was = b.hp;
      I.hpT = Math.max(end, Math.round(I.hp0 - (I.hp0 - end) * k / R41I_HEROES.length));
      b.hp = Math.max(1, Math.min(b.hp, I.hpT));
      I.k = k;
      b.flashTimer = Math.max(b.flashTimer || 0, 10);
      addShock(b.x, b.z, H.col, 230, 20);
      explode(b.x, b.z, 90, 1.1, H.col);
      spawnHitSpark(b.x, b.z, 110, true);
      addTrauma(0.32);
      g.hitStop = Math.max(g.hitStop, 3);
      g.flashAlpha = Math.max(g.flashAlpha || 0, 0.18); g.flashColor = H.col;
      sfx(k % 2 ? "explosion" : "ult", { v: 0.8 });
      addDamagePopup(b.x, b.z, 190 + (k % 2) * 26, "-" + Math.max(0, was - b.hp), true, H.name + "의 일격!", 0, H.col);
      R41I_STAT.strikes.push({ k, key: H.key, tick: g.tick, hp: +(b.hp / b.maxHp * 100).toFixed(2), alive: !b.dying && b.hp > 0 });
      if (k < R41I_HEROES.length) return;
      // 마지막 홍범도 일격: 흑적 결계가 박살 → 4.5초 대그로기(받는 피해 ×1.5) · 김원봉 각성 100% · 체력 +40%
      const st = g.stats, p = g.player, hp0 = st.hp;
      I.st = "groggy"; I.sh = g.tick; I.floor = 0;
      b.phaseInv = 0; b.stunT = R41I.grog.ticks; b.hitStun = 0; b.charge = b.chargePending = b.search = null; b.windupTimer = 0;
      b.attackCooldown = Math.max(b.attackCooldown || 0, R41I.grog.ticks + 30);
      if (g.bossTele) g.bossTele.length = 0;
      st.ult = 100;
      st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * R41I.heal));
      spawnShards(b.x, b.z, 140, 22, -b.facing);
      explode(b.x, b.z, 140, 1.6, "#fff7ed");
      addShock(b.x, b.z, "#fff7ed", 330, 26);
      addLight(b.x, b.z, 120, 420, "#fde68a", 1, 40);
      g.flashAlpha = Math.max(g.flashAlpha || 0, 0.6); g.flashColor = "#fff7ed";
      g.hitStop = Math.max(g.hitStop, 8);
      addTrauma(0.7);
      sfx("break"); sfx("relicAwaken", { v: 0.9 });
      addDamagePopup(b.x, b.z, 300, "흑적 결계 붕괴!", true, "대그로기 4.5초 · 받는 피해 ×1.5", 0, "#fde047");
      addDamagePopup(p.x, p.z, p.y + 150, "+" + (st.hp - hp0), true, "각성 100% · 체력 +40%", 0, "#86efac");
      R41I_STAT.shatter = { tick: g.tick, hp: +(b.hp / b.maxHp * 100).toFixed(2), alive: !b.dying && b.hp > 0, ult: st.ult, heal: st.hp - hp0, maxHp: st.maxHp };
    };
    // 매 틱(r41TickGun 안 · P5-G 김원봉 틱 뒤)
    const r41iTick = (g) => {
      const b = g.boss, live = !!(g.bossActive && b && !b.dying && !b.quizTriggered);
      // 낱장 캐시: 이 판의 보스전 동안만 — 격파 · 스테이지 이탈 · 보스 없음 = 비운다
      if (R41I_C.on && !(live && R39_CUR_STAGE === R41I.stage && b._r41i)) r41iDrop();
      if (!live || !r41iOn(g)) return;
      let I = b._r41i;
      if (!I) { // 보스전 진입(보스 한 마리마다 한 번): 체력 ×1.45 · 패턴 간격 ×0.78 · 낱장 미리 받기
        const r = b.hp / b.maxHp, m0 = b.maxHp, c0 = b.atkCdMult || 1;
        b.maxHp = Math.round(b.maxHp * R41I.hpK);
        b.hp = Math.max(1, Math.round(b.maxHp * r));
        b.atkCdMult = (b.atkCdMult || 1) * R41I.cdK;
        I = b._r41i = { hpBase: m0, cdBase: c0, st: "idle", bt: 0, floor: 0, k: 0, hp0: 0, hpT: 0, t0: null, sh: null, slots: null, cp0: null, dan: null };
        R41I_STAT.init++;
        if (b.phase === 3) r41iPhase(g, b, 3);
      }
      if (!R41I_C.on) r41iWarm();
      const p = g.player;
      if (I.st === "barrier") {
        I.bt++;
        r41iClamp(b);
        const why = I.bt >= R41I.bar.hold ? "hold" : b.hp <= b.maxHp * R41I.bar.trig ? "hp" : null;
        if (why && b.phaseInv <= 0 && g.bossIntro <= 0) { // 단비 시공 포탈 — 발동
          I.st = "summon"; I.t0 = g.tick; I.hp0 = b.hp; I.hpT = b.hp; I.k = 0;
          const L = ZONE_CAM[3] + 90, Rr = ZONE_CAM[3] + VIEW_W - 90, cz = (z) => Math.max(362, Math.min(478, z));
          I.slots = R41I.slots.map((s) => (Array.isArray(s[0]) ? s : [s]).map((q) => ({ x: Math.max(L, Math.min(Rr, b.x + q[0])), z: cz(b.z + q[1]) })));
          const cp = g.companion, f = p.facing || 1;
          I.cp0 = { x: cp.x, z: cp.z };
          I.dan = { x: Math.max(L, Math.min(Rr, p.x - f * 84)), z: p.z - 6, h: 150, f };
          if (g.bossTele) g.bossTele.length = 0;
          sfx("relicAwaken", { v: 1 });
          R41I_STAT.trig = { why, tick: g.tick, bt: I.bt, hp: +(b.hp / b.maxHp * 100).toFixed(2) };
        }
      }
      if (I.t0 != null && g.tick - I.t0 < R41I_END) { // 연출 중: 보스 · 주인공 무적
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 6);
        R41I_STAT.prot++;
      }
      if (I.st === "summon") {
        const vt = g.tick - I.t0;
        b.phaseInv = Math.max(b.phaseInv || 0, 4);
        b.attackCooldown = Math.max(b.attackCooldown || 0, 40);
        b.windupTimer = 0; b.charge = b.chargePending = b.search = null;
        if (g.bossTele && g.bossTele.length) g.bossTele.length = 0;
        if (g.bossBeams && g.bossBeams.length) g.bossBeams.length = 0;
        r41iClamp(b);
        if (vt === 14 || vt === 30) sfx("relicAwaken", { v: 0.7 });
        for (let i = I.k; i < R41I_HEROES.length; i++) {
          if (vt === R41I_EM[i] - R41I.open + 2) sfx("swing", { v: 0.6, r: 0.6 });
          if (vt >= R41I_EM[i] + R41I.strikeAt) r41iStrike(g, b, I, i); else break;
        }
      } else if (I.st === "groggy" && g.tick - I.sh >= R41I.grog.ticks) {
        I.st = "done";
        R41I_STAT.grog = { ticks: g.tick - I.sh, hp: +(b.hp / b.maxHp * 100).toFixed(2) };
      }
    };
