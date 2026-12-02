    // ═══════════ [R41 P5] P5-B 통합 마감(App 범위) ═══════════
    // ── 콤보 단수 해금: 레벨(영구) · 무기 등급(그 스테이지의 선행 해금) · 둘 다 = 공명
    const r41ComboNote = (g, step, how) => {
      const p = g.player, gun = r41Gun() ? 1 : 0, nm = R41_COMBO_NAME[step][gun];
      const C = step === 5 ? ["#f43f5e", "#9f1239"] : ["#fbbf24", "#b45309"];
      (g.skillUnlockLog || (g.skillUnlockLog = [])).push({ lv: g.stats.level, tick: g.tick, combo41: step, how });
      if (how === "tier") {
        const t = g.stats.weaponTier || 1;
        setSkillBanner({ key: "cb" + step + "_" + g.tick, lv: g.stats.level, tag41: "TI." + t, kind: "EVOLVE", title: nm + " 선행 해금 · 무기 TI." + t, keys: "J " + step + "연타", desc: "퀴즈로 강화한 무기가 " + step + "단을 먼저 열었어요(이 스테이지 동안). LV." + (step === 5 ? R41_COMBO.lv5 : R41_COMBO.lv4) + " 이 되면 영구 해금 + 공명!", color: C[0], color2: C[1] });
        setSkillFx({ lv: -1, combo41: step, t: Date.now() });
        g.flashAlpha = Math.max(g.flashAlpha, 0.3);
        g.flashColor = C[0];
        addShock(p.x, p.z, C[0], 150, 18);
        addLight(p.x, p.z, 50, 110, C[0], 1, 16);
        sfx("relicAwaken", { v: 0.8 }); // [P5-D] 삐 소리(orb) 대신 녹음
      } else if (how === "reso") {
        setEssenceToast({ msg: "✦ 공명(共鳴) — " + nm + " 피해 +" + Math.round((R41_COMBO.resoK - 1) * 100) + "% · 전용 이펙트 강화 (레벨 × 무기 TI." + (g.stats.weaponTier || 1) + ")", id: Math.random() });
        addDamagePopup(p.x, p.z, p.y + 132, "공명!", true, nm + " 강화", 0, "#fde047");
        addShock(p.x, p.z, "#fde047", 120, 14);
        sfx("relicAwaken", { v: 0.6, r: 1.2 }); // [P5-D] 삐 소리(orb) 대신 녹음
      }
    };
    const r41ComboWatch = (g) => {
      const C = r41ComboSt(g);
      let M = g.r41cm;
      if (!M || M.st !== R39_CUR_STAGE) { g.r41cm = M = { st: R39_CUR_STAGE, max: C.max, reso: C.reso, log: [] }; g.r41first = null; return; } // 스테이지 시작: 조용히 맞춘다(무기 등급 · [P5-D] 레벨도 1로 돌아간다)
      if (C.max > M.max) {
        const how = C.byLv >= C.max ? "lv" : "tier"; // 레벨로 열린 단은 레벨업 배너(announceSkill)가 알린다
        if (how === "tier") r41ComboNote(g, C.max, "tier");
        r41UnlockCall(g, C.max, how); // [P5-D] 화면 중앙 대형 콜아웃(4단 연격 해금 / 5단 피니시 해금 + 누르는 법) + 첫 적중 강조 예약
        M.log.push({ tick: g.tick, max: C.max, how });
      }
      if (C.reso > M.reso && C.reso >= 4) { addTimer(how41(M) ? 70 : 20, () => r41ComboNote(gameRef.current, C.reso, "reso")); M.log.push({ tick: g.tick, reso: C.reso }); }
      M.max = C.max;
      M.reso = C.reso;
    };
    const how41 = (M) => M.log.length > 0 && M.log[M.log.length - 1].max != null; // 방금 해금 배너가 떴으면 공명 알림은 조금 늦춘다

    // ── 콤보 3 · 4 · 5단의 타격 계층: 히트스톱 · 셰이크 · 방향 킥 · 줌(checkMeleeHitbox 가 부른다 — 그 밖의 타격은 P1 의 r41Punch 그대로)
    const r41StepPunch = (g, p, dir, finHit, heavyHit) => {
      const cs = p.attackTimer > 0 || p.rush ? r41StepOf(g, p) : 0;
      const S = R41_STEP[cs];
      if (!S) return r41Punch(g, dir, finHit ? 3 : heavyHit ? 2 : 1);
      R41_STAT.punch++;
      g.trauma = Math.max(g.trauma, S.trauma);
      kickDirShake(g, dir, S.kick);
      g.cameraZoom = Math.min(R41_FEEL.zoomMax, g.cameraZoom + S.zoom);
      g.hitStop = Math.max(g.hitStop, S.stop);
      g.r41punch = { lvl: S.lvl, step: cs, tick: g.tick };
    };
    // 타격 순간(적중 판정 뒤): 단수별 정지 시간 · 흔들림 · 느린 화면 · 섬광 + 기록(검증용)
    const r41StepFeel = (g, p, step, hitAny) => {
      const S = R41_STEP[step];
      if (!S) return;
      if (hitAny) {
        g.hitStop = Math.max(g.hitStop, S.stop);
        g.trauma = Math.max(g.trauma, S.trauma);
        if (step >= 4) { kickDirShake(g, p.facing, S.kick); g.cameraZoom = Math.min(R41_FEEL.zoomMax, g.cameraZoom + S.zoom * 0.5); }
        if (S.slow) g.slowMo = Math.max(g.slowMo || 0, S.slow);
        if (S.flash) { g.flashAlpha = Math.max(g.flashAlpha, S.flash); g.flashColor = r41Pal().core; }
        if (step >= 4) r41FirstHit(g, p, step); // [P5-D] 해금 뒤 첫 4 / 5단 적중 한 번만: 슬로 12프레임 + 먹 번짐
      }
      const L = g.r41stepLog || (g.r41stepLog = []);
      L.push({ step, hit: !!hitAny, stop: hitAny ? +g.hitStop.toFixed(2) : 0, trauma: +g.trauma.toFixed(2), kick: S.kick, zoom: S.zoom, inkW: S.inkW, echo: S.echo, reso: step >= 4 && r41ComboSt(g).reso >= step, tick: g.tick });
      if (L.length > 30) L.shift();
    };
    // 수묵 리본의 겹: 4단 = 한 겹 · 5단 = 두 겹의 메아리 획(조금 크고 가늘게, 46ms 씩 늦게) — 한 타에 한 번만
    const r41InkEcho = (g, p, o, e, SK, now) => {
      if (!SK.echo || g._echo41 === g.tick) return;
      g._echo41 = g.tick;
      for (let k = 1; k <= SK.echo; k++) r41InkPush({ follow: e.follow, x: e.x, y: e.y, h: e.h + k * 7, dx: e.dx, rx: e.rx * (1 + 0.14 * k), ry: e.ry * (1 + 0.1 * k), rot: e.rot + 0.07 * k * (k % 2 ? 1 : -1), a0: e.a0, a1: e.a1, w: e.w * (0.5 - 0.1 * k), dir: e.dir, delay: (o.delay || 0) + 46 * k, ms: e.ms, pool: 0, lvl: 1, pal: e.pal }, now);
      g.r41echo = (g.r41echo || 0) + SK.echo;
    };
    // 일시정지 화면의 '기술 해금' 줄
    const r41SkillLine = (hud) => [[2, "어퍼"], [3, "돌진 진화"], [5, "진 각성"], [R41_COMBO.lv4, "4단"], [R41_COMBO.lv5, "5단"]].map((r) => "LV." + r[0] + " " + r[1] + (hud.level >= r[0] ? " ✓" : "")).join(" · ");
    // 단수별 전용 FX(코드 그림 층 — 원화 FX 는 r41ComboFx / r41FinFx): 3단 = 먼지 · 4단 = 충격 고리 + 잔상 · 5단 = 겹 충격 고리 + 십자 수묵 + 불티. 공명이면 금빛 한 겹 더
    const r41StepFx = (g, p, step) => {
      const P = r41Pal(), f = p.facing, reso = step >= 4 && r41ComboSt(g).reso >= step;
      if (step === 3) {
        spawnDust(p.x + f * 96, p.z, 4, 2.6);
      } else if (step === 4) {
        addShock(p.x, p.z, P.primary, 176, 16);
        spawnDust(p.x + f * 60, p.z, 5, 3.4);
        spawnDust(p.x - f * 60, p.z, 4, 3);
        for (let i = 1; i <= 2; i++) p.ghosts.push({ x: p.x - f * i * 16, z: p.z, y: p.y, facing: f, anim: "run", fi: i, name: p._assetFrame, alpha: 0.5 - i * 0.14 });
        if (reso) { addShock(p.x, p.z, "#fde047", 214, 20); if (!r41Cheok() && r40Fx("r41_fx_combo4_cross", p.x, p.z, p.y + 60, 0.6, 14, 0, f, 2, 1.08)) g.r41cfx = (g.r41cfx || 0) + 1; } // [P5-D] 척준경: 공명의 십자 수묵 제거(금빛 고리만)
      } else if (step === 5) {
        const cx = p.x + f * 150;
        g._fin41 = g.tick; // [P5-D] 5단 마무리 시각(척준경: 곧바로 이어지는 공중 내리꽂기의 십자 수묵을 겹치지 않게)
        addShock(cx, p.z, P.primary, 250, 20);
        addTimer(4, () => addShock(cx, p.z, P.secondary, 330, 24));
        if (!r41Cheok() && r40Fx("r41_fx_combo4_cross", cx, p.z, 70, 0.8, 18, 0, f, 2, 1.4)) g.r41cfx = (g.r41cfx || 0) + 1; // [P5-D] 척준경: 5단 = 크레이터 한 장 + 먹 고리 3
        r41Splat(cx, p.z - 60, f, 16, P, 1.7, performance.now());
        r41Splat(cx, p.z - 60, -f, 8, P, 1.3, performance.now());
        r41Embers(cx, p.z, 18, P.secondary, 1.5);
        if (reso) { addLight(cx, p.z, 80, 260, "#fde047", 1, 22); addTimer(8, () => addShock(cx, p.z, "#fde047", 400, 26)); }
      }
      g.r41sfx = g.r41sfx || { 3: 0, 4: 0, 5: 0, reso: 0 };
      g.r41sfx[step]++;
      if (reso) g.r41sfx.reso++;
    };

    // ── 척준경(ST.6): 공격 간격 · 선딜 단축 / 전진 돌진(charge) 2격 / 연속 베기(cleave_hit) / 청룡 3연 파동(dragon_stance)
    const r41Ck = (g) => g.r41ck || (g.r41ck = { fast: 0, cleaves: 0, cleaveHits: 0, rams: 0, ramHits: 0, dragons: 0, pulses: 0, pulseHits: 0, dur: [], hit: [] });
    const r41CheokT = (g, T, step) => {
      if (!r41Cheok()) return;
      const K = r41Ck(g), C = R41_CHEOK;
      T.dur = Math.max(9, Math.round(T.dur * C.durK));
      T.hit = Math.max(2, T.hit - C.hitCut - (step === 4 ? 1 : 0));
      K.fast++;
      K.dur[step] = T.dur;
      K.hit[step] = T.hit;
    };
    const r41CheokCleave = (g, p) => {
      const C = R41_CHEOK, K = r41Ck(g);
      for (let k = 1; k <= C.cleaveN; k++) {
        const live = () => { const pp = gameRef.current.player; return syncRef.current.gameState === "PLAYING" && !(pp.downTimer > 0) && !(pp.guardTimer > 0) && pp._atkSrc === "combo" && pp.comboStep === 3 && !pp.rush; };
        addTimer(k * C.cleaveGap - 2, () => { if (live()) gameRef.current.player._r31pose = { name: "cleave_prep", until: gameRef.current.tick + 2, lift: 0 }; });
        addTimer(k * C.cleaveGap, () => {
          if (!live()) return; // 다음 타로 넘어갔으면 그만
          const gg = gameRef.current, pp = gg.player;
          pp._r31pose = { name: "cleave_hit", until: gg.tick + 3, lift: 0 };
          pp.attackTimer = Math.max(pp.attackTimer, 3);
          pp.vx = pp.facing * 6;
          sfx("swing");
          pushRibbon({ h: 60, dx: 44, rx: 120, ry: 42, rot: k % 2 ? -0.86 : 1.22, a0: k % 2 ? 0.3 : Math.PI - 0.35, a1: k % 2 ? Math.PI + 0.3 : 0.3, w: 13, dur: 240, col: R30C(gg)[k % 2] });
          // 가벼운 연타로 친다(강타 히트스톱을 세 번 걸지 않게 — 흐름이 끊긴다)
          pp.comboStep = 2;
          gg._comboStep = 2;
          gg._cutAng = k % 2 ? -0.55 : 1.1;
          const hit = checkMeleeHitbox(190, 64, 1.9 * C.cleaveK, 4, 0, 1, false);
          gg._cutAng = null;
          gg._comboStep = 0;
          pp.comboStep = 3;
          r31Hfx(4, pp.x + pp.facing * 104, pp.z - 4, 220, { c: "#93c5fd", s: 0.9 });
          K.cleaves++;
          if (hit) K.cleaveHits++;
        });
      }
    };
    // 돌진 = 선봉 돌파: 더 멀리 · 더 자주 + 뚫고 지나간 뒤 한 번 더 벤다(2격)
    const r41CheokDash = (g, p) => {
      p.vx *= R41_CHEOK.dashVxK;
      r41Ink({ follow: true, h: 56, dx: 70, rx: 250, ry: 14, rot: -0.02 * p.facing, a0: Math.PI, a1: 0, w: 22, dir: p.facing, ms: 320, pool: 0.9, lvl: 2, pal: R41_PAL.cheongryong });
      r41Ck(g).rams++;
    };
    const r41CheokRam = (g) => {
      addTimer(6, () => {
        const gg = gameRef.current, pp = gg.player;
        if (syncRef.current.gameState !== "PLAYING" || pp.downTimer > 0 || pp._atkSrc !== "dash") return;
        pp._r31pose = { name: "charge", until: gg.tick + 6, lift: 0 };
        gg._cutAng = 0.04;
        const hit = checkMeleeHitbox(250, 72, 1.25, 16, 7, 2, true);
        gg._cutAng = null;
        r41Ink({ follow: true, h: 60, dx: 100, rx: 210, ry: 26, rot: 0.05 * pp.facing, a0: Math.PI + 0.2, a1: -0.2, w: 26, dir: pp.facing, ms: 300, pool: 1, lvl: 2, pal: R41_PAL.cheongryong });
        spawnDust(pp.x + pp.facing * 120, pp.z, 6, 3.6);
        if (hit) { r41Ck(gg).ramHits++; addDamagePopup(pp.x, pp.z, pp.y + 120, "선봉 돌파!", true, null, 0, "#67e8f9"); }
      });
    };
    // 청룡 파동: dragon_stance 로 버티고 서서 세 번의 둥근 파동(첫 파동은 끌어당긴다 → 둘째 · 셋째가 모두에게 닿는다)
    const r41CheokDragon = (g, ult) => {
      const p = g.player, C = R41_CHEOK, P = R41_PAL.cheongryong, K = r41Ck(g);
      const n = ult ? C.ultPulses : C.pulses, t0 = ult ? 24 : 5;
      p._r31pose = { name: "dragon_stance", until: g.tick + (ult ? 62 : t0 + n * C.pulseGap + 4), lift: 0 };
      p.invincibleTimer = Math.max(p.invincibleTimer || 0, t0 + n * C.pulseGap);
      if (!ult) r41CheokRoar(false); // [P5-D] 5단 뒤의 파동: 청룡 원화 · 용 포효 제거 — 먹 고리 3 + 도깨비 울음
      K.dragons++;
      for (let i = 0; i < n; i++) addTimer(t0 + i * C.pulseGap, () => {
        const gg = gameRef.current, pp = gg.player;
        if (syncRef.current.gameState !== "PLAYING") return;
        const R = C.pulseR[Math.min(i, C.pulseR.length - 1)] * (ult ? 1.25 : 1);
        const cx = pp.x + pp.facing * (ult ? 0 : 60), last = i === n - 1;
        if (i === 0) for (let k = 0; k < gg.enemies.length; k++) {
          const en = gg.enemies[k];
          if (en.state === "DYING" || en.state === "SPAWN" || en.isMidBoss || en.heavy || Math.abs(en.x - cx) > R * 1.3 || Math.abs(en.z - pp.z) > 110) continue;
          en.x += (cx - en.x) * 0.34;
          en.z += (pp.z - en.z) * 0.3;
          en.hitStun = Math.max(en.hitStun || 0, 30);
        }
        const hits = r41Aoe(gg, cx, pp.z, R, 96, ult ? 1.3 : 0.95, 8 + i * 3, last ? 13 : 4, 1);
        r41Ink({ follow: false, x: cx, y: pp.z - 40, rx: R, ry: R * 0.2, rot: 0, a0: Math.PI * 1.5, a1: Math.PI * 1.5 - Math.PI * 2.05, w: 18 + i * 7, dir: pp.facing, ms: 360, pool: last ? 1.3 : 0.5, lvl: last ? 3 : 2, pal: P });
        addShock(cx, pp.z, P.primary, R, 16);
        spawnDust(cx + R * 0.5, pp.z, 4, 3.6);
        spawnDust(cx - R * 0.5, pp.z, 4, 3.6);
        if (hits) { gg.hitStop = Math.max(gg.hitStop, last ? HITSTOP_FIN : HITSTOP_LIGHT * 1.5); r41Punch(gg, pp.facing, last ? 3 : 2); }
        K.pulses++;
        K.pulseHits += hits;
      });
      addDamagePopup(p.x, p.z, p.y + 164, ult ? R41_CHEOK_TXT.ult : R41_CHEOK_TXT.pulse, true, null, 0, P.secondary); // [P5-D] 청룡 → 도깨비불(귀신 무장 톤)
    };

    // ── 스테이지 압박(ST.6 · ST.7): 스폰 때의 수치 · 엇박자 마디(원거리 → 근접 → 특수) · 증원 돌격 · 동래성 총공세
    const r41PressSpawn = (g, en) => {
      const K = r41Press();
      if (!K || !en || en.isMidBoss) return en;
      const S = en.unit ? UNIT_SPECS[en.unit] : null;
      en.r41cdK = K.cdK;
      en.r41teleK = K.teleK;
      if (en.speed) en.speed *= K.spdK;
      if (en.attackCooldown > 0) en.attackCooldown = Math.max(8, Math.round(en.attackCooldown * K.cdK));
      if (!en.elite && !(S && S.tactic === "mg")) en.dmgMult = (en.dmgMult || 1) * K.dmgK;
      const X = g.r41pr;
      if (X && X.surgeT > g.tick && en.speed) { en.speed *= K.surge; en.r41surge = 1; X.surged++; }
      return en;
    };
    const r41PressTick = (g) => {
      const K = r41Press();
      if (!K) { if (g.r41pr) g.r41pr = null; return; }
      let X = g.r41pr;
      if (!X || X.st !== R39_CUR_STAGE) X = g.r41pr = { st: R39_CUR_STAGE, beat: -1, bars: 0, cut: [0, 0, 0], held: 0, surges: 0, surged: 0, surgeT: 0, surgeAt: -999, w: -1, zi: -1, siege: 0, log: [] };
      if (g.zoneState !== "LOCKED" || g.bossActive) { X.beat = -1; X.w = -1; return; }
      const p = g.player, L = g.enemies;
      // 웨이브 합류(증원) → 돌격: 새로 들어오는 적은 잠깐 빠르다 + 나팔
      const wn = (g.waves || []).length;
      if (X.zi !== g.zoneIdx) { X.zi = g.zoneIdx; X.w = wn; }
      if (wn < X.w && g.tick - X.surgeAt > 240) {
        X.surgeAt = g.tick;
        X.surgeT = g.tick + 150;
        X.surges++;
        g.r41alert = g.tick + 90;
        sfx("warHorn", { v: 0.45, r: 1.18 });
        if (X.surges % 2 === 1) addDamagePopup(p.x, p.z, p.y + 150, "증원 돌격!", false, K.name, 0, "#fca5a5");
      }
      X.w = wn;
      // 엇박자 마디: 한 마디를 셋으로 나눠 원거리 → 근접 → 특수 차례로 공격 시점을 모은다(제 박자가 아닌 병종은 한 박자 쉰다)
      const third = Math.round(K.bar / 3);
      const beat = Math.min(2, Math.floor(g.tick % K.bar / third));
      if (beat !== X.beat) {
        X.beat = beat;
        if (beat === 0) X.bars++;
        const role = R41_BEAT[beat];
        let n = 0, held = 0, have = 0;
        for (let i = 0; i < L.length; i++) { const en = L[i]; if (en.state !== "DYING" && en.state !== "SPAWN" && r41RoleOf(en) === role) have++; }
        // 그 박자의 병종이 둘 이상 있을 때만 '몰아치고 · 나머지는 한 박자 쉰다'. 없으면(한 병종뿐인 무리) 아무나 셋을 앞당겨 압박을 잇는다 — 박자 때문에 공격이 줄지 않게
        for (let i = 0; i < L.length; i++) {
          const en = L[i];
          if (en.state === "DYING" || en.state === "SPAWN" || en.uBusy > 0 || en.charge || en.windupTimer > 0) continue;
          const r = r41RoleOf(en);
          if (!r) continue;
          const lead = 6 + n % 6 * 4;
          if (have >= 2 ? r === role && n < 9 : n < 3) { if (en.attackCooldown > lead) { en.attackCooldown = lead; n++; } }
          else if (have >= 2 && r !== role && en.attackCooldown < third * 0.4) { en.attackCooldown += Math.round(third * 0.36); held++; }
        }
        X.cut[beat] += n;
        X.held += held;
        X.log.push({ tick: g.tick, beat, role, n, held, have });
        if (X.log.length > 36) X.log.shift();
      }
      // 동래성 60초 수성전: 20 · 40 · 52초에 총공세(증원 + 창칼 일제 돌격)
      const SG = g.r41x && g.r41x.siege;
      if (K.siege && SG && SG.phase === "run" && X.siege < K.siege.length && SG.t >= K.siege[X.siege]) {
        X.siege++;
        g.waves.push(8);
        X.surgeAt = g.tick;
        X.surgeT = g.tick + 200;
        let n = 0;
        for (let i = 0; i < L.length; i++) { const en = L[i]; if (en.state === "DYING" || en.state === "SPAWN" || en.uBusy > 0 || en.charge || r41RoleOf(en) === "ranged" || !r41RoleOf(en)) continue; if (en.attackCooldown > 8 + n % 8 * 3) { en.attackCooldown = 8 + n % 8 * 3; n++; } }
        g.flashAlpha = Math.max(g.flashAlpha, 0.2);
        g.flashColor = "#7f1d1d";
        g.trauma = Math.max(g.trauma, 0.45);
        g.r41alert = g.tick + 150;
        sfx("warHorn", { v: 0.85, r: 0.8 });
        addDamagePopup(p.x, p.z, p.y + 156, "왜군 총공세!", true, "성벽을 지켜라 — 남은 " + Math.max(0, Math.ceil((SG.max - SG.t) / 60)) + "초", 0, "#fca5a5");
        X.log.push({ tick: g.tick, siege: X.siege, n });
      }
    };

    // ── 화면 중앙 스테이지 콜아웃: 스테이지 시작 · 막 전환(화면 겹침일 뿐 — 입력 · 판정은 그대로)
    const r41Callout = (C) => {
      const g = gameRef.current;
      if (!R41_CALL.on || !C) return false;
      C.key = "c" + (g.r41callN = (g.r41callN || 0) + 1);
      g.r41call = { kind: C.kind, t0: performance.now(), tick: g.tick };
      (g.r41callLog || (g.r41callLog = [])).push({ kind: C.kind, no: C.no, leg: C.leg, title: C.title, sub: C.sub, year: C.year, tick: g.tick });
      if (g.r41callLog.length > 24) g.r41callLog.shift();
      setR41Call(C);
      sfx("warHorn", { v: C.kind === "stage" ? 0.5 : 0.3, r: 1.3 });
      return true;
    };
    // 막 문구(옛 상단 토스트로 가던 것): 이번 구역 돌입의 콜아웃이 가져다 쓴다
    const r41ActNote = (g, act) => { g.r41act = { act, tick: g.tick, st: R39_CUR_STAGE }; };
    const r41OnEngageP5b = (g, zi) => {
      const A = g.r41act && g.r41act.tick === g.tick ? g.r41act.act : null;
      g.r41act = null;
      const el = g.tick - (g._call41t != null ? g._call41t : -9999), C = r41CallText(R39_CUR_STAGE, zi, A);
      if (zi === 0 && el < R41_CALL.gap) { // 스테이지 콜아웃이 방금 떴다: 막 문구가 따로 있으면 그 뒤에 잇고, 없으면 생략(같은 내용)
        if (A && el < 126) addTimer(126 - el, () => { if (syncRef.current.gameState === "PLAYING") r41Callout(C); });
        else if (A) r41Callout(C);
        return;
      }
      r41Callout(C);
    };
    const r41CallEl = (C, state) => !C || state !== "PLAYING" ? null : C.kind === "unlock" ? React.createElement("div", { key: C.key, className: "r41-call r41-call-unlock", "data-testid": "unlock-callout", "data-kind": "unlock", "data-step": C.step }, // [P5-D] 4 · 5단 해금의 대형 콜아웃
      React.createElement("div", { className: "r41-call-ink" }),
      React.createElement("div", { className: "r41-call-title" }, C.title),
      React.createElement("div", { className: "r41-call-keys" }, React.createElement("kbd", null, C.keys[0]), React.createElement("b", null, C.keys[1])),
      React.createElement("div", { className: "r41-call-sub" }, C.sub)) : React.createElement("div", { key: C.key, className: "r41-call" + (C.kind === "stage" ? " r41-call-stage" : ""), "data-testid": "stage-callout", "data-kind": C.kind },
      React.createElement("div", { className: "r41-call-ink" }),
      React.createElement("div", { className: "r41-call-no" }, "STAGE ", React.createElement("b", null, C.no), C.leg ? React.createElement("i", null, C.leg) : null, C.year ? React.createElement("em", null, C.year) : null),
      React.createElement("div", { className: "r41-call-title" }, C.title),
      C.sub ? React.createElement("div", { className: "r41-call-sub" }, C.sub) : null);

    // ── HUD: K.O. 엠블럼(우측 상단) · 콤보 단수 표시(주인공 패널) · 공격 버튼의 단수 점
    const r41KoEl = (hud) => {
      const n = hud.ko || 0, R = r41KoRank(n), N = r41KoNext(n);
      const pct = N ? Math.round(100 * (n - N.prev) / Math.max(1, N.next - N.prev)) : 100;
      return React.createElement("div", { className: "r41-ko" + (hud.koMile ? " r41-ko-mile" : "") + (n >= 100 ? " r41-ko-hot" : ""), "data-testid": "hud-ko", "data-ko": n, "data-mile": hud.koMile || 0, "data-rank": R ? R[1] : "" },
        React.createElement("span", { className: "r41-ko-em" }, React.createElement("b", null, "擊")),
        React.createElement("span", { className: "r41-ko-body" },
          React.createElement("span", { className: "r41-ko-lab" }, "K.O.", R ? React.createElement("i", null, R[1]) : null),
          React.createElement("b", { className: "r41-ko-num", key: n }, n),
          React.createElement("span", { className: "r41-ko-gauge" }, React.createElement("i", { style: { width: pct + "%" } })),
          React.createElement("span", { className: "r41-ko-next" }, hud.combo > 1 ? React.createElement("b", { className: "r41-ko-hit", "data-testid": "hud-combo-hit", "data-combo": hud.combo }, hud.combo, "연격") : null, React.createElement("i", null, N ? "▸ " + N.next : "MAX"))), // [P5-D] 연격 수(옛 영문 콤보 등급 자리)를 K.O. 엠블럼에 통합
        hud.koMile ? React.createElement("span", { className: "r41-ko-flag", key: "m" + hud.koMile, "data-testid": "hud-ko-mile" }, hud.koMile, " K.O.!", (r41KoRank(hud.koMile) ? React.createElement("small", null, r41KoRank(hud.koMile)[1]) : null)) : null);
    };
    const r41ComboEl = (hud) => {
      const C = hud.combo41 || { max: 3, byLv: 3, byT: 3, reso: 3 }, N = hud.next41 || null;
      const pip = (step, lv, tier) => {
        const open = C.max >= step, st = !open ? "lock" : step >= 4 && C.reso >= step ? "reso" : step >= 4 && C.byLv < step ? "early" : "open";
        return React.createElement("span", { key: step, className: "r41-cb-p " + R41_CB_CLS[st], "data-step": step, "data-state": st },
          React.createElement("b", null, step, "단"),
          step === 3 ? null : React.createElement("small", null, st === "lock" ? "🔒 LV." + lv + " · TI." + tier : st === "early" ? "TI." + tier + " 선행" : st === "reso" ? "공명" : "해금"));
      };
      return React.createElement(React.Fragment, null, React.createElement("div", { className: "r41-cb", "data-testid": "hud-combo-steps", "data-max": C.max, "data-reso": C.reso },
        React.createElement("span", { className: "r41-cb-lab" }, "연격"),
        pip(3, 1, 1), pip(4, R41_COMBO.lv4, R41_COMBO.tier4), pip(5, R41_COMBO.lv5, R41_COMBO.tier5)),
        N ? React.createElement("div", { className: "r41-cb-next", "data-testid": "hud-combo-next", "data-step": N.step, "data-kills": N.kills }, N.open ? N.step + "단 공명까지 " : "다음 단까지 ", React.createElement("b", null, N.kills), "격파") : null); // [P5-D] 다음 단까지 남은 격파 수
    };
    const r41PadPips = (hud) => {
      const m = (hud.combo41 || { max: 3 }).max;
      return React.createElement("span", { className: "r41-pp", "data-testid": "pad-combo-pips", "data-max": m }, [1, 2, 3, 4, 5].map((k) => React.createElement("i", { key: k, className: k <= m ? "r41-pp-on" : "r41-pp-off" })));
    };

    // ── 행주산성의 백성: 투석(돌이 포물선으로 날아가 맞는 순간 피해 · 흙먼지 · 돌 조각)
    const r41StoneThrow = (g, e, en, k) => {
      const s = R41_STONE[R41_STONE_I.v++ % R41_STONE.length];
      const T = e.K.stoneT || 20, x0 = e.x + e.face * 30, y0 = 98, ty = en === g.boss ? 84 : 46;
      s.on = true; s.x = x0; s.z = e.z; s.y = y0; s.dir = e.face; s.rot = 0; s.t = T; s.tgt = en; s.k = k; s.seed = Math.random() * 10;
      s.vx = (en.x - x0) / T;
      s.vz = (en.z - e.z) / T;
      s.vy = (ty - y0) / T + 0.5 * R41_GUN.grav * T;
      R41_STONE_STAT.thrown++;
      sfx("throw", { v: 0.5 });
    };
    const r41StoneTick = (g) => {
      const L = R41_STONE;
      for (let i = 0; i < L.length; i++) {
        const s = L[i];
        if (!s.on) continue;
        s.x += s.vx; s.z += s.vz; s.vy -= R41_GUN.grav; s.y += s.vy; s.rot += 0.42 * s.dir;
        if (--s.t > 0 && s.y > 0) continue;
        s.on = false;
        const en = s.tgt;
        const alive = en && en.state !== "DYING" && (en === g.boss ? g.bossActive && !en.dying : g.enemies.includes(en));
        if (alive && Math.abs(en.x - s.x) < 76 && Math.abs(en.z - s.z) < 44) {
          r40AllyStrike(g, en, s.k);
          en.hitStun = Math.max(en.hitStun || 0, 16);
          R41_STONE_STAT.hits++;
          spawnShards(s.x, s.z, 44, 5, s.dir);
          sfx("guard", { v: 0.4, r: 0.72 });
        }
        spawnDust(s.x, s.z, 4, 2.4);
        addShock(s.x, s.z, "#a8a29e", 44, 10);
        s.tgt = null;
      }
    };

    // ── 이성계 저격 전경: 코드 실루엣 대신 원화(조준 → 발사). 원화가 없거나 아직 못 받았으면 false → 옛 실루엣
    const r41SnipeFg = (S, N, now, pull) => {
      const aim = r41Img("assets/fx/r41_snipe_ysg_aim.webp"), fire = r41Img("assets/fx/r41_snipe_ysg_fire.webp");
      if (!aim || !fire) { R41_SNIPE_AT.x = 300; R41_SNIPE_AT.y = 330; return false; }
      const F = R41_SNIPE_FG, shot = N.phase === "result";
      const k = shot ? Math.min(1, (now - N.tr) / 180) : 0;
      const br = Math.sin(now / 520) * 2; // 숨
      const x = F.x - (shot ? 12 * (1 - k) : 7 * pull), y = F.y + br + (shot ? -4 * (1 - k) : 3 * pull);
      S.save();
      S.imageSmoothingEnabled = true;
      S.fillStyle = "rgba(0,0,0,0.38)";
      S.fillRect(0, C40_H - 26, 430, 26);
      S.drawImage(shot ? fire : aim, x, y, 512 * F.sc, 512 * F.sc);
      S.restore();
      R41_SNIPE_AT.x = x + F.bow[0] * F.sc;
      R41_SNIPE_AT.y = y + F.bow[1] * F.sc;
      F.n++;
      F.last = shot ? "fire" : "aim";
      return true;
    };

    // ── 1945 최종 사령관: 페이즈 표 · 패턴 목록 · 문구(기갑 대장군의 것과 분리)
    const r41F45Phase = (g, b, n) => {
      if (!r41F45On()) return null;
      const P = R41_F45.phases[n];
      b._r40pat = P.patterns;
      g.r40bossLabels = R41_F45.labels;
      return P;
    };
    const r41F45PhaseFx = (g, b, n) => {
      if (!r41F45On()) return;
      const P = R41_F45.pal, now = performance.now();
      b._f45fx = "f45burst";
      b._f45fxT = g.tick;
      for (let i = 0; i < 6; i++) r41InkPush({ follow: false, x: b.x, y: b.z - 96, rx: 150 + i * 22, ry: 120, rot: i * 1.05, a0: Math.PI * 1.1, a1: -0.2, w: 28, dir: i % 2 ? 1 : -1, ms: 380, delay: i * 26, lvl: 3, pal: P }, now);
      r41Splat(b.x, b.z - 100, 1, 14, P, 1.8, now);
      r41Splat(b.x, b.z - 100, -1, 14, P, 1.8, now);
      g.r41pool = { x: b.x, z: b.z, t0: now, ms: 1200, r: 460, pal: P };
      g.flashColor = "#7f1d1d";
    };

    // ── 매 틱(r41P5Tick 바로 뒤): 콤보 단수 감시 · 콜아웃 · 압박 · 투석 · 최종 사령관
    const r41P5bTick = (g) => {
      if (g.player._r41fin5 && !(g.player.attackTimer > 0)) g.player._r41fin5 = false; // 5단 마무리의 잔심이 끝났다
      r41ComboWatch(g);
      if ((g._call41 !== R39_CUR_STAGE || g.tick < g._call41t) && g.tick > 6) { g._call41 = R39_CUR_STAGE; g._call41t = g.tick; r41Callout(r41CallText(R39_CUR_STAGE, -1)); } // 스테이지가 바뀌었거나 새 판(틱이 되돌아감)
      if (g.r41act && g.tick > g.r41act.tick + 1) { const A = g.r41act; g.r41act = null; if (A.st === R39_CUR_STAGE) r41Callout(r41CallText(R39_CUR_STAGE, Math.min(3, g.zoneIdx), A.act)); } // 구역 돌입 밖에서 온 막 문구
      r41PressTick(g);
      r41StoneTick(g);
      const b = g.boss;
      if (g.bossActive && b && !b.dying && b._f45 !== 1 && r41F45On()) {
        b._f45 = 1;
        r41F45Phase(g, b, b.phase || 1);
        b.patIdx = 0;
        addTimer(150, () => setCompanionBubble(R41_F45.intro, 260));
      }
    };
