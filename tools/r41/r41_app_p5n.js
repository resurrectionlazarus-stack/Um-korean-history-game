    // ═══════════ [R41 P5] P5-N 최종 실기 피드백 마감(App 범위) ═══════════
    // ① 보스 체력바 자리: 체력바의 기준 상자(게임 화면 = 레터박스 안)를 따로 재서 패드 사이 가운데에 놓는다(P5-L 은 화면 좌표를 그대로 써서 레터박스만큼 좁아졌다)
    const R41N_BP = { t: 0, v: null };
    const r41nBossPos = () => {
      const def = { left: "23%", right: "23%", bottom: 8 };
      if (!R41J_MOBILE.on) return def;
      const now = performance.now();
      if (R41N_BP.v && now - R41N_BP.t < 1000) return R41N_BP.v;
      try {
        const a = document.querySelector('[data-testid="pad-action"]'), d = document.querySelector('[data-testid="pad-dir"]'), el = document.querySelector("[data-r41l-boss]");
        const box = el && el.offsetParent;
        if (!a || !d || !box) return def; // 첫 그리기: 다음 HUD 갱신 때 다시 잰다(값을 붙들지 않는다)
        const ra = a.getBoundingClientRect(), rd = d.getBoundingClientRect(), C = box.getBoundingClientRect();
        const gap = ra.left - rd.right, w = Math.round(Math.min(gap - 24, C.width * 0.54));
        R41N_BP.t = now;
        if (w < 200) return R41N_BP.v = def;
        const mid = (ra.left + rd.right) / 2;
        R41N_BP.v = { left: Math.round(mid - w / 2 - C.left), right: Math.round(C.right - (mid + w / 2)), bottom: 8 };
        R41N_STAT.bar.pos++;
      } catch (e) { R41N_BP.v = def; }
      return R41N_BP.v;
    };
    // 체력바 머리줄: 배지 · 이름 · PHASE · HP 를 flex + gap 으로(줄어드는 것은 이름 글자 크기뿐 · 말줄임 없음)
    const R41N_FIT = { cv: null };
    const r41nFitPx = (txt, room) => {
      try {
        const cv = R41N_FIT.cv || (R41N_FIT.cv = document.createElement("canvas").getContext("2d"));
        cv.font = "900 10px system-ui, sans-serif";
        const w = cv.measureText(txt).width;
        if (w <= room) return 10;
        R41N_STAT.bar.shrink++;
        return Math.max(7, Math.floor(10 * room / w * 10) / 10);
      } catch (e) { return 10; }
    };
    const r41nBossHead = (hud) => {
      const B = hud.boss, P = R41N_BP.v, el = document.querySelector("[data-r41l-boss]");
      const W = el ? el.clientWidth - 16 : 300;
      const badge = B.mid ? null : "ERA BOSS", /* 중간 보스(석장리 동굴곰) = 배지 없이 한국어 이름만 */ ph = B.phase > 0 ? "PHASE " + B.phase + "/3" : null, hp = "HP " + B.hp.toLocaleString();
      let fixed = 0;
      try { const cv = R41N_FIT.cv || (R41N_FIT.cv = document.createElement("canvas").getContext("2d")); cv.font = "900 8px system-ui, sans-serif"; fixed += badge ? cv.measureText(badge).width + 12 : 0; cv.font = "900 10px system-ui, sans-serif"; fixed += (ph ? cv.measureText(ph).width : 0) + cv.measureText(hp).width + (ph ? 3 : 2) * 6 + 2; } catch (e) { fixed = 190; }
      const px = r41nFitPx(B.name, Math.max(40, W - fixed));
      R41N_STAT.bar.fit++;
      void P;
      return React.createElement("div", { className: "r41n-bh", "data-r41n-bh": "1" },
        badge ? React.createElement("span", { className: "r41n-bb" }, badge) : null,
        React.createElement("span", { className: "r41n-bn", style: px < 10 ? { fontSize: px + "px" } : null }, B.name),
        ph ? React.createElement("span", { className: "r41n-bp" }, ph) : null,
        React.createElement("span", { className: "r41n-bhp" }, hp));
    };
    // ⑥ 단비 첫 대형 포탈: 녹음을 1.24초부터 틀어 정점(원본 1.64초)이 0.40초 뒤에 오게 · 그 순간 시각 정점(r41nTick)
    const r41nPortalOpen = (g, b, I) => {
      if (R41N_OFF) return false;
      sfx("portalOpen1", { v: 1, off: R41N_PORTAL.off });
      const C = R41N_PORTAL, P = { t0: performance.now(), tick: g.tick, peak: 0, ang: [], lw: [], lr: [], sp: [] };
      for (let i = 0; i < C.lines; i++) { P.ang.push(i / C.lines * TAU + (Math.random() - 0.5) * 0.12); P.lw.push(6 + Math.random() * 14); P.lr.push(Math.random()); }
      for (let i = 0; i < C.sparks; i++) P.sp.push({ a: Math.random() * TAU, v: 0.18 + Math.random() * 0.34, life: 0.45 + Math.random() * 0.6, sz: 10 + Math.random() * 18 });
      g.r41nP = P;
      R41N_STAT.portal.open++;
      return true;
    };
    const r41nRelay = (g, I, i) => {
      if (R41N_OFF) return;
      const L = g.r41nR || (g.r41nR = []), S = I && I.slots && I.slots[i];
      if (S) for (const q of S) L.push({ t0: performance.now(), x: q.x, z: q.z });
      g.flashAlpha = Math.max(g.flashAlpha || 0, 0.26);
      g.flashColor = "#fffbeb";
      g.trauma = Math.max(g.trauma || 0, 0.32);
      R41N_STAT.portal.relay++;
    };
    const r41nTick = (g) => {
      if (R41N_OFF || !g) return;
      // ⑥ 포탈 정점: 슬로 0.35초 · 백금 섬광 · 강한 흔들림(스파크 · 링 · 대사는 r41nScreen 이 정점 시각으로 그린다)
      const P = g.r41nP;
      if (P && !P.peak && performance.now() - P.t0 >= R41N_PORTAL.peakMs) {
        P.peak = performance.now(); P.pt = g.tick;
        g.slowMo = Math.max(g.slowMo || 0, R41N_PORTAL.slow);
        g.flashAlpha = Math.max(g.flashAlpha || 0, 0.92);
        g.flashColor = "#fff8e1";
        g.trauma = Math.max(g.trauma || 0, 1);
        g.chromaticTimer = Math.max(g.chromaticTimer || 0, 8);
        R41N_STAT.portal.peak++;
        R41N_STAT.portal.syncMs = Math.round(P.peak - P.t0);
      }
      // ⑤ 우금치 1 ~ 3구역 개틀링 진지 증원(전투 중 · 동시 2 · 구역 총수 제한) — 4구역은 P5-L 증원(R41L_MG 를 더 촘촘히)
      if (R39_CUR_STAGE === 8 && g.zoneIdx < 3 && g.zoneState === "LOCKED" && !g.bossActive && !g.r40rush && (g.waves && g.waves.length || g.spawnQ && g.spawnQ.length)) { // 웨이브가 남아 있는 동안만(구역 막바지 · 빈 구역에는 증원 없음)
        const Z = R41N_MG.z[g.zoneIdx], M = g.r41nMg || (g.r41nMg = { next: 0, z: {} });
        const S = M.z[g.zoneIdx] || (M.z[g.zoneIdx] = { t: 0, n: 0 });
        S.t++;
        if (Z && S.t >= Z.from && (S.t - Z.from) % Z.every === 0 && S.n < Z.total) {
          const n = g.enemies.filter((e) => e.unit === "MG_NEST" && e.state !== "DYING").length;
          if (n < Z.max) {
            spawnEnemyAt(g.cameraX + VIEW_W - 70 - (S.n % 2) * 80, 384 + (S.n % 3) * 36, { unit: "MG_NEST" });
            S.n++;
            R41N_STAT.mg.spawn++;
            R41N_STAT.mg.byZone[g.zoneIdx] = (R41N_STAT.mg.byZone[g.zoneIdx] || 0) + 1;
          }
        }
      }
    };
