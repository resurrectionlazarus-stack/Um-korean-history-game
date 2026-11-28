    // ═══════════ [R40 P3] 시네마틱 엔진 · 10.00초 저격 미니게임 · 전술 기믹(App 범위) ═══════════
    //  컷신은 게임 캔버스와 별개의 전용 캔버스(오버레이)에 코드로 그린다 — 에셋 0, HUD · 패드를 완전히 덮는다.
    const r40CineCanvasRef = useRef(null);
    const r40CineRef = useRef(null); // { steps, si, done, key, shots, i, t0, fired, snipe }
    const r40CineOk = (g) => !g.r40rush && !g.r40noCine && !syncRef.current.autoPassQuiz;
    const r40CineCap = (R) => ({ key: R.key, i: R.i, n: R.shots.length, cap: R.shots[R.i].cap, mode: "cine", si: R.si, steps: R.steps.length });
    const r40SeqEnd = () => {
      const R = r40CineRef.current;
      r40CineRef.current = null;
      setR40Cine(null);
      setStateNow("PLAYING");
      if (R && R.done) R.done();
    };
    const r40SeqNext = () => {
      const R = r40CineRef.current;
      if (!R) return;
      R.si++;
      R.snipe = null;
      const st = R.steps[R.si];
      if (!st) return r40SeqEnd();
      if (st.snipe) return r40SnipeStart();
      const key = st.cine || st.cineBy && st.cineBy();
      const C = R40_CINE[key];
      if (!C) return r40SeqNext();
      R.key = key;
      R.shots = C.shots;
      R.i = 0;
      R.t0 = performance.now();
      R.fired = 0;
      (gameRef.current.r40cineLog || (gameRef.current.r40cineLog = [])).push(key);
      setR40Cine(r40CineCap(R));
      setStateNow("CINEMA");
    };
    const r40RunSeq = (steps, done) => {
      const g = gameRef.current;
      g.keys.left = g.keys.right = g.keys.up = g.keys.down = false;
      r40CineRef.current = { steps, si: -1, done, key: null, shots: null, i: 0, t0: 0, fired: 0, snipe: null };
      r40SeqNext();
      return true;
    };
    const r40PlayCine = (key, done) => R40_CINE[key] ? r40RunSeq([{ cine: key }], done) : (done && done(), false);
    const r40ShotNext = () => { // 탭 · Enter — 다음 샷(마지막이면 다음 단계)
      const R = r40CineRef.current;
      if (!R || !R.shots || R.snipe) return;
      if (performance.now() - R.t0 < 350) return; // 연타로 장면을 통째로 넘기지 않게
      if (R.i + 1 >= R.shots.length) return r40SeqNext();
      R.i++;
      R.t0 = performance.now();
      R.fired = 0;
      setR40Cine(r40CineCap(R));
    };
    const r40SeqSkip = () => { // 건너뛰기 — 남은 컷신 전부. 저격을 건너뛰면 '아슬아슬 회피' 결말로 기록
      const R = r40CineRef.current;
      if (!R) return;
      if (R.snipe || R.steps.slice(R.si + 1).some((s) => s.snipe)) r40SnipeRecord("dodge", null, null, true);
      sfx("ui");
      r40SeqEnd();
    };
    // ── 10.00초 이성계 저격: 타이머가 0.00부터 올라간다 → 10.00초에 맞춰 터치 · 스페이스
    const r40SnipeCap = (cap, N) => setR40Cine({ key: "snipe", i: 0, n: 1, cap, mode: "snipe", phase: N.phase, res: N.res, tries: N.tries });
    const r40SnipeStart = () => {
      const R = r40CineRef.current;
      const N = R.snipe = { t0: performance.now() + R40_SNIPE.ready, tries: 0, phase: "ready", res: null, err: null, at: null, tr: 0 };
      R.key = "snipe";
      R.shots = null;
      r40SnipeCap("🏹 이성계의 화살 — 타이머가 정확히 10.00초일 때 터치! (스페이스 · Enter)" + (R39_MODE === "jeongsa" ? " · 정사 모드: 6초부터 숫자가 가려져요" : ""), N);
      setStateNow("SNIPE");
      sfx("alarm");
    };
    const r40SnipeRecord = (res, err, at, skipped) => {
      const g = gameRef.current;
      g.r40snipe = { res, err, at, skipped: !!skipped };
      (g.r40snipeLog || (g.r40snipeLog = [])).push(g.r40snipe);
      const bonus = res === "perfect" ? 10000 : res === "hit" ? 5000 : 0;
      g.stats.score += bonus;
      r40Save((sv) => { const st = sv.stages[6]; if (!st.snipe || R40_SNIPE_RANK[res] > R40_SNIPE_RANK[st.snipe]) st.snipe = res; });
      return bonus;
    };
    const r40SnipeJudge = (t) => {
      const R = r40CineRef.current;
      const N = R && R.snipe;
      if (!N || N.phase !== "run") return null;
      N.at = t;
      N.err = Math.abs(t - R40_SNIPE.target);
      N.res = N.err <= R40_SNIPE.perfect ? "perfect" : N.err <= R40_SNIPE.hit ? "hit" : "miss";
      N.phase = "result";
      N.tr = performance.now();
      sfx(N.res === "miss" ? "bad" : "shot");
      const ts = t.toFixed(2) + "초";
      r40SnipeCap(N.res === "perfect" ? "완벽한 명중! " + ts + " (오차 " + N.err.toFixed(2) + "초)" : N.res === "hit" ? "명중! " + ts + " (오차 " + N.err.toFixed(2) + "초)" : N.tries < 1 ? "빗나갔다! " + ts + " — 한 번 더! (10.00초에)" : "빗나갔다! " + ts + " — 창끝이 다가온다…", N);
      return N.res;
    };
    const r40SnipePress = (forceT) => {
      const R = r40CineRef.current;
      const N = R && R.snipe;
      if (!N || N.phase !== "run") return null;
      return r40SnipeJudge(forceT != null ? forceT : (performance.now() - N.t0) / 1000);
    };
    const r40SnipeDraw = (S, N, now) => {
      const t = N.phase === "ready" ? 0 : N.phase === "result" ? N.at : (now - N.t0) / 1000;
      const hide = R39_MODE === "jeongsa" && N.phase === "run" && t > R40_SNIPE.hideAt;
      c40Sky(S, "#020617", "#1e293b");
      c40Disc(S, 800, 100, 50, "#e2e8f0", 0.9);
      c40Hill(S, 330, 26, "#0b1220", 5.2);
      c40Ground(S, 450, "#050505");
      const pull = N.phase === "result" ? 0 : Math.min(1, 0.3 + t / 10 * 0.7);
      c40Fig(S, 170, 480, 2.9, { col: "#000", hat: "helmet", pose: "aim", pull, arrow: N.phase !== "result" });
      c40Fig(S, 640, 478, 1.5, { col: "#0b0f1a", hat: "helmet", cloth: "#334155", pose: "kneel" });
      const sway = Math.sin(now / 240) * 4;
      c40Fig(S, 760 + sway, 480, 2.6, { col: "#000", hat: "horn", mask: "#dc2626", cloth: "#450a0a", pose: "spear", flip: true, lean: -0.06 - Math.min(0.2, t / 60) });
      // 조준 고리 — 10.00초에 과녁 고리와 겹친다(정사 모드는 6초부터 가려짐)
      const mx = 760 + sway - 2.6 * 2.5, my = 480 - 2.6 * 84;
      S.save();
      S.strokeStyle = "#fca5a5"; S.lineWidth = 3; S.beginPath(); S.arc(mx, my, 30, 0, TAU); S.stroke();
      if (N.phase === "run" && !hide) { const rr = 30 + Math.max(0, R40_SNIPE.target - t) * 13; S.globalAlpha = 0.85; S.strokeStyle = t > 9 ? "#fde047" : "#f8fafc"; S.lineWidth = 2.5; S.beginPath(); S.arc(mx, my, rr, 0, TAU); S.stroke(); }
      S.restore();
      const txt = N.phase === "ready" ? "0.00" : hide ? "?.??" : t.toFixed(2);
      c40Title(S, txt, 92, 96, N.phase === "result" ? N.res === "miss" ? "#fca5a5" : "#fde047" : t > 9 && !hide ? "#fde047" : "#f8fafc", 1);
      c40Title(S, N.phase === "ready" ? "준비…" : "목표 10.00초", 168, 26, "#cbd5e1", 0.9);
      if (N.phase === "result") {
        const k = Math.min(1, (now - N.tr) / 500);
        if (N.res === "miss") c40Arrow(S, 300 + k * 700, 150 - k * 40, -0.06, 90, "#94a3b8");
        else { c40Arrow(S, 300 + k * (mx - 300), 330 + k * (my - 330), Math.atan2(my - 330, mx - 300), 90, "#f8fafc"); if (k >= 1) c40Disc(S, mx, my, 44, "#fff", 0.5); }
        c40Title(S, N.res === "perfect" ? "완벽한 명중!" : N.res === "hit" ? "명중!" : "빗나감!", 250, 54, N.res === "miss" ? "#fca5a5" : "#fde047", 1);
      }
    };
    const r40SnipeFrame = (S, now) => {
      const R = r40CineRef.current;
      const N = R.snipe;
      if (N.phase === "ready" && now >= N.t0) { N.phase = "run"; r40SnipeCap("⏱ 지금! 10.00초에 맞춰 터치! (스페이스 · Enter)", N); }
      else if (N.phase === "run" && (now - N.t0) / 1000 >= R40_SNIPE.timeout) r40SnipeJudge((now - N.t0) / 1000);
      else if (N.phase === "result" && now - N.tr > 1400) {
        if (N.res === "miss" && N.tries < 1) { N.tries++; N.phase = "ready"; N.res = null; N.t0 = now + R40_SNIPE.ready; r40SnipeCap("🏹 재도전 — 타이머가 10.00초일 때 터치!", N); sfx("alarm"); }
        else { r40SnipeRecord(N.res === "miss" ? "dodge" : N.res, N.err, N.at, false); return r40SeqNext(); }
      }
      r40SnipeDraw(S, N, now);
    };
    // ── 컷신 원화 연결: shots[i].art(이미지 경로)가 있고 읽기에 성공하면 그 그림을 쓴다. 없거나 실패하면 코드 그림(지금은 art 를 단 샷이 없어 요청 0회)
    const r40ArtRef = useRef({});
    const r40CineArt = (path) => {
      const C = r40ArtRef.current;
      let e = C[path];
      if (!e) {
        e = C[path] = { img: new Image(), ok: false, bad: false };
        e.img.onload = () => { e.ok = true; };
        e.img.onerror = () => { e.bad = true; };
        e.img.src = path;
      }
      return e.ok ? e.img : null;
    };
    // ── 컷신 프레임(전용 캔버스 · 자체 rAF)
    const r40CineFrame = () => {
      const R = r40CineRef.current;
      const cv = r40CineCanvasRef.current;
      if (!R || !cv) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(C40_W * dpr)) { cv.width = Math.round(C40_W * dpr); cv.height = Math.round(C40_H * dpr); }
      const S = cv.getContext("2d");
      const now = performance.now();
      S.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (R.snipe) return r40SnipeFrame(S, now);
      if (!R.shots) return;
      const sh = R.shots[R.i];
      const t = (now - R.t0) / 1000;
      if (sh.sfx) while (R.fired < sh.sfx.length && t >= sh.sfx[R.fired][0]) { const q = sh.sfx[R.fired++]; sfx(q[1], q[2]); }
      const amp = sh.shake ? sh.shake(t) : 0;
      S.save();
      if (amp > 0) S.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
      const u = Math.min(1, t * 1000 / sh.d);
      const art = sh.art ? r40CineArt(sh.art) : null;
      if (art) { // 원화: 화면을 덮게 맞추고 4% 천천히 당긴다 · 그 위에 대본의 over(제목 · 효과)만 덧그림
        const k = Math.max(C40_W / art.width, C40_H / art.height) * (1 + 0.04 * u);
        S.drawImage(art, (C40_W - art.width * k) / 2, (C40_H - art.height * k) / 2, art.width * k, art.height * k);
        if (sh.over) sh.over(S, t, u);
        R.artFrames = (R.artFrames || 0) + 1;
      } else sh.draw(S, t, u);
      S.restore();
      c40Fade(S, 1 - t / 0.4, "#000");
      c40Fade(S, (t * 1000 - (sh.d - 350)) / 350, "#000");
      R.frames = (R.frames || 0) + 1;
      if (t * 1000 >= sh.d) { R.t0 = now - 400; r40ShotNext(); }
    };
    useEffect(() => {
      if (!r40Cine) return;
      let alive = true;
      let raf = 0;
      const loop = () => {
        if (!alive) return;
        try { r40CineFrame(); } catch (e) { console.error(e); alive = false; r40SeqEnd(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => { alive = false; cancelAnimationFrame(raf); };
    }, [!!r40Cine]);
    const r40CineView = () => {
      const V = r40Cine;
      const sn = V.mode === "snipe";
      return H40("div", { className: "fixed inset-0 z-50 bg-black flex flex-col items-center justify-center", style: { pointerEvents: "auto" }, "data-testid": "cinema", "data-cine": V.key, "data-shot": V.i, onPointerDown: (e) => { e.preventDefault(); if (sn) r40SnipePress(); else r40ShotNext(); } },
        H40("canvas", { ref: r40CineCanvasRef, width: 960, height: 540, "data-testid": "cinema-canvas", style: { width: "min(100vw, 177.78dvh)", maxHeight: "100dvh", aspectRatio: "16 / 9", display: "block" } }),
        H40("div", { className: "r40-cap bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-[13px] font-bold leading-snug text-slate-100 text-center", "data-testid": "cinema-cap" }, V.cap,
          H40("div", { className: "text-[9px] font-bold text-slate-400 mt-1" }, sn ? "화면 어디든 터치 · 스페이스 · Enter" : "터치 · Enter = 다음" + (V.n > 1 ? " (" + (V.i + 1) + "/" + V.n + ")" : ""))),
        H40("button", { onPointerDown: (e) => { e.stopPropagation(); e.preventDefault(); r40SeqSkip(); }, "data-testid": "cinema-skip", className: "absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-900/70 border border-slate-600 text-slate-300 text-[10px] font-black" }, "건너뛰기 ▶▶"));
    };
    // ── 스테이지 끝 · 시작 컷신 배치
    const r40EndingSteps = (stage) => stage === 5 ? [{ cine: "goryeo" }] : stage === 6 ? [{ cine: "ajibaldo" }, { snipe: true }, { cineBy: () => { const r = gameRef.current.r40snipe; return r && r.res !== "dodge" ? "snipe_hit" : "snipe_dodge"; } }, { cine: "wihwado" }] : stage === 7 ? [{ cine: "samjeondo" }] : stage === 8 ? [{ cine: "gatling" }] : null;
    const r40StageEnding = (g) => {
      const steps = r40EndingSteps(R39_CUR_STAGE);
      if (!steps || !r40CineOk(g)) return false;
      return r40RunSeq(steps, () => advanceToNextEraImmediate());
    };
    const r40StageOpening = (g, stage) => {
      const key = R40_OPENING[stage];
      if (key && r40CineOk(g)) addTimer(6, () => { if (syncRef.current.gameState === "PLAYING") r40PlayCine(key); });
    };
    // ── 전술 기믹: 스테이지가 바뀔 때 준비
    const r40StageSetup = (g, st) => {
      g.r40sea = st === 4 ? { cd: 170, warn: 0, z: 420, ship: 3, sunk: false, fired: 0, hits: 0 } : null; // 청해진 포격
      g.r40up = st === 7 ? { phase: 0, t: 0, k0: 0, allies: [], dmg: 0 } : null; // 의병 봉기
      g.r40jt = st === 8 ? { x: ZONE_CAM[1] + 430, z: 426, vx: 0, rot: 0, hits: 0, blocks: 0, hint: false } : null; // 장태
      g.r40sig = st === 9 ? { x: ZONE_CAM[2] + 720, z: 398, used: false, ready: false, volley: 0, hint: false, hits: 0 } : null; // 봉오동 매복 신호
      g.r40ref = null; // 간도 참변 피란민(Z3 클리어 때 등장)
      g.r40atkBuff = 1;
      g.r40p3 = st === 4 || st === 7 || st === 8 || st === 9;
    };
    const r40Toast = (g, act) => {
      setStageToast({ era: g.era, fieldName: act[0], name: eraObjOf().name, detail: act[1] });
      setTimeout(() => setStageToast((t) => t && t.fieldName === act[0] ? null : t), 3000);
    };
    const r40OnEngageP3 = (g, zi) => {
      const A = R40_ACTS[R39_CUR_STAGE];
      if (A && A[zi]) r40Toast(g, A[zi]);
      const up = g.r40up;
      if (up && zi === 1 && up.phase === 0) { // 임진왜란 — 끝없이 몰려오는 왜군
        up.phase = 1;
        up.t = 0;
        up.k0 = g.stats.kills;
        addTimer(2, () => { const gg = gameRef.current; if (gg.waves) gg.waves.push(4, 4); }); // engageZone 이 g.waves 를 채운 뒤에
        addTimer(40, () => setPlayerBubble("⚠️ 왜군의 대공세! 버텨라 — 백성들이 일어설 때까지!", 150));
      }
    };
    const r40SeaFire = (g, sea) => {
      (g.mobShots || (g.mobShots = [])).push({ x: g.cameraX + VIEW_W + 20, z: sea.z, y: 58, vx: -11, vz: 0, life: 110, dmg: 90, kind: "ball", label: "해적선 투석 포격!", src: "MID", cannon: true });
      sea.fired++;
      sfx("bombBlast", { v: 0.5, r: 0.8 });
    };
    const r40ShipHit = (g) => {
      const sea = g.r40sea;
      if (!sea || sea.sunk) return;
      addTimer(22, () => {
        const gg = gameRef.current;
        const s2 = gg.r40sea;
        if (!s2 || s2.sunk) return;
        s2.ship--;
        s2.hits++;
        explode(gg.cameraX + VIEW_W - 150, 356, 40, 1.8, "#fb923c");
        addTrauma(0.3);
        sfx("bombBlast", { v: 0.8 });
        addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 130, "해적선 명중! " + (3 - s2.ship) + "/3", true, "불덩이 반사", 0, "#fde047");
        if (s2.ship <= 0) {
          s2.sunk = true;
          gg.stats.score += 6000;
          for (let i = 0; i < gg.enemies.length; i++) if (gg.enemies[i].state !== "DYING") gg.enemies[i].hitStun = Math.max(gg.enemies[i].hitStun || 0, 120);
          addDamagePopup(gg.player.x, gg.player.z, gg.player.y + 160, "해적선 격침!", true, "+6,000 · 적 전체 경직", 0, "#38bdf8");
          sfx("megaCrash", { v: 0.8 });
          addTimer(30, () => setCompanionBubble("📜 828년 장보고는 완도에 청해진을 세워 해적을 소탕하고 당 · 신라 · 일본을 잇는 바닷길을 지켰어요.", 250));
        }
      });
    };
    const r40UprisingRise = (g, up) => {
      up.phase = 2;
      for (let i = 0; i < 5; i++) up.allies.push({ i, role: i === 0 ? "gwak" : "people", x: g.cameraX - 40 - i * 46, z: 370 + i * 26, cd: 16 + i * 9, atk: 0, dir: 1, mv: 0 });
      for (let i = 0; i < g.enemies.length; i++) if (g.enemies[i].state !== "DYING") g.enemies[i].hitStun = Math.max(g.enemies[i].hitStun || 0, 50);
      g.r40atkBuff = 1.15;
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 150, "의병 봉기!", true, "홍의장군 곽재우와 백성들 합류 · 공격력 +15%", 0, "#fca5a5");
      sfx("warHorn", { v: 1, r: 1.15 });
      g.flashAlpha = Math.max(g.flashAlpha, 0.3);
      g.flashColor = "#fecaca";
      addTimer(40, () => setCompanionBubble("📜 임진왜란 때 곽재우 · 조헌 · 고경명 같은 의병장과 백성들이 스스로 일어나 싸웠어요. 붉은 옷의 곽재우는 '홍의장군'이라 불렸지요.", 260));
      (g.r40upLog || (g.r40upLog = [])).push({ tick: g.tick, t: up.t, kills: g.stats.kills - up.k0 });
    };
    const r40AlliesStep = (g, up) => {
      const p = g.player;
      for (let k = 0; k < up.allies.length; k++) {
        const a = up.allies[k];
        let best = null, bd = 1e9;
        for (let i = 0; i < g.enemies.length; i++) {
          const en = g.enemies[i];
          if (en.state === "DYING" || en.state === "SPAWN") continue;
          const d = Math.abs(en.x - a.x) + Math.abs(en.z - a.z) * 1.5;
          if (d < bd) { bd = d; best = en; }
        }
        let tx, tz;
        if (best && bd < 760) { tx = best.x + (a.x < best.x ? -46 : 46); tz = best.z + (k % 2 ? 8 : -8); a.dir = best.x >= a.x ? 1 : -1; }
        else { tx = p.x - 80 - k * 36; tz = p.z + (k % 2 ? 24 : -24); a.dir = tx >= a.x ? 1 : -1; }
        const dx = clamp(tx - a.x, -3.2, 3.2), dz = clamp(tz - a.z, -1.8, 1.8);
        a.x = clamp(a.x + dx, 40, WORLD_WIDTH - 40);
        a.z = clamp(a.z + dz, 352, 484);
        a.mv = Math.abs(dx) > 0.5 ? a.mv + 1 : 0;
        if (a.atk > 0) a.atk--;
        if (a.cd > 0) a.cd--;
        if (best && a.cd <= 0 && Math.abs(best.x - a.x) < 64 && Math.abs(best.z - a.z) < 30) {
          const dmg = Math.round(Math.max(240, best.maxHp * (best.isMidBoss ? 0.012 : 0.07)));
          best.hp -= dmg;
          best.hitStun = Math.max(best.hitStun || 0, 12);
          best.flashTimer = 6;
          spawnHitSpark(best.x, best.z, 60, false);
          a.cd = 44 + k * 3;
          a.atk = 10;
          up.dmg += dmg;
        }
      }
    };
    const r40SignalFire = (g, sg) => {
      sg.used = true;
      sg.volley = 50;
      sfx("warHorn", { v: 0.75, r: 1.3 }); // 매복 신호 나팔(전용 음원: sfx_r40_bongo_ambush_bugle)
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 150, "봉오동 매복 사격!", true, "고지의 독립군 일제 사격", 0, "#a7f3d0");
      for (let k = 0; k < 3; k++) addTimer(k * 10, () => {
        const gg = gameRef.current;
        sfx("gunRifle", { v: 0.85 });
        for (let i = 0; i < gg.enemies.length; i++) {
          const en = gg.enemies[i];
          if (en.state === "DYING" || en.state === "SPAWN" || Math.abs(en.x - gg.player.x) > VIEW_W) continue;
          applyDamageToEnemy(en, 0.9, 5, 4, 1, true, en.x >= gg.player.x ? 1 : -1);
          en.hitStun = Math.max(en.hitStun || 0, 70);
          if (gg.r40sig) gg.r40sig.hits++;
        }
      });
      addTimer(50, () => setCompanionBubble("📜 1920년 6월 봉오동 — 독립군은 고지에 숨어 있다가 골짜기 깊숙이 들어온 일본군을 사방에서 공격했어요.", 250));
    };
    const r40RefugeeStart = (g) => {
      const p = g.player;
      g.r40ref = { n: 3, x: p.x - 150, z: 440, danger: 0, done: false, saved: null, walk: 0 };
      g.r40p3 = true;
      addTimer(30, () => setPlayerBubble("⚠️ 간도 참변 — 피란민 3명이 뒤따라와요. 적이 그들에게 붙지 않게 지켜라!", 190));
    };
    const r40RefugeeEnd = (g, rf) => {
      rf.done = true;
      rf.saved = rf.n;
      const st = g.stats, p = g.player;
      if (rf.n > 0) {
        st.score += 4000 * rf.n;
        st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * 0.08 * rf.n));
        addDamagePopup(p.x, p.z, p.y + 150, "피란민 " + rf.n + "명을 지켜 냈다!", true, "+" + (4000 * rf.n).toLocaleString() + " · 체력 +" + rf.n * 8 + "%", 0, "#a7f3d0");
        sfx("levelup", { v: 0.7 });
      }
    };
    const r40OnZoneClear = (g) => { // 구역 클리어 직후(g.zoneIdx 는 방금 올라간 번호)
      const st = R39_CUR_STAGE, zi = g.zoneIdx;
      const B = R40_BRANCHES[st];
      const offer = () => { if (B && zi === (B.z || 1)) addTimer(45, () => r40BranchOffer(gameRef.current)); };
      if (st === 7 && zi === 2 && g.r40up && g.r40up.phase === 2) { // 왜장 격파 — 의병은 만세를 부르고 물러난다
        g.r40up.phase = 3;
        g.r40up.t = 110;
        addDamagePopup(g.player.x, g.player.z, g.player.y + 150, "의병과 함께 왜장을 물리쳤다!", true, null, 0, "#fde047");
      }
      if (st === 9 && zi === 3) r40RefugeeStart(g);
      if (st === 9 && zi === 2 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("sujagi", offer)); return; }
      offer();
    };
    // 매 PLAYING 틱 — 기믹(그 스테이지에서만 · 배열을 그 자리에서 돈다)
    const r40TickP3 = (g) => {
      if (!g.r40p3) return;
      const p = g.player, st = g.stats;
      const sea = g.r40sea;
      if (sea && !sea.sunk && g.zoneIdx === 2 && g.zoneState === "LOCKED" && !g.bossActive) {
        if (sea.warn > 0) { if (--sea.warn === 0) r40SeaFire(g, sea); }
        else if (--sea.cd <= 0) {
          sea.cd = 240;
          sea.warn = 46;
          sea.z = p.z;
          addDamagePopup(p.x, p.z, p.y + 130, "포격 경보!", true, "막기(E) 저스트 패링 → 반사", 0, "#f87171");
          sfx("alarm");
        }
      }
      const up = g.r40up;
      if (up) {
        if (up.phase === 1 && g.zoneIdx === 1) {
          up.t++;
          if (up.t > 520 || st.kills - up.k0 >= 7 || st.hp < st.maxHp * 0.45) r40UprisingRise(g, up);
        } else if (up.phase === 2) r40AlliesStep(g, up);
        else if (up.phase === 3 && --up.t <= 0) { up.allies.length = 0; up.phase = 4; g.r40atkBuff = 1; }
      }
      const jt = g.r40jt;
      if (jt && g.zoneIdx === 1) {
        const dx = jt.x - p.x;
        if (!jt.hint && Math.abs(dx) < 560) { jt.hint = true; setCompanionBubble("📜 장태는 대나무를 엮어 만든 통이에요. 굴리면 총알을 막아 줘요 — 달려가 밀거나 돌진(K)으로 굴려 보세요!", 240); }
        if (Math.abs(dx) < 52 && Math.abs(p.z - jt.z) < 46 && Math.abs(p.vx) > 1.5 && dx > 0 === p.vx > 0) {
          if (Math.abs(jt.vx) < 2) sfx("stomp", { v: 0.55, r: 0.8 }); // 굴리기 시작(전용 음원: sfx_r40_jangtae_roll_loop)
          jt.vx = (p.vx > 0 ? 1 : -1) * Math.max(Math.abs(jt.vx), Math.min(22, Math.abs(p.vx) * 1.15 + 3));
        }
        if (jt.vx !== 0) {
          jt.x += jt.vx;
          jt.rot += jt.vx * 0.035;
          jt.vx *= 0.955;
          const L = ZONE_CAM[1] + 70, Rr = ZONE_CAM[1] + r38ZoneSpan(1) - 70;
          if (jt.x < L) { jt.x = L; jt.vx = Math.abs(jt.vx) * 0.3; } else if (jt.x > Rr) { jt.x = Rr; jt.vx = -Math.abs(jt.vx) * 0.3; }
          if (Math.abs(jt.vx) < 0.3) jt.vx = 0;
          if (Math.abs(jt.vx) > 3) {
            const dir = jt.vx > 0 ? 1 : -1;
            const kk = 1.3 * (R40_BR && R40_BR.jangtaeK ? R40_BR.jangtaeK : 1) * Math.min(1.6, Math.abs(jt.vx) / 12 + 0.4);
            for (let i = 0; i < g.enemies.length; i++) {
              const en = g.enemies[i];
              if (en.state === "DYING" || en.state === "SPAWN" || g.tick - (en._jtT || -99) < 30) continue;
              if (Math.abs(en.x - jt.x) < 56 && Math.abs(en.z - jt.z) < 48) {
                en._jtT = g.tick;
                applyDamageToEnemy(en, kk, 12, 7, 1, false, dir);
                jt.hits++;
                if (jt.hits === 1 || jt.hits % 5 === 0) addDamagePopup(jt.x, jt.z, 90, "장태!", true, "밀어서 깔아뭉개기", 0, "#bef264");
              }
            }
          }
        }
        const SH = g.mobShots;
        if (SH && SH.length) for (let i = SH.length - 1; i >= 0; i--) {
          const s = SH[i];
          if (Math.abs(s.x - jt.x) < 38 && Math.abs(s.z - jt.z) < 46) {
            SH.splice(i, 1);
            jt.blocks++;
            sfx("guard", { v: 0.6, r: 0.75 }); // 전용 음원: sfx_r40_jangtae_block
            spawnSparks(jt.x, jt.z, 50, 4, s.vx > 0 ? -1 : 1);
            if (jt.blocks === 1) addDamagePopup(jt.x, jt.z, 100, "탁!", false, "장태가 총알을 막았다", 0, "#bef264");
          }
        }
      }
      const sg = g.r40sig;
      if (sg) {
        if (sg.volley > 0) sg.volley--;
        if (!sg.used && g.zoneIdx === 2) {
          let n = 0;
          for (let i = 0; i < g.enemies.length; i++) { const en = g.enemies[i]; if (en.state !== "DYING" && en.state !== "SPAWN" && Math.abs(en.x - p.x) < VIEW_W) n++; }
          sg.ready = g.zoneState === "LOCKED" && n >= 3;
          if (!sg.hint && Math.abs(p.x - sg.x) < 560) { sg.hint = true; setCompanionBubble("📜 봉오동은 깊은 골짜기예요. 적을 셋 넘게 끌어들인 뒤 신호 깃발에 닿으면 매복한 독립군이 일제 사격!", 250); }
          if (sg.ready && Math.abs(p.x - sg.x) < 64 && Math.abs(p.z - sg.z) < 80) r40SignalFire(g, sg);
        }
      }
      const rf = g.r40ref;
      if (rf && !rf.done) {
        const tx = clamp(p.x - 130, 60, WORLD_WIDTH - 60);
        const mv = clamp(tx - rf.x, -2.6, 2.6);
        rf.x += mv;
        rf.z += clamp((p.z > 420 ? p.z - 46 : p.z + 46) - rf.z, -1.2, 1.2);
        if (Math.abs(mv) > 0.4) rf.walk++;
        let near = 0;
        for (let i = 0; i < g.enemies.length; i++) { const en = g.enemies[i]; if (en.state !== "DYING" && en.state !== "SPAWN" && Math.abs(en.x - rf.x - 26) < 84 && Math.abs(en.z - rf.z) < 60) near++; }
        if (near) {
          rf.danger += near;
          if (rf.danger >= 130) {
            rf.danger = 0;
            rf.n--;
            addDamagePopup(rf.x, rf.z, 110, "피란민이 쓰러졌다…", true, "남은 " + rf.n + "명", 0, "#fca5a5");
            sfx("hurt", { v: 0.8 });
            if (rf.n <= 0) { rf.done = true; rf.saved = 0; addTimer(20, () => setCompanionBubble("📜 1920년 간도 참변 — 일본군은 독립군을 돕는다는 이유로 간도의 우리 마을을 불태우고 수많은 사람을 해쳤어요. 잊지 말아야 해요.", 260)); }
          }
        } else if (rf.danger > 0) rf.danger--;
        if (!rf.done && g.bossActive) r40RefugeeEnd(g, rf);
      }
    };
