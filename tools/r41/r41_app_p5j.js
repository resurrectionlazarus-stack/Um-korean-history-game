    // ═══════════ [R41 P5] P5-J 아이폰 가로(Safari) 실기 피드백 — App 범위 ═══════════
    // 모바일 상단 바: 스테이지 번호 · 이름 옆에 지금 전투(구역 이름) · 하트 — SCORE · HI · 격파 · DEV 는 일시정지 창으로
    const r41jHdr = (hud, stUi) => {
      if (!R41J_MOBILE.on) return null;
      const Z = r39ZoneLabels(stUi) || [], zo = Z.length ? Z[Math.max(0, Math.min(Z.length - 1, hud.zone | 0))] : null;
      R41J_STAT.hdr++;
      return React.createElement(React.Fragment, null,
        zo ? React.createElement("span", { className: "r41j-zone", "data-testid": "hdr-zone" }, "⚔ ", zo.label) : null,
        React.createElement("span", { className: "r41j-hp", "data-testid": "hdr-hp", "aria-label": "목숨 " + hud.lives }, "♥".repeat(Math.max(0, hud.lives)), React.createElement("i", null, "♥".repeat(Math.max(0, 3 - hud.lives)))));
    };
    const r41jPauseStats = (hud, hi, goal, dev, setDev) => React.createElement("div", { className: "r41j-pstat", "data-testid": "pause-stats" },
      React.createElement("span", null, "SCORE ", React.createElement("b", null, hud.score.toLocaleString())),
      React.createElement("span", null, "HI ", React.createElement("b", { className: "r41j-hi" }, hi.toLocaleString())),
      React.createElement("span", null, "격파 ", React.createElement("b", { className: "r41j-kill" }, Math.min(hud.kills, goal), "/", goal)),
      React.createElement("span", null, "K.O. ", React.createElement("b", null, hud.ko || 0)),
      React.createElement("button", { className: "r41j-pdev" + (dev ? " r41j-on" : ""), onClick: () => setDev((v) => !v), "data-testid": "pause-dev", "aria-label": "개발자 바(일시정지 창)" }, "DEV"));
    // 500 K.O. 단위(500 · 1000 · 1500 … 무한): 대형 깃발 + 가장자리 붓질 파동(r41jKoDraw) + 묵직한 북 세 번 + 함성
    const r41jKoFire = (g, n) => {
      g.r41jKo = { n, t0: performance.now() };
      R41J_KO.n++;
      R41J_KO.log.push({ n, tick: g.tick, stage: R39_CUR_STAGE });
      if (R41J_KO.log.length > 8) R41J_KO.log.shift();
      g.flashAlpha = Math.max(g.flashAlpha, 0.42);
      g.flashColor = "#b91c1c";
      g.trauma = Math.max(g.trauma, 1);
      sfx("thudCrush", { v: 1, r: 0.6 });
      setTimeout(() => sfx("thudHeavy", { v: 0.95, r: 0.52 }), 240);
      setTimeout(() => sfx("thudCrush", { v: 1, r: 0.5 }), 480);
      setTimeout(() => { if (!r37WarCry(8)) sfx("warCry", { v: 0.95 }); }, 300);
    };
    // 활 낱장(당김 · 발사 · 비행음)은 스테이지에 들어설 때 미리 받아 둔다(첫 당김이 비지 않게)
    useEffect(() => {
      const S = sfxRef.current;
      if (S && S.bow41) S.bow41("load");
    }, [r39StageUi]);
