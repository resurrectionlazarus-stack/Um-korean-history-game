    // ═══════════ [R41 P5] 289장 마스터 아트 연결(App 범위) ═══════════
    const r41HA = (g) => { const d = g.quality.dpr || 1; return (r40ArtView(eraAssetsAny(g.era, d), d) || {}).hero || null; };
    // 총구(발사 원점)의 월드 자리 — 리그가 있으면 지금 자세의 실제 총열 끝, 없으면 예전 자리(몸 앞 60px)
    const r41MuzPt = (g, p, dir, yOff) => {
      const HA = r41HA(g);
      const name = p._r31pose && g.tick < p._r31pose.until ? p._r31pose.name : p._assetFrame || "idle";
      const M = HA ? r41MuzzleOf(HA, name, Math.max(1, Math.min(3, g.stats.weaponTier || 1)), 0) : null;
      if (!M) return { x: p.x + dir * 60, up: yOff || 58, ang: 0, rig: false, pose: null };
      return { x: p.x + dir * M.dx, up: M.up, ang: M.ang, rig: true, pose: M.pose };
    };
    // 강타 자세: atk_prep 3틱(50ms) 응축 → 타격 장(남은 시간 동안 유지)
    const r41PoseSeq = (g, p, name, ticks) => {
      if (!r41Pose(g, p, ["atk_prep"], R41_CHOREO.prepT, 0)) return r41Pose(g, p, [name, "atk2"], ticks, 0);
      addTimer(R41_CHOREO.prepT, () => { const g3 = gameRef.current, p3 = g3.player; if (p3.attackTimer > 0 && !(p3.downTimer > 0)) r41Pose(g3, p3, [name, "atk2"], Math.max(4, ticks - R41_CHOREO.prepT), 0); });
      return "atk_prep";
    };
    // 콤보 수묵 이펙트(원화): 3타 = 초승달 호 · 4타 = 회전 고리 — 주인공 색에 묻히지 않게 일반 합성(먹색이 살아 있다)
    //  크기는 단수별 타격 계층(R41_STEP.fx)을 따른다 — 3단 < 4단 < 5단. 코드 그림 층(충격 고리 · 잔상 · 공명)은 r41StepFx(r41_app_p5b.js)
    const r41ComboFx = (g, p, step) => {
      const k = (R41_STEP[step] || { fx: 1 }).fx;
      const e = step === 3 ? r40Fx("r41_fx_combo3_arc", p.x + p.facing * 74, p.z, p.y + 64, 0.8, 14, 0, p.facing, 2, k) : step === 4 ? r40Fx("r41_fx_combo4_spin", p.x, p.z, p.y + 58, 0.7, 18, 0, p.facing, 2, k) : null;
      if (e) g.r41cfx = (g.r41cfx || 0) + 1;
      if (step >= 3) r41StepFx(g, p, step);
    };
    // 5타 마무리: 땅이 갈라지는 크레이터 + 성물 「의열단 폭탄」의 추가 폭발
    const r41FinFx = (g, p) => {
      if (r40Fx("r41_fx_combo5_crater", p.x + p.facing * 150, p.z, 8, 0.85, 28, 0, p.facing, 2, R41_STEP[5].fx)) g.r41cfx = (g.r41cfx || 0) + 1;
      r41StepFx(g, p, 5);
      r41StepFeel(g, p, 5, true);
      r41UiBomb(g, p.x + p.facing * 170, p.z);
    };
    const r41UiBomb = (g, x, z) => {
      if (!r40Has("uibomb")) return;
      addTimer(9, () => { const g3 = gameRef.current; r41Blast(g3, x, z, 0.85); g3.r41uibomb = (g3.r41uibomb || 0) + 1; });
    };
    // 필살기: ult_cast 자세 + 대형 수묵 FX(몸 뒤 층에 그린다) · 화면 섬광은 낮춘다(주인공이 하얗게 뭉개지지 않게)
    const r41UltArt = (g, trueUlt) => {
      const p = g.player;
      r41Pose(g, p, ["ult_cast"], R41_CHOREO.ult, 3);
      const nm = R41_ULTFX[R39_CUR_STAGE];
      const SA = r40SA();
      if (!nm || !SA || !SA.fx["r41_ultfx_" + nm]) return;
      g.r41ultArt = { name: "r41_ultfx_" + nm, t0: performance.now() + 140, ms: trueUlt ? 1150 : 950, x: p.x + p.facing * 150, z: p.z, dir: p.facing };
      g.flashAlpha = Math.min(g.flashAlpha, 0.34);
      g.r41ults = (g.r41ults || 0) + 1;
    };
    // 보스 경고 배너(화면 겹침만 — 입력을 잠그지 않는다. 시계 시간으로 지운다)
    const r41BossIn = (g, slot) => {
      const B = R41_BOSSIN[R39_CUR_STAGE];
      const nm = B && B[slot];
      if (!nm || !r41Has("assets/fx/r41_bossin_" + nm + ".webp")) return false;
      g.r41banner = { name: nm, slot, t0: performance.now() };
      g.r41banners = (g.r41banners || []).concat([slot + ":" + nm]).slice(-8);
      sfx("warHorn", { v: 0.6, r: 0.9 });
      return true;
    };
    // 매 틱(총기 틱의 맨 앞에서 부른다): 낱장 미리 받기 · 보스 배너 · 행주산성의 백성 · 막 표식
    const r41P5Tick = (g) => {
      const p = g.player;
      if (g._warm41 !== R39_CUR_STAGE && state.manifest) { g._warm41 = R39_CUR_STAGE; r41WarmStage(R39_CUR_STAGE); g._bb41 = null; g._p2b41 = false; }
      R41_ACT.on = !!r41MobAct(g, "x");
      const b = g.boss;
      if (g.bossActive && b && !b.dying) {
        if (g._bb41 !== b) { g._bb41 = b; g._p2b41 = false; r41BossIn(g, "boss"); }
        if (b._r40p2 && !g._p2b41) { g._p2b41 = true; r41BossIn(g, "phase2"); }
      }
      if ((g.tick & 7) === 0) for (let i = 0; i < g.enemies.length; i++) { const e = g.enemies[i]; if (e.isMidBoss && !e._b41 && e.state !== "SPAWN") { e._b41 = true; r41BossIn(g, "mid" + Math.min(3, g.zoneIdx)); } }
      if (g.r41banner && performance.now() - g.r41banner.t0 > R41_BANNER.guard) g.r41banner = null;
      // 행주대첩(7번 3막): 돌을 나르던 백성들이 함께 싸운다
      if (R39_CUR_STAGE === 7 && g.zoneIdx === 2 && g.zoneState === "LOCKED" && g._women41 !== g.zoneIdx && r41Has("assets/mob/st07_haengju_women_idle.webp")) {
        g._women41 = g.zoneIdx;
        for (let i = 0; i < 3; i++) r41Ally(g, "women", p.x - 150 - i * 46, 372 + i * 36, i ? null : { name: "행주산성의 백성" });
        setCompanionBubble("📜 행주산성 — 백성들도 돌을 날라 함께 싸웠다고 전해져요. ('행주치마'가 여기서 나왔다는 이야기는 훗날 생긴 설화예요.)", 240);
      }
      if (g.zoneIdx !== 2) g._women41 = -1;
    };
