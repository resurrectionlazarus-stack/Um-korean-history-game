    // ═══════════ [R41 P5] P5-E 최종 통합(App 범위) ═══════════
    // ── 녹음 엔진(R37) 직접 재생 — 활시위 등 'sfx_' 녹음. 실패하면 조용히 넘어간다(합성 비프 폴백 없음)
    const r41Bow = (name, o) => { try { const E = r37(); if (E) { E.play(name, o || {}); R41_BOW_STAT[name] = (R41_BOW_STAT[name] || 0) + 1; return true; } } catch (e) {} R41_BOW_STAT.mute++; return false; };
    // ── 왕건 필살: 용 포효 대신 개국의 나팔 + 묵직한 내려찍기(thudCrush)
    const r41WgRoar = (ult) => { sfx("warHorn", { v: ult ? 0.95 : 0.7, r: ult ? 0.9 : 1.05 }); sfx("thudCrush", { v: ult ? 1 : 0.75, r: 0.82 }); R41_WG_STAT.roar++; };
    // ── 김원봉 총구 FX(절제된 섬광 · 은빛 탄궤 · 화약 연기) — 그 자세에 그려진 총구에서
    const r41KwbShotFx = (g, p, dir, Z) => {
      if (R39_CUR_STAGE !== R41_KWB.stage || !r41Gun()) return;
      const e = r40Fx(R41_KWB.fx, Z.x, p.z, p.y + Z.up, 0.85, 7, 0, dir, 0, 1);
      if (e) { e.ax = R41_KWB.fxAx; R41_KWB_STAT.fx++; g.r41cfx = (g.r41cfx || 0) + 1; }
    };
    // ── 개틀링 G5: 우금치 지휘관의 '기관포 일제 사격 지휘' — 살아 있는 진지가 한꺼번에 조준(없으면 산포 포격으로)
    const r41GatCmd = (g, b, p) => {
      const L = (g.enemies || []).filter((e) => e.unit === "GATLING" && e.state !== "DYING" && !e.r41mv);
      if (!L.length) return false;
      for (const e of L) { e.attackCooldown = 0; e.r41force = 1; e.uBusy = 0; }
      R41_MG_STAT.cmd++;
      addDamagePopup(b.x, b.z, 200, R40_BOSS_LABELS[8].gatcmd, true, "진지 " + L.length + "곳이 한꺼번에 불을 뿜는다", 0, "#fde047");
      sfx("warHorn", { v: 0.6, r: 1.1 });
      g.r41alert = g.tick + 80;
      return true;
    };
    // ── 개틀링 G3 · G6: 우금치(내부 8 · 4막) 웨이브가 나아갈수록 셋째 진지 · 이동식 포대
    const r41GatTick = (g) => {
      if (R39_CUR_STAGE !== 8) return;
      const X = g.r40x;
      if (!X || !X.charge || g.zoneIdx < 3) return;
      const L = ZONE_CAM[3], R = ZONE_CAM[3] + VIEW_W, C = R41_GATX;
      if (g.zoneState === "LOCKED" && !g.bossActive && syncRef.current.gameState === "PLAYING") {
        X.t41 = (X.t41 || 0) + 1;
        if (!X.nest3 && X.t41 >= C.nest3At) { // G3 진지 2 → 3
          X.nest3 = true;
          spawnEnemyAt(R - 210, 424, { unit: "GATLING", keepPos: true });
          R41_MG_STAT.nest3++;
          setPlayerBubble("⚠️ 뒤쪽 고개에 기관포 진지가 하나 더 섰다!", 140);
        }
        X.mob41 = X.mob41 || 0;
        if (X.mob41 < C.mobileMax && X.t41 >= C.mobileAt[X.mob41]) { // G6 이동식 개틀링 포대: 화면 밖에서 끌고 들어와 거치한 뒤 쏜다
          const n0 = g.enemies.length, z = C.z[X.mob41 % C.z.length];
          spawnEnemyAt(R + 70, z, { unit: "GATLING", keepPos: true });
          const en = g.enemies.length > n0 ? g.enemies[g.enemies.length - 1] : null;
          if (en) { en.r41mv = { tx: R - 300 - X.mob41 * 60, set: 0 }; en.facing = -1; en.attackCooldown = 999; R41_MG_STAT.mobile++; }
          X.mob41++;
          addDamagePopup(R - 120, z, 150, "이동식 개틀링 포대!", true, "끌고 와서 거치한다 — 자리 잡기 전에 부숴라", 0, "#fdba74");
        }
      }
      for (let i = 0; i < g.enemies.length; i++) { // 이동식 포대: 목표 자리까지 밀고 온다 → 거치(setT 틱) → 진지처럼 쏜다
        const en = g.enemies[i], M = en.r41mv;
        if (!M || en.state === "DYING") continue;
        en.uBusy = Math.max(en.uBusy || 0, 2);
        en.attackCooldown = Math.max(en.attackCooldown, 30);
        if (en.x > M.tx) { en.x -= C.speed; en.anchorX = en.x; en.moving = true; en.facing = -1; }
        else if (M.set < C.setT) { M.set++; en.moving = false; if (M.set === 1) { spawnDust(en.x, en.z, 6, 3); sfx("thudCrush", { v: 0.6, r: 0.8 }); } }
        else { en.r41mv = null; en.uBusy = 0; en.attackCooldown = 20; en.anchorX = en.x; R41_MG_STAT.set++; addDamagePopup(en.x, en.z, 140, "기관포 거치!", true, null, 0, "#fde047"); }
      }
    };
    // ── 퀴즈 Q5 · Q6: 전설 성물 시험 — 최근에 낸 심화 문항을 빼고 뽑는다 + 오답 노트 문항 하나를 먼저 다시 낸다
    const r41LegendDraw = (g, n) => {
      const recent = g.r41hardRecent || [];
      let qs = drawExam(g.era, recent, n, Math.random, HARD_QUIZ_BANK);
      R41_QTAG_STAT.recentHard = recent.length;
      try {
        const sv = r40Load(), W = sv && sv.cracks && sv.cracks.wrongQuiz || [];
        const C = W.filter((r) => Array.isArray(r.opts) && r.opts.length >= 2 && typeof r.a === "number" && r.a >= 0 && r.a < r.opts.length && ((R39_STAGES[r.stage] || {}).era === g.era) && !qs.some((q) => String(q.id) === String(r.id)) && (g.r41wrongDone || []).indexOf(r.id) < 0);
        if (C.length) {
          const r = C[C.length - 1], ord = r.opts.map((o, i) => i);
          for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
          const q = { id: r.id, src: "📕 오답 노트 다시 풀기" + (r.pass ? " · " + r.pass : ""), q: r.q, opts: ord.map((k) => r.opts[k]), a: ord.indexOf(r.a), exp: r.exp || "", retry41: true };
          qs = [q].concat(qs.filter((x) => String(x.id) !== String(r.id))).slice(0, n);
          (g.r41wrongDone || (g.r41wrongDone = [])).push(r.id);
          R41_QTAG_STAT.wrongRetry++;
        }
      } catch (e) {}
      g.r41hardRecent = qs.map((q) => q.id).concat(recent).slice(0, 12);
      return qs;
    };
    // ── 최종 엔딩 · 감사 컷씬: 건너뛰기 규칙(감사 컷씬 첫 3초는 받지 않음 · 엔딩에서 건너뛰면 감사로) · 검증용 강제 건너뛰기
    const r41FinHold = (R) => {
      if (!R || R.r41force) return false;
      const C = R40_CINE[R.key];
      if (C && C.tribute41 && performance.now() - (R.trib41 || 0) < R41_FIN.holdMs) { R41_FIN.stat.skipsHeld++; return true; }
      return false;
    };
    const r41FinSkip = (R) => { // true = 건너뛰기를 여기서 처리했다
      if (!R || R.r41force) return false;
      if (r41FinHold(R)) return true;
      const C = R40_CINE[R.key];
      if (C && C.fin41 && !C.tribute41) {
        const k = R.steps.findIndex((s, i) => i > R.si && s.cine === "tribute");
        if (k > 0) { R.si = k - 1; R41_FIN.stat.jumped++; r40SeqNext(); return true; }
      }
      return false;
    };
    // ── 프레임마다(틱): 스테이지가 바뀌면 유물 각성 뽑기 · 최종 엔딩 표식을 되돌린다 · 우금치 개틀링
    const r41P5eTick = (g) => {
      if (g.r41st5e !== R39_CUR_STAGE) { g.r41st5e = R39_CUR_STAGE; R41_MIDQ_PICK.pick = null; if (R39_CUR_STAGE !== R41_FIN.stage) g.r41finCine = false; }
      r41GatTick(g);
    };
