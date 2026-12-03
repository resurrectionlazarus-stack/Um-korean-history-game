    // ═══════════ [R41 P5] P5-G 연출 2건(App 범위) ═══════════
    // ── ① 김원봉 이동 잔상: 매 틱(수성전 틱 바로 앞) — 움직임 갈래(달리기 · 점프 · 회피 / 대시 · 교차 연사)를 읽어
    //    어두운 코트 잔상(p.ghosts · shadow) · 기류 띠 점(링 버퍼) · 탄피 물리(고정 풀)를 갱신한다. 새 배열 · 캔버스를 만들지 않는다
    const r41gKwbTick = (g) => {
      const K = R41G_KW, p = g.player;
      K.on = R39_CUR_STAGE === R41_KWB.stage && !!r41Gun();
      if (!K.on) { K.lx = null; return; }
      for (let i = 0; i < K.caseN; i++) {
        const c = R41G_CASE[i];
        if (!c.on) continue;
        c.t++; c.x += c.vx; c.z += c.vz; c.y += c.vy; c.vy -= K.grav; c.r += c.vr;
        if (c.y <= 0) { c.y = 0; if (c.b++ < 1) { c.vy = -c.vy * 0.38; c.vx *= 0.5; c.vr *= 0.5; } else { c.vy = 0; c.vx *= 0.8; c.vr *= 0.7; } }
        if (c.t >= K.caseLife) c.on = false;
      }
      const lx = K.lx == null ? p.x : K.lx, lz = K.lz == null ? p.z : K.lz, sp = Math.abs(p.x - lx) + Math.abs(p.z - lz);
      K.lx = p.x; K.lz = p.z;
      const P = p._r31pose && p._r31pose.until > g.tick ? p._r31pose.name : null;
      const mode = p.downTimer > 0 ? null : P === "crossfire" ? "cross" : P === "slide" || P === "step" || sp > 11 ? "dash" : p.y > 6 ? "air" : sp > 1.2 ? "run" : null;
      if (!mode) return;
      const q = R41G_PTS[R41G_PI.v];
      R41G_PI.v = (R41G_PI.v + 1) % K.n;
      q.x = p.x - p.facing * (mode === "cross" ? 0 : 12); q.z = p.z; q.y = p.y; q.t = g.tick;
      q.ox = mode === "cross" ? Math.sin(g.tick * 0.9) * 26 : 0;
      R41G_STAT.trailPts++;
      K.gt = (K.gt || 0) + 1;
      if (K.gt % K.every[mode]) return;
      const off = mode === "cross" ? (K.gt % 2 ? 10 : -10) : 0;
      p.ghosts.push({ x: p.x + off, z: p.z, y: p.y, facing: p.facing, anim: "run", fi: 0, name: P || p._assetFrame || "run", alpha: K.alpha[mode], shadow: true, k41g: 1 });
      R41G_STAT.ghost[mode]++;
    };
    // 사격마다 황금 탄피 하나(총구 뒤로 튀어 오른다)
    const r41gCasing = (g, p, dir, Z) => {
      const K = R41G_KW;
      if (!K.on) return;
      const c = R41G_CASE[R41G_CI.v];
      R41G_CI.v = (R41G_CI.v + 1) % K.caseN;
      c.on = true; c.t = 0; c.b = 0;
      c.x = (Z ? Z.x : p.x) - dir * 6; c.z = p.z + 2; c.y = p.y + (Z ? Z.up : 70) - 4;
      c.vx = -dir * (1.6 + Math.random() * 1.8); c.vy = 3.2 + Math.random() * 2.2; c.vz = (Math.random() - 0.5) * 0.8;
      c.r = Math.random() * 6; c.vr = (Math.random() - 0.5) * 0.9;
      R41G_STAT.caseSpawn++;
    };
    // ── ② 최종 엔딩 · 감사 샷 그리기: paint41 샷끼리 0.9초 크로스페이드(앞 샷의 끝 장면 위로 새 샷이 서서히) · 컷씬의 처음 = 먹빛에서 · 끝 = 먹빛으로
    const R41G_OFF = { cv: null, x: null };
    const r41gFrame = (S, R, sh, t, now) => {
      const A = (p) => p ? r40CineArt(p) || r41Img(p) || null : null;
      const u = Math.min(1, t * 1000 / sh.d), XF = R41G_END.xf;
      const prev = R.i > 0 ? R.shots[R.i - 1] : null;
      let drew;
      if (prev && prev.paint41 && t < XF) {
        prev.paint41(S, prev.d / 1000 + t, 1, A);
        const W = S.canvas.width, H = S.canvas.height;
        let O = R41G_OFF.cv;
        if (!O) { O = R41G_OFF.cv = document.createElement("canvas"); R41G_OFF.x = O.getContext("2d"); }
        if (O.width !== W || O.height !== H) { O.width = W; O.height = H; }
        const X = R41G_OFF.x;
        X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.setTransform(W / C40_W, 0, 0, H / C40_H, 0, 0);
        drew = sh.paint41(X, t, u, A);
        S.save(); S.setTransform(1, 0, 0, 1, 0, 0); S.globalAlpha = r41gE(t / XF); S.drawImage(O, 0, 0); S.restore();
        R41G_STAT.xf++;
      } else drew = sh.paint41(S, t, u, A);
      if (drew) { R.artFrames = (R.artFrames || 0) + 1; R41_CINE_SEEN[R.key + ":" + R.i] = (R41_CINE_SEEN[R.key + ":" + R.i] || 0) + 1; }
      if (R.i === 0) c40Fade(S, 1 - t / R41G_END.inS, "#000");
      if (R.i === R.shots.length - 1) { const o = (sh.out41 || R41G_END.outS * 1000); c40Fade(S, (t * 1000 - (sh.d - o)) / o, "#000"); }
    };
