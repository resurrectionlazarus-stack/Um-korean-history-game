    // ═══════════ [R40 P7] 플레이테스트 확정 개선(STEP 3) — App 범위 ═══════════
    // ① '냄비 치는 소리' 대신: 묵직한 검격(새 녹음 절단 타격을 낮게) + 둔탁한 타격(R36 묵직한 퍽). 새 녹음을 못 쓰면 퍽만 — 쇠 울림(cutArmor)은 어디서도 틀지 않는다
    const r40HeavyHit = (x, v) => {
      const E = r37();
      const ok = !!(E && E.play("sfx_sword_cut_hit", { pan: r37Pan(x), v: v || 1, r: 0.84 }));
      sfx("thudHeavy", { v: (ok ? 0.55 : 0.95) * (v || 1) });
      const g = gameRef.current;
      g.r40heavyHit = (g.r40heavyHit || 0) + 1;
      return ok;
    };
    // ② 연표 봉인(20초): 남은 시간 숫자 · 경고 구간(마지막 5초 — 붉은 글씨 + 초마다 알림음) · 속결 보너스(옛 제한 시간 5초 안에 풀면 점수 + 칭호)
    const r40SealIvRef = useRef(null);
    const r40SealTickStop = () => { clearInterval(r40SealIvRef.current); r40SealIvRef.current = null; };
    const r40SealTickStart = (T) => {
      r40SealTickStop();
      let last = -1;
      const paint = () => {
        const el = document.querySelector('[data-testid="seal-sec"]');
        if (!el || T.phase !== "ask") return;
        const left = Math.max(0, Math.ceil((T.ms - (performance.now() - T.t0)) / 1000));
        const warn = left <= R39_SEAL.warn;
        el.textContent = warn ? "⚠ 남은 시간 " + left + "초 — 서둘러요!" : "남은 시간 " + left + "초";
        el.style.color = warn ? "#fca5a5" : "";
        el.setAttribute("data-warn", warn ? "1" : "0");
        el.setAttribute("data-left", String(left));
        if (warn && left !== last && left > 0) sfx("ui");
        last = left;
      };
      r40SealIvRef.current = setInterval(paint, 200);
      setTimeout(paint, 40);
    };
    const r40SealDone = (g, T, pass) => {
      r40SealTickStop();
      const sec = (performance.now() - T.t0) / 1000;
      g.r40sealSec = sec;
      if (pass && sec <= R39_SEAL.fast) {
        g.stats.score += R39_SEAL.fastScore;
        g.r40sealFast = (g.r40sealFast || 0) + 1;
        r40Save((sv) => { if (!sv.titles.includes("번개 봉인자")) sv.titles.push("번개 봉인자"); });
        addTimer(100, () => { const p = gameRef.current.player; addDamagePopup(p.x, p.z, p.y + 170, "⚡ 번개 봉인!", true, sec.toFixed(1) + "초 · +" + R39_SEAL.fastScore.toLocaleString() + " · 칭호 「번개 봉인자」", 0, "#fde047"); });
      }
    };
    // ④ 이순신 함대 지원 포격 — ST.7 임진왜란 구역(1 · 2막)에서 권율이 각성(U)하거나 무기가 3단계로 각성하면 바다에서 화포가 날아온다(15초에 한 번)
    const r40NavalSupport = (g, why) => {
      const X = g.r40x;
      if (R39_CUR_STAGE !== 7 || !X || g.zoneIdx > 1 || g.bossActive || g.tick < (X.navyCd || 0) || syncRef.current.gameState !== "PLAYING") return false;
      X.navyCd = g.tick + 900;
      X.navy = (X.navy || 0) + 1;
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 176, "이순신 함대 지원 포격!", true, why === "weapon" ? "무기 3단계 각성 — 바다에서 날아온 화포" : "각성 — 바다에서 날아온 화포", 0, "#7dd3fc");
      sfx("warHorn", { v: 0.8, r: 1.2 });
      if (X.navy === 1) addTimer(120, () => setCompanionBubble("📜 이순신 장군의 조선 수군은 판옥선의 화포(천자 · 지자총통)로 왜군의 배를 부수고 바닷길을 끊었어요. 뭍에서 싸우는 조선군에게도 큰 힘이 되었지요!", 260));
      const picks = [];
      for (let i = 0; i < g.enemies.length && picks.length < 4; i++) { const en = g.enemies[i]; if (en.state !== "DYING" && en.state !== "SPAWN" && Math.abs(en.x - p.x) < VIEW_W) picks.push(en); }
      for (let i = 0; i < 4; i++) addTimer(16 + i * 9, () => {
        const gg = gameRef.current;
        const en = picks[i] && picks[i].hp > 0 && picks[i].state !== "DYING" ? picks[i] : null;
        const x = en ? en.x : gg.player.x + gg.player.facing * (150 + i * 80), z = en ? en.z : clamp(gg.player.z + (i % 2 ? 30 : -30), 356, 480);
        r40Fx("r40_singijeon_rocket", x - 153, z, 189, 1, 9, 0.89, 1, 0, 1, 17, -21); // 비스듬히 떨어지는 포탄(신기전 원화)
        addTimer(9, () => {
          const g2 = gameRef.current;
          explode(x, z, 22, 1.5, "#fb923c");
          r40Fx("r40_bomb_explosion", x, z, 34, 0.55, 20, 0, 1, 0, 0.95);
          sfx("bombBlast", { v: 0.65 });
          addTrauma(0.14);
          for (let k = 0; k < g2.enemies.length; k++) {
            const e2 = g2.enemies[k];
            if (e2.state === "DYING" || e2.state === "SPAWN" || Math.abs(e2.x - x) > 112 || Math.abs(e2.z - z) > 60) continue;
            applyDamageToEnemy(e2, 0.9, 7, 6, 1, false, e2.x >= x ? 1 : -1);
            e2.hitStun = Math.max(e2.hitStun || 0, 40);
            X.navyHits = (X.navyHits || 0) + 1;
          }
        });
      });
      return true;
    };
    const r40OnUlt = (g) => { r40NavalSupport(g, "ult"); };
    const r40OnWeaponAwaken = (g, tier) => { if (tier >= 3) addTimer(150, () => r40NavalSupport(gameRef.current, "weapon")); };
    // ④ 구역 돌입 — 스테이지 웨이브 덮어쓰기(engageZone 이 g.waves 를 채운 다음 틱에)
    const r40OnEngageP7 = (g, zi) => {
      const W = !g.r40rush && R40_WAVES[R39_CUR_STAGE] && R40_WAVES[R39_CUR_STAGE][zi];
      if (W) addTimer(1, () => { const gg = gameRef.current; if (gg.zoneIdx === zi && gg.zoneState === "LOCKED") { gg.waves = W.slice(); gg.r40waveLog = (gg.r40waveLog || []).concat([{ stage: R39_CUR_STAGE, zone: zi, waves: W.slice() }]); } });
      if (R39_CUR_STAGE === 7 && zi === 0) addTimer(70, () => setPlayerBubble("⚠️ 왜군이 끝없이 몰려온다 — 숨 돌릴 틈이 없다!", 150));
      if (R39_CUR_STAGE === 8 && zi === 3) addTimer(150, () => setCompanionBubble("📜 우금치 — 농민군은 수십 차례 고개를 향해 달려 올랐어요. 신식 총과 기관포 앞에서도 물러서지 않았지요.", 250));
    };
    // ⑤ 매 틱 — 주인공 총탄(홍범도 · 김원봉)의 총구 불꽃: 무기 등급이 오를수록 크고 길다
    const r40TickP7 = (g) => {
      if (g.era !== 6) return;
      const PR = g.projectiles;
      for (let i = 0; i < PR.length; i++) {
        const q = PR[i];
        if (q._r40) continue;
        q._r40 = 1;
        if (q.cross || q.r40ref || q.eraNum !== 6) continue;
        const F = R40_TIER_FX[r40Tier(g)];
        r40Fx("r40_muzzle_tracer", q.x + (q.vx >= 0 ? 30 : -30), q.z, (q.y || 54) + 4, F.muzzle, 6 + r40Tier(g), 0, q.vx >= 0 ? 1 : -1, 1, F.muzzle * 1.15);
      }
    };
