    // ═══════════ [R41 P3] 11스테이지 진행 · 2부 구성 · 오프닝/엔딩 컷신 · 서희 담판 미니게임(App 범위) ═══════════
    const r41Steps = (L) => (L || []).map((s) => s.cineBy === "snipe" ? { cineBy: () => { const r = gameRef.current.r40snipe; return r && r.res !== "dodge" ? "snipe_hit" : "snipe_dodge"; } } : s);
    // 스테이지 버프(지금은 서희 담판 3연승의 '강동 6주 가호' 하나)
    const r41GiveBuff = (g, key) => {
      if (key !== "gangdong") return;
      R41_BUFF = { key, name: "강동 6주 가호", takenK: 0.85, atkK: 1.1, slot: r41Slot(R39_CUR_STAGE) };
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 150, "강동 6주 가호!", true, "받는 피해 −15% · 공격력 +10%", 0, "#bae6fd");
      addTimer(30, () => setCompanionBubble("🛡 서희의 담판 3연승! 싸우지 않고 얻은 강동 6주가 우리를 지켜 줘요 — 이 스테이지 동안 받는 피해 −15% · 공격력 +10%", 240));
      (g.r41buffLog || (g.r41buffLog = [])).push({ key, tick: g.tick, stage: R39_CUR_STAGE });
    };
    const r41AfterOpening = (g, stage) => {
      if (stage === 6 && R41_MINI_RES.seohui && R41_MINI_RES.seohui.win) r41GiveBuff(g, "gangdong");
    };
    const r41Opening = (g, stage) => {
      const steps = R41_OPENING[stage];
      if (steps && r40CineOk(g)) addTimer(6, () => { if (syncRef.current.gameState === "PLAYING") r40RunSeq(r41Steps(steps), () => r41AfterOpening(gameRef.current, stage)); });
    };
    // 2부로 넘어가기(호란 → 양요): 스테이지 클리어가 아니다 — 등급 재료(부활 · 최대 콤보)는 이어 간다
    const r41ToLeg2 = (g, id) => {
      const rv = g.r40stageRevives, mc = g.r40stageMaxCombo;
      r39SetStage(id);
      g.r40stageRevives = rv;
      g.r40stageMaxCombo = mc;
      r39SoftCap(g.stats, g.era); // [P5-D] 2부도 스테이지 진입 = Lv.1 · 공격력은 시대 기준치(r39SetStage 가 되돌렸다 — +110 이월 없음)
      g.stats.hp = g.stats.maxHp;
      g.r41leg = 2;
      (g.r41legLog || (g.r41legLog = [])).push({ to: id, tick: g.tick });
      r40Checkpoint(g, R39_CUR_STAGE); // 중단 저장 → [이어하기]는 2부부터
      r41Opening(g, id);
      addTimer(40, () => setPlayerBubble("🔫 1866년 강화도 — 포수 양헌수! 사격(J) · 구르기(K) · 폭약(L)", 190));
    };
    // ── 서희의 외교 담판(993): 소손녕의 억지 3개를 카드로 논파. 틀리면 힌트를 보고 다시 — 한 번도 안 틀리면 3연승
    const r41MiniCap = (M) => M.phase === "right" ? "✔ 논파! " + (M.round < 2 ? "다음 억지가 온다…" : M.wrong === 0 ? "3연승 — 소손녕의 말문이 막혔다!" : "소손녕이 물러선다!") : M.phase === "wrong" ? "✖ 그 말로는 물러서지 않아요 — 💡 " + R41_SEOHUI[M.round].hint : "🗣 서희의 담판 " + (M.round + 1) + "/3 — 소손녕의 억지를 꺾을 말을 고르세요 (카드 터치 · 숫자 1 2 3)";
    const r41MiniCine = (R, M) => setR40Cine({ key: R.key, i: M.round, n: 3, cap: r41MiniCap(M), mode: "mini" });
    const r41MiniDeal = (M) => {
      const q = R41_SEOHUI[M.round];
      const idx = [0, 1, 2].sort(() => Math.random() - 0.5);
      M.cards = idx.map((k) => k === 0 ? q.ok : q.no[k - 1]);
      M.okAt = idx.indexOf(0);
      M.pick = -1;
      M.phase = "ask";
      M.t0 = performance.now();
    };
    const r41MiniStart = (kind) => {
      const R = r40CineRef.current;
      const M = R.mini = { kind, round: 0, wrong: 0, streak: 0, phase: "ask", t0: 0, tr: 0, pick: -1, cards: [], okAt: 0, frames: 0 };
      R41_MINI_RES[kind] = null;
      r41MiniDeal(M);
      R.key = "mini_" + kind;
      R.shots = null;
      r41MiniCine(R, M);
      setStateNow("SNIPE"); // 입력 · 그리기는 저격 미니게임과 같은 상태(전용 캔버스)에서
      sfx("alarm");
      (gameRef.current.r40cineLog || (gameRef.current.r40cineLog = [])).push(R.key);
    };
    const r41MiniPick = (i, force) => {
      const R = r40CineRef.current;
      const M = R && R.mini;
      if (!M || M.phase !== "ask" || !(i >= 0 && i <= 2)) return null;
      if (!force && performance.now() - M.t0 < 450) return null; // 연타로 넘기지 않게
      M.pick = i;
      M.tr = performance.now();
      if (i === M.okAt) { M.phase = "right"; M.streak++; sfx("levelup", { v: 0.6 }); }
      else { M.phase = "wrong"; M.wrong++; M.streak = 0; sfx("bad"); }
      r41MiniCine(R, M);
      return M.phase;
    };
    const r41MiniPointer = (e) => {
      const cv = r40CineCanvasRef.current;
      if (!cv) return;
      const b = cv.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width * C40_W, y = (e.clientY - b.top) / b.height * C40_H;
      if (y < 366 || y > 528) return;
      const i = Math.floor((x - 22) / 308);
      if (x - 22 - i * 308 <= 296) r41MiniPick(i);
    };
    const r41Wrap = (S, txt, maxW) => { // 낱말 단위 줄바꿈
      const words = String(txt).split(" ");
      const out = [];
      let line = "";
      for (let i = 0; i < words.length; i++) { const t = line ? line + " " + words[i] : words[i]; if (line && S.measureText(t).width > maxW) { out.push(line); line = words[i]; } else line = t; }
      if (line) out.push(line);
      return out;
    };
    const r41MiniDraw = (S, M, now) => {
      const q = R41_SEOHUI[M.round];
      const t = now / 1000;
      c40Sky(S, "#0b1620", "#1e3a4a");
      S.fillStyle = "#0e2230"; S.beginPath(); S.moveTo(60, 372); S.lineTo(480, 40); S.lineTo(900, 372); S.closePath(); S.fill();
      S.fillStyle = "#071018"; S.fillRect(0, 352, C40_W, 188);
      c40Disc(S, 480, 250, 170, "#f59e0b", 0.07 + 0.03 * Math.sin(t * 3));
      const wob = M.phase === "right" ? Math.sin((now - M.tr) / 40) * 5 : 0;
      c40Fig(S, 720 + wob, 352, 1.7, { col: "#020608", hat: "horn", pose: M.phase === "right" ? "arms" : "point", flip: true, cloth: "#164e63" });
      c40Fig(S, 210, 352, 1.6, { col: "#020608", hat: "gat", cloth: "#1d4ed8", pose: M.phase === "right" ? "point" : "stand" });
      // 소손녕의 말풍선
      S.save();
      S.fillStyle = "rgba(2,6,23,0.9)"; S.strokeStyle = "#7dd3fc"; S.lineWidth = 2.5;
      S.beginPath(); S.roundRect(250, 58, 420, 132, 14); S.fill(); S.stroke();
      S.beginPath(); S.moveTo(620, 190); S.lineTo(660, 216); S.lineTo(640, 190); S.closePath(); S.fill();
      S.fillStyle = "#7dd3fc"; S.font = "900 15px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; S.textAlign = "left"; S.textBaseline = "top";
      S.fillText("거란 장수 소손녕", 268, 68);
      S.fillStyle = "#f8fafc"; S.font = "800 19px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
      const L0 = r41Wrap(S, "\"" + q.say + "\"", 384);
      for (let i = 0; i < L0.length && i < 4; i++) S.fillText(L0[i], 268, 94 + i * 24);
      S.restore();
      // 진행: 논파 구슬 3개 · 연승
      for (let i = 0; i < 3; i++) c40Disc(S, 436 + i * 44, 30, 11, i < M.round || i === M.round && M.phase === "right" ? "#fde047" : "#334155", 1);
      c40Title(S, "서희의 담판 · 993", 30, 20, "#e2e8f0", 1, 170);
      if (M.wrong === 0 && (M.round > 0 || M.phase === "right")) c40Title(S, "연승 " + (M.round + (M.phase === "right" ? 1 : 0)), 30, 20, "#fde047", 1, 800);
      // 답 카드 3장
      for (let i = 0; i < 3; i++) {
        const x = 22 + i * 308, y = 372, w = 296, h = 150;
        const picked = M.pick === i;
        const right = M.phase === "right" && picked, wrong = M.phase === "wrong" && picked;
        const sh = wrong ? Math.sin((now - M.tr) / 28) * 6 * Math.max(0, 1 - (now - M.tr) / 500) : 0;
        S.save();
        S.translate(sh, 0);
        S.fillStyle = right ? "#14532d" : wrong ? "#450a0a" : "#0f172a";
        S.strokeStyle = right ? "#4ade80" : wrong ? "#f87171" : "#fbbf24";
        S.lineWidth = right || wrong ? 4 : 2.5;
        S.beginPath(); S.roundRect(x, y, w, h, 14); S.fill(); S.stroke();
        S.fillStyle = "#fbbf24"; S.font = "900 22px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; S.textAlign = "left"; S.textBaseline = "top";
        S.fillText(String(i + 1), x + 14, y + 10);
        S.fillStyle = "#f8fafc"; S.font = "800 18px 'Pretendard','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
        const L1 = r41Wrap(S, M.cards[i], w - 30);
        for (let k = 0; k < L1.length && k < 4; k++) S.fillText(L1[k], x + 16, y + 42 + k * 24);
        if (right) { S.fillStyle = "#4ade80"; S.font = "900 20px sans-serif"; S.fillText("✔ 논파!", x + w - 96, y + 10); }
        if (wrong) { S.fillStyle = "#f87171"; S.font = "900 20px sans-serif"; S.fillText("✖", x + w - 34, y + 10); }
        S.restore();
      }
      c40Fade(S, 1 - (now - (M.t00 || (M.t00 = now))) / 400, "#000");
      M.frames++;
    };
    const r41MiniFrame = (S, now) => {
      const R = r40CineRef.current;
      const M = R.mini;
      if (M.phase === "right" && now - M.tr > 1300) {
        if (M.round >= 2) {
          const res = { win: M.wrong === 0, wrong: M.wrong };
          R41_MINI_RES[M.kind] = res;
          const g = gameRef.current;
          (g.r41miniLog || (g.r41miniLog = [])).push(Object.assign({ kind: M.kind, tick: g.tick }, res));
          g.stats.score += res.win ? 6000 : 2000;
          R.mini = null;
          return r40SeqNext();
        }
        M.round++;
        r41MiniDeal(M);
        r41MiniCine(R, M);
      } else if (M.phase === "wrong" && now - M.tr > 1900) {
        r41MiniDeal(M); // 같은 물음을 카드 순서만 바꿔 다시
        r41MiniCine(R, M);
      }
      r41MiniDraw(S, M, now);
    };
