    // ═══════════ [R40 P1] 영구 세이브 · 이어하기 · 출격 · 보스러시 · 시공 서고(App 범위) ═══════════
    const H40 = React.createElement;
    const r40LibRef = useRef(null);
    r40LibRef.current = r40Lib;
    const r40PairTimerRef = useRef(null);
    const r40Bump = () => setR40Rev((v) => v + 1);
    const r40Fmt = (n) => (Number(n) || 0).toLocaleString();
    const r40Mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    const r40RunUi = gameState === "TITLE" ? r40LoadRun() : null;
    // ── 중단 저장(스테이지 클리어 때) · 이어하기
    const R40_RUN_FIELDS = ["level", "exp", "maxExp", "atk", "hp", "maxHp", "score", "sub", "lives", "continues", "awakenedTier", "maxCombo", "kills", "scoreLostByRevive"];
    const r40Checkpoint = (g, stage) => {
      const stats = {};
      R40_RUN_FIELDS.forEach((k) => { if (g.stats[k] !== void 0) stats[k] = g.stats[k]; });
      const run = { v: 1, t: Date.now(), stage, mode: R39_MODE, stats, equipped: R40_SV.equippedRelics.slice(), items: Object.assign({}, g.stats.items || {}) };
      r40SaveRun(run);
      g.r40run = run;
      r40Bump();
      return run;
    };
    const r40ClearRun = () => { r40SaveRun(null); r40Bump(); };
    const r40GradeOf = (g) => { // S/A/B/C — 부활 없음 · 봉인 성공 · 체력 50% 이상 · 최대 콤보 25 이상
      let pts = 0;
      const noRevive = (g.r40stageRevives || 0) === 0;
      const sealOk = !!(g.r39sealResult && g.r39sealResult.stage === R39_CUR_STAGE && g.r39sealResult.pass);
      if (noRevive) pts++;
      if (sealOk) pts++;
      if (g.stats.hp >= g.stats.maxHp * 0.5) pts++;
      if ((g.r40stageMaxCombo || 0) >= 25) pts++;
      return { grade: R40_GRADES[Math.max(0, pts - 1)], pts, noRevive, sealOk, hpOk: g.stats.hp >= g.stats.maxHp * 0.5, combo: g.r40stageMaxCombo || 0 };
    };
    const r40StageClear = (g, stage) => {
      const S = R39_STAGES[stage];
      if (!S) return null;
      const gr = r40GradeOf(g);
      const mode = R39_MODE;
      const unlocked = [];
      let slotsBefore = r40Slots(R40_SV);
      r40Save((sv) => {
        const st = sv.stages[stage] || (sv.stages[stage] = r40BlankStage(stage));
        st.unlocked = true;
        st.clear[mode] = true;
        st.clears++;
        st.best = Math.max(st.best || 0, g.stats.score);
        if (!st.grade || R40_GRADES.indexOf(gr.grade) > R40_GRADES.indexOf(st.grade)) st.grade = gr.grade;
        if (g.r39sealResult && g.r39sealResult.stage === stage) { st.seal.try++; if (g.r39sealResult.pass) st.seal.ok++; }
        if (g.r40branch && g.r40branch[stage]) { st.branch = g.r40branch[stage]; if (!st.branches.includes(st.branch)) st.branches.push(st.branch); }
        if (stage < 10) (sv.stages[stage + 1] || (sv.stages[stage + 1] = r40BlankStage(stage + 1))).unlocked = true;
        R40_RELICS.forEach((R) => { if (R.stage <= stage && !sv.unlockedRelics.includes(R.id)) { sv.unlockedRelics.push(R.id); unlocked.push(R); } });
        if (!sv.equippedRelics.length && sv.unlockedRelics.length) sv.equippedRelics = [sv.unlockedRelics[0]];
        sv.lastClear = { stage, mode, grade: gr.grade, t: Date.now() };
        r40Titles(sv);
      });
      (g.r40clearLog || (g.r40clearLog = [])).push({ stage, mode, grade: gr.grade, pts: gr.pts, unlocked: unlocked.map((R) => R.id), tick: g.tick });
      const p = g.player;
      addDamagePopup(p.x, p.z, p.y + 130, "STAGE " + stage + " CLEAR · " + gr.grade, true, (gr.noRevive ? "무부활 " : "") + (gr.sealOk ? "봉인 " : "") + (gr.hpOk ? "체력 " : "") + (gr.combo >= 25 ? "콤보" : ""), 0, "#fde047");
      if (unlocked.length) addTimer(40, () => setCompanionBubble("🏺 성물 해금! " + unlocked.map((R) => R.icon + " " + R.name).join(" · ") + " — 타이틀 「시공 서고 › 성물 덱」에서 장착해요", 220));
      r40Bump();
      return gr;
    };
    // ── 타이틀에서 예약한 시작(이어하기 · 출격 · 보스러시) — engineReset 끝에서 적용
    const r40StartWith = (pending) => {
      if (syncRef.current.gameState !== "TITLE") return false;
      R40_PENDING = pending;
      setR40Lib(null);
      startGame(); // 원화가 덜 구워졌으면 START 예약과 같은 길로 기다렸다 시작한다
      return true;
    };
    const r40StageBaseline = (g, stage) => { // 중간 스테이지부터 시작할 때의 기본 전력(소프트 캡 기준선 · 레벨)
      const era = (R39_STAGES[stage] || R39_STAGES[1]).era;
      g.stats.atk = Math.max(g.stats.atk, 210 + 110 * (era - 1));
      g.stats.level = Math.max(g.stats.level, (stage - 1) * 2 + 1);
      g.stats.powerAtEraStart = g.stats.atk + g.stats.level * 38;
      g.stats.hp = g.stats.maxHp;
    };
    const r40ApplyPending = (g) => {
      const P = R40_PENDING;
      if (!P) return;
      R40_PENDING = null;
      r40Save((sv) => { sv.runs++; });
      if (P.kind === "resume" && P.run) {
        r39SetStage(P.run.stage);
        R40_RUN_FIELDS.forEach((k) => { if (P.run.stats[k] !== void 0) g.stats[k] = P.run.stats[k]; });
        if (P.run.items) g.stats.items = Object.assign(g.stats.items || {}, P.run.items);
        g.stats.hp = g.stats.maxHp;
        g.stats.powerAtEraStart = g.stats.atk + g.stats.level * 38;
        g.r40resumed = P.run;
        addTimer(30, () => setCompanionBubble("▶ 이어하기 — STAGE " + P.run.stage + "부터 다시 출발해요!", 150));
      } else if (P.kind === "deploy") {
        r39SetStage(P.stage);
        r40StageBaseline(g, P.stage);
        g.r40deployed = P.stage;
      } else if (P.kind === "rush") {
        g.r40rush = { startTick: 0, limitTicks: 180 * 60, idx: 0, bosses: P.picks.slice(), wins: 0, log: [], pairs: r40ShufflePairs(), ended: false };
        addTimer(2, () => r40RushArena(gameRef.current, P.picks[0]));
      }
    };
    const r40Resume = () => {
      const run = r40LoadRun();
      if (!run) return false;
      r39SetMode(run.mode);
      setR39ModeUi(run.mode);
      return r40StartWith({ kind: "resume", run });
    };
    const r40Deploy = (stage) => {
      const st = R40_SV.stages[stage];
      if (!st || !(st.unlocked || devMode)) return false;
      sfx("ui");
      return r40StartWith({ kind: "deploy", stage });
    };
    // ── 3분 선후 판별 보스러시 — 해금된 최근 스테이지 보스 3명 · 보스마다 3.5초 선후 판별 → 성공 = 봉인 성공과 같은 그로기 개전 · 실패 = 광폭화
    const r40RushStart = () => {
      const pool = Object.values(R40_SV.stages).filter((s) => s.unlocked || devMode).map((s) => s.id);
      if (!pool.length) pool.push(1);
      const picks = [];
      for (let i = 0; i < 3; i++) picks.push(pool[Math.max(0, pool.length - 1 - i)]);
      picks.reverse();
      sfx("ui");
      return r40StartWith({ kind: "rush", picks });
    };
    const r40RushArena = (g, stage) => {
      const R = g.r40rush;
      if (!R || R.ended) return;
      r39SetStage(stage);
      r40StageBaseline(g, stage);
      g.zoneIdx = 3;
      g.zoneState = "LOCKED";
      g.waves = [];
      g.spawnQ = [];
      g.paleoWaves = null;
      g.player.x = ZONE_CAM[3] + 260;
      g.cameraX = Math.min(MAX_CAM, ZONE_CAM[3]);
      g.r39sealDone = true; // 봉인 타임어택 대신 선후 판별
      g.r39sealPending = null;
      if (!R.startTick) R.startTick = g.tick;
      r40OpenPair(g);
    };
    const r40OpenPair = (g) => {
      const R = g.r40rush;
      const P = R.pairs[R.idx % R.pairs.length];
      const flip = Math.random() < 0.5;
      const pair = { a: flip ? P[1] : P[0], b: flip ? P[0] : P[1], earlier: flip ? 1 : 0, ms: 3500, t0: performance.now(), stage: R39_CUR_STAGE, boss: eraObjOf().bossName, n: R.idx + 1, done: false };
      g.r40pair = pair;
      setR40Pair(pair);
      setStateNow("RUSH_PAIR");
      clearTimeout(r40PairTimerRef.current);
      r40PairTimerRef.current = setTimeout(() => r40AnswerPair(-1), pair.ms);
      sfx("alarm");
    };
    const r40AnswerPair = (i) => {
      const g = gameRef.current;
      const pair = g.r40pair;
      if (!pair || pair.done || syncRef.current.gameState !== "RUSH_PAIR") return;
      clearTimeout(r40PairTimerRef.current);
      const pass = i === pair.earlier;
      pair.done = true;
      pair.pass = pass;
      pair.picked = i;
      pair.ms2 = Math.round(performance.now() - pair.t0);
      setR40Pair(Object.assign({}, pair));
      sfx(pass ? "levelup" : "hurt");
      g.r40rush.log.push({ stage: pair.stage, pass, ms: pair.ms2, i });
      setTimeout(() => {
        const gg = gameRef.current;
        gg.r40pair = null;
        setR40Pair(null);
        if (syncRef.current.gameState === "RUSH_PAIR") setStateNow("PLAYING");
        gg.r39sealPending = pass ? "pass" : "fail";
        gg.r39sealDone = true;
        spawnEraBoss();
      }, 1100);
    };
    const r40AnswerPairRef = useRef(null);
    r40AnswerPairRef.current = r40AnswerPair;
    const r40RushNext = (g) => { // 보스 격파 → 다음 보스(advanceToNextEraImmediate 가로채기)
      const R = g.r40rush;
      R.wins++;
      R.log.push({ win: R.wins, tick: g.tick });
      if (R.wins >= 3) return r40RushEnd(g, true);
      R.idx++;
      addTimer(30, () => r40RushArena(gameRef.current, R.bosses[R.idx]));
    };
    const r40RushEnd = (g, clear, silent) => {
      const R = g.r40rush;
      if (!R || R.ended) return;
      R.ended = true;
      const ms = Math.round((g.tick - (R.startTick || g.tick)) * 1000 / 60);
      const res = { clear: !!clear, wins: R.wins, ms, t: Date.now() };
      let best = false;
      r40Save((sv) => {
        const b = sv.rushBest;
        if (!b || res.wins > b.wins || res.wins === b.wins && (res.clear && !b.clear || res.ms < b.ms)) { sv.rushBest = Object.assign({}, res); best = true; }
        sv.rushLast = Object.assign({}, res);
        r40Titles(sv);
      });
      g.r40resultLast = Object.assign({ best }, res);
      if (silent) return;
      setR40Result(Object.assign({ best }, res));
      setStateNow("R40_RESULT");
      sfx(clear ? "levelup" : "ko");
    };
    const r40ResultOk = () => {
      sfx("ui");
      setR40Result(null);
      gameRef.current.r40rush = null;
      goTitle();
      setR40Lib({ tab: "rush" });
    };
    const r40ResultOkRef = useRef(null);
    r40ResultOkRef.current = r40ResultOk;
    const r40Tick = (g) => { // 매 PLAYING 틱(r39TickAll 에서)
      if (g.stats.combo > (g.r40stageMaxCombo || 0)) g.r40stageMaxCombo = g.stats.combo;
      const R = g.r40rush;
      if (R && !R.ended && R.startTick) {
        g.r40rushLeft = R.limitTicks - (g.tick - R.startTick);
        if (g.r40rushLeft <= 0) r40RushEnd(g, false);
      }
    };
    // ── 시공의 균열: 오답 노트(문항 전체를 담아 두어 봉인전에서 다시 묻는다)
    const r40Wrong = (q, src, picked) => {
      if (!q) return null;
      const rec = Array.isArray(q.opts) ? { id: String(q.id), src, pass: q.src || "", q: q.q, opts: q.opts.slice(), a: q.a, exp: q.exp || "", p: picked, t: Date.now(), stage: R39_CUR_STAGE } : { id: String(q.id), src, q: q.question || q.title || "", opts: (q.options || []).map((o) => o.text), a: Math.max(0, (q.options || []).findIndex((o) => o.isCorrect)), exp: q.oneLineSummary || "", p: picked, t: Date.now(), stage: R39_CUR_STAGE };
      r40Save((sv) => {
        const C = sv.cracks;
        if (C.wrongQuizIds.includes(rec.id)) return;
        C.wrongQuizIds.push(rec.id);
        C.wrongQuiz.push(rec);
        while (C.wrongQuiz.length > 60) { const d = C.wrongQuiz.shift(); C.wrongQuizIds = C.wrongQuizIds.filter((x) => x !== d.id); }
      });
      (gameRef.current.r40wrongLog || (gameRef.current.r40wrongLog = [])).push({ id: rec.id, src, tick: gameRef.current.tick });
      return rec;
    };
    const r40WrongTimeline = (stage) => { r40Save((sv) => { if (!sv.cracks.wrongTimelineStages.includes(stage)) sv.cracks.wrongTimelineStages.push(stage); }); };
    const r40CrackStart = () => {
      const C = R40_SV.cracks;
      const items = C.wrongQuiz.map((r) => ({ kind: "quiz", r })).concat(C.wrongTimelineStages.map((st) => {
        const S = R39_STAGES[st] || R39_STAGES[1];
        const take = S.zones.map((z, i) => ({ k: i, name: z.name, year: z.year }));
        const cards = take.slice().sort(() => Math.random() - 0.5);
        if (cards.every((c, i) => c.k === i)) cards.reverse();
        return { kind: "time", st, cards, picked: [] };
      }));
      if (!items.length) return false;
      sfx("alarm");
      setR40Lib({ tab: "cracks", trial: { items, idx: 0, phase: "ask", picked: null, ok: null, results: [], sealed: 0, before: C.sealedCount } });
      return true;
    };
    const r40CrackAnswer = (i) => {
      const L = r40LibRef.current;
      const T = L && L.trial;
      if (!T || T.phase !== "ask") return;
      const it = T.items[T.idx];
      let ok = null;
      if (it.kind === "quiz") ok = i === it.r.a;
      else {
        if (i < 0 || i >= it.cards.length || it.picked.includes(i)) return;
        it.picked = it.picked.concat([i]);
        const okSoFar = it.cards[i].k === it.picked.length - 1;
        if (okSoFar && it.picked.length < it.cards.length) { setR40Lib(Object.assign({}, L, { trial: Object.assign({}, T) })); return; }
        ok = okSoFar;
      }
      sfx(ok ? "good" : "bad");
      if (ok) r40Save((sv) => {
        const C = sv.cracks;
        if (it.kind === "quiz") { C.wrongQuiz = C.wrongQuiz.filter((r) => r.id !== it.r.id); C.wrongQuizIds = C.wrongQuiz.map((r) => r.id); }
        else C.wrongTimelineStages = C.wrongTimelineStages.filter((s) => s !== it.st);
        C.sealedCount++;
        r40Titles(sv);
      });
      const T2 = Object.assign({}, T, { phase: "feedback", picked: i, ok, results: T.results.concat(ok), sealed: T.sealed + (ok ? 1 : 0) });
      setR40Lib(Object.assign({}, L, { trial: T2 }));
      r40Bump();
      setTimeout(() => {
        const cur = r40LibRef.current;
        if (!cur || !cur.trial) return;
        const T3 = cur.trial;
        if (T3.idx + 1 >= T3.items.length) {
          const slotsB = r40SlotsAt(T3.before), slotsA = r40Slots(R40_SV);
          setR40Lib(Object.assign({}, cur, { trial: null, msg: "봉인전 끝 — 봉인 " + T3.sealed + "/" + T3.items.length + (slotsA > slotsB ? " · 성물 슬롯 " + slotsA + "개로 해금!" : "") }));
          if (slotsA > slotsB) sfx("levelup");
        } else setR40Lib(Object.assign({}, cur, { trial: Object.assign({}, T3, { idx: T3.idx + 1, phase: "ask", picked: null, ok: null }) }));
      }, 900);
    };
    const r40Equip = (id) => {
      sfx("ui");
      r40Save((sv) => {
        const i = sv.equippedRelics.indexOf(id);
        if (i >= 0) sv.equippedRelics.splice(i, 1);
        else {
          if (!sv.unlockedRelics.includes(id) && !devMode) return;
          if (!sv.unlockedRelics.includes(id)) sv.unlockedRelics.push(id);
          if (sv.equippedRelics.length >= r40Slots(sv)) sv.equippedRelics.shift();
          sv.equippedRelics.push(id);
        }
      });
      r40Bump();
    };
    const r40DoExport = () => {
      sfx("ui");
      const s = r40Export();
      setR40Lib(Object.assign({}, r40LibRef.current || { tab: "campaign" }, { io: s, msg: "아래 칸의 기록을 복사해 두세요" }));
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => setR40Lib((L) => L ? Object.assign({}, L, { msg: "클립보드에 복사됨 ✓" }) : L)).catch(() => {}); } catch (e) {}
    };
    const r40DoImport = () => {
      sfx("ui");
      const L = r40LibRef.current || { tab: "campaign" };
      const res = r40Import(L.io);
      setR40Lib(Object.assign({}, L, { msg: res.ok ? "불러오기 완료 — 클리어 " + res.cleared + " · 성물 " + res.relics + " · 봉인 " + res.sealed : "불러오기 실패: " + res.error }));
      r40Bump();
    };
    // ── 시공 서고 UI(타이틀 위 오버레이) — 탭 4: 연표 캠페인 · 성물 덱 · 시공의 균열 · 보스러시
    const R40_TABS = [["campaign", "연표 캠페인"], ["deck", "성물 덱"], ["cracks", "시공의 균열"], ["rush", "보스러시"]];
    const r40Btn = (label, on, cls, extra) => H40("button", Object.assign({ onClick: on, className: "px-2 py-1 rounded-lg border font-black text-[10px] active:scale-95 " + (cls || "bg-slate-800 border-slate-600 text-slate-200") }, extra || {}), label);
    const r40CampaignView = (sv) => H40("div", null,
      H40("div", { className: "text-[10px] text-slate-400 font-bold mb-1" }, "한능검 연표 두문자 — 카드를 눌러 해금된 스테이지로 바로 출격 · 금빛 = 클리어 · 등급 S/A/B/C · ⏳ 연표 봉인 성공/시도"),
      H40("div", { className: "flex gap-2 overflow-x-auto pb-2", "data-testid": "campaign-row", "data-r40-scroll": "1", style: { WebkitOverflowScrolling: "touch" } },
        Object.values(R39_STAGES).map((S) => {
          const st = sv.stages[S.id];
          const E = r39EraObjFor(S.era, S.id);
          const open = st.unlocked || devMode;
          const done = st.clears > 0;
          return H40("div", { key: S.id, "data-stage": S.id, "data-unlocked": open ? "1" : "0", className: "shrink-0 w-[132px] rounded-xl border p-2 flex flex-col gap-1 " + (done ? "bg-amber-950/60 border-amber-400/70" : open ? "bg-slate-900 border-slate-600" : "bg-slate-950 border-slate-800 opacity-60") },
            H40("div", { className: "text-[9px] font-black " + (done ? "text-amber-300" : "text-slate-400") }, "STAGE " + String(S.id).padStart(2, "0"), done && st.grade ? H40("span", { className: "ml-1 px-1 rounded bg-amber-400 text-slate-950" }, st.grade) : null),
            H40("div", { className: "text-[11px] font-black text-slate-100 truncate" }, E.name),
            H40("div", { className: "text-[10px] font-black text-amber-200 tracking-wider truncate" }, S.zones.map((z) => z.b).join("-")),
            H40("div", { className: "text-[9px] text-slate-400 leading-tight" }, done ? "최고 " + r40Fmt(st.best) + " · ⏳ " + st.seal.ok + "/" + st.seal.try + (st.branch ? " · 분기 " + st.branch : "") + (st.snipe ? " · 🏹 " + (st.snipe === "perfect" ? "완벽" : st.snipe === "hit" ? "명중" : "회피") : "") : open ? "미클리어" : "🔒 STAGE " + (S.id - 1) + " 클리어 후"),
            H40("div", { className: "flex gap-1 text-[9px] font-black" }, H40("span", { className: st.clear.musou ? "text-amber-300" : "text-slate-600" }, "무쌍" + (st.clear.musou ? "✓" : "")), H40("span", { className: st.clear.jeongsa ? "text-violet-300" : "text-slate-600" }, "정사" + (st.clear.jeongsa ? "✓" : ""))),
            open ? H40("button", { onClick: () => r40Deploy(S.id), "data-deploy": S.id, className: "mt-auto py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] active:scale-95" }, "출격 ▶") : null);
        })));
    const r40DeckView = (sv) => {
      const slots = r40Slots(sv);
      return H40("div", null,
        H40("div", { className: "text-[10px] text-slate-300 font-bold mb-1", "data-testid": "deck-slots" }, "장착 슬롯 " + sv.equippedRelics.length + "/" + slots + " — 균열 봉인 3회 → 2슬롯 · 8회 → 3슬롯 (지금 " + sv.cracks.sealedCount + "회) · 성물은 그 스테이지를 클리어하면 해금"),
        H40("div", { className: "grid grid-cols-2 gap-1.5", "data-testid": "deck-grid" }, R40_RELICS.map((R) => {
          const has = sv.unlockedRelics.includes(R.id) || devMode;
          const eq = sv.equippedRelics.includes(R.id);
          return H40("div", { key: R.id, "data-relic": R.id, "data-equipped": eq ? "1" : "0", className: "rounded-xl border p-1.5 flex flex-col gap-0.5 " + (eq ? "bg-amber-950/70 border-amber-400" : has ? "bg-slate-900 border-slate-600" : "bg-slate-950 border-slate-800 opacity-60") },
            H40("div", { className: "text-[11px] font-black text-slate-100" }, R.icon + " " + R.name, H40("span", { className: "ml-1 text-[8px] text-slate-500" }, "ST." + R.stage)),
            H40("div", { className: "text-[9px] text-slate-400 leading-tight" }, R.eff),
            has ? H40("button", { onClick: () => r40Equip(R.id), "data-equip": R.id, className: "mt-0.5 py-1 rounded-lg font-black text-[10px] active:scale-95 " + (eq ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-amber-200 border border-amber-400/50") }, eq ? "장착 중 · 해제" : "장착") : H40("div", { className: "text-[9px] text-slate-500 font-bold" }, "🔒 STAGE " + R.stage + " 클리어"));
        })));
    };
    const r40CracksView = (sv, L) => {
      const C = sv.cracks;
      const n = C.wrongQuiz.length + C.wrongTimelineStages.length;
      const sets = [];
      C.wrongQuiz.forEach((r) => r40ConfuseFor((r.pass || "") + " " + r.q + " " + r.opts.join(" ")).forEach((S) => { if (!sets.includes(S)) sets.push(S); }));
      const showSets = L.all ? R40_CONFUSE : sets;
      const setView = (S, i) => H40("div", { key: "c" + i, className: "rounded-lg border border-amber-900/60 bg-slate-900 p-1.5 mb-1 grid grid-cols-2 gap-1 text-[9px]" },
        H40("div", null, H40("div", { className: "font-black text-amber-200" }, S.a[0] + " · " + S.a[1]), H40("div", { className: "text-slate-300" }, S.a[2])),
        H40("div", null, H40("div", { className: "font-black text-sky-200" }, S.b[0] + " · " + S.b[1]), H40("div", { className: "text-slate-300" }, S.b[2])),
        H40("div", { className: "col-span-2 text-emerald-200 font-bold" }, "💡 " + S.tip));
      return H40("div", null,
        H40("div", { className: "flex items-center justify-between gap-2 mb-1" },
          H40("div", { className: "text-[10px] text-slate-300 font-bold", "data-testid": "crack-stat" }, "오답 노트 " + C.wrongQuiz.length + " · 연표 봉인 실패 " + C.wrongTimelineStages.length + " · 봉인 누계 " + C.sealedCount),
          n ? H40("button", { onClick: r40CrackStart, "data-testid": "crack-start", className: "px-3 py-1.5 rounded-xl bg-rose-500 text-white font-black text-[11px] active:scale-95" }, "균열 봉인전 시작 (" + n + ")") : H40("span", { className: "text-[10px] text-emerald-300 font-black" }, "균열 없음 — 깨끗한 시공!")),
        C.wrongQuiz.map((r, i) => H40("div", { key: r.id + "_" + i, className: "rounded-lg border border-rose-900/70 bg-rose-950/30 p-1.5 mb-1" }, r.pass ? H40("div", { className: "text-[9px] text-slate-400 leading-snug" }, r.pass) : null, H40("div", { className: "text-[10px] font-black text-rose-200" }, "✗ " + r.q), H40("div", { className: "text-[9px] text-slate-300" }, "정답: " + (r.opts[r.a] || "?") + (r.exp ? " — " + r.exp : "")))),
        C.wrongTimelineStages.map((st) => H40("div", { key: "t" + st, className: "rounded-lg border border-violet-900/70 bg-violet-950/30 p-1.5 mb-1 text-[10px] font-black text-violet-200" }, "⏳ STAGE " + st + " 연표 봉인 실패 — " + (R39_STAGES[st] || R39_STAGES[1]).zones.map((z) => z.b).join("-") + " 순서를 다시!")),
        H40("div", { className: "mt-2 flex items-center justify-between" }, H40("div", { className: "text-[10px] font-black text-amber-300" }, "🔍 헷갈리는 짝꿍 비교표 " + (L.all ? R40_CONFUSE.length + "세트 전체" : "자동 매칭 " + sets.length)), r40Btn(L.all ? "매칭만 보기" : "전체 " + R40_CONFUSE.length + "세트 보기", () => setR40Lib(Object.assign({}, L, { all: !L.all })), "bg-slate-900 border-amber-500/50 text-amber-200", { "data-testid": "confuse-toggle" })),
        showSets.length ? showSets.map(setView) : H40("div", { className: "text-[9px] text-slate-500" }, "오답에 맞는 짝꿍이 아직 없어요"));
    };
    const r40CrackTrialView = (T) => {
      const it = T.items[T.idx];
      return H40("div", { "data-testid": "crack-trial" },
        H40("div", { className: "text-[10px] font-black text-rose-300 mb-1" }, "🜂 균열 봉인전 " + (T.idx + 1) + "/" + T.items.length + " · 봉인 " + T.sealed),
        it.kind === "quiz" ? H40("div", null,
          it.r.pass ? H40("div", { className: "text-[10px] text-slate-300 leading-snug mb-1" }, it.r.pass) : null,
          H40("div", { className: "text-[12px] font-black text-slate-100 mb-1.5" }, it.r.q),
          H40("div", { className: "grid grid-cols-1 gap-1" }, it.r.opts.map((o, i) => H40("button", { key: i, "data-crack-opt": i, disabled: T.phase !== "ask", onClick: () => r40CrackAnswer(i), className: "text-left px-2 py-1.5 rounded-lg border font-bold text-[11px] " + (T.phase === "feedback" ? i === it.r.a ? "bg-emerald-900 border-emerald-400 text-emerald-100" : i === T.picked ? "bg-rose-900 border-rose-400 text-rose-100" : "bg-slate-900 border-slate-700 text-slate-500" : "bg-slate-900 border-slate-600 text-slate-200 active:bg-amber-400 active:text-slate-950") }, (i + 1) + ". " + o))),
          T.phase === "feedback" && it.r.exp ? H40("div", { className: "mt-1 text-[10px] text-amber-200" }, "💡 " + it.r.exp) : null)
        : H40("div", null,
          H40("div", { className: "text-[12px] font-black text-slate-100 mb-1.5" }, "STAGE " + it.st + " 사건을 일어난 순서대로 터치"),
          H40("div", { className: "grid grid-cols-2 gap-1" }, it.cards.map((c, i) => { const pi = it.picked.indexOf(i); return H40("button", { key: i, "data-crack-card": i, disabled: T.phase !== "ask" || pi >= 0, onClick: () => r40CrackAnswer(i), className: "px-2 py-2 rounded-lg border font-black text-[11px] " + (pi >= 0 ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-slate-900 border-slate-600 text-slate-200") }, (pi >= 0 ? "①②③④"[pi] + " " : "") + c.name + (T.phase === "feedback" ? " · " + c.year : "")); }))),
        T.phase === "feedback" ? H40("div", { className: "mt-1.5 text-[11px] font-black " + (T.ok ? "text-emerald-300" : "text-rose-300") }, T.ok ? "✔ 균열 봉인!" : "✗ 아직 봉인되지 않았어요 — 다음에 다시") : null);
    };
    const r40RushView = (sv) => H40("div", null,
      H40("div", { className: "text-[11px] font-black text-rose-300 mb-1" }, "⏱ 3분 선후 판별 보스러시"),
      H40("div", { className: "text-[10px] text-slate-300 leading-relaxed mb-2" }, "한능검 핵심 사건 쌍 " + R40_PAIRS.length + "세트 — 보스 앞에서 3.5초 안에 먼저 일어난 사건을 터치! 맞히면 보스가 그로기로 시작(방어막 파괴 · 3초 그로기 · 공격 +25%), 틀리면 광폭화. 3분 안에 보스 3연승이면 클리어. 해금된 최근 스테이지의 보스 3명이 차례로 나와요."),
      H40("div", { className: "text-[10px] text-amber-200 font-bold mb-2", "data-testid": "rush-best" }, sv.rushBest ? "최고 기록: " + sv.rushBest.wins + "연승 · " + r40Mmss(sv.rushBest.ms) + (sv.rushBest.clear ? " · 클리어!" : "") : "최고 기록 없음"),
      H40("button", { onClick: r40RushStart, "data-testid": "rush-start", className: "w-full py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-black text-sm active:scale-95" }, "보스러시 시작 ▶"));
    const r40LibView = () => {
      const L = r40Lib;
      const sv = R40_SV;
      const tab = L.tab || "campaign";
      let body = null;
      if (tab === "campaign") body = r40CampaignView(sv);
      else if (tab === "deck") body = r40DeckView(sv);
      else if (tab === "cracks") body = L.trial ? r40CrackTrialView(L.trial) : r40CracksView(sv, L);
      else body = r40RushView(sv);
      return H40("div", { className: "fixed inset-0 z-50 bg-slate-950/95 text-slate-100 flex flex-col", style: { pointerEvents: "auto", paddingTop: "env(safe-area-inset-top)", paddingLeft: "env(safe-area-inset-left)", paddingRight: "env(safe-area-inset-right)" }, "data-testid": "library", "data-r40-scroll": "1" },
        H40("div", { className: "flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800" },
          H40("div", { className: "font-black text-amber-300 text-sm truncate" }, "📚 시공 서고", H40("span", { className: "ml-2 text-[9px] text-slate-400 font-bold" }, "클리어 " + Object.values(sv.stages).filter((s) => s.clears > 0).length + "/10 · 성물 " + sv.unlockedRelics.length + "/12 · 봉인 " + sv.cracks.sealedCount + (sv.titles.length ? " · 「" + sv.titles[sv.titles.length - 1] + "」" : ""))),
          r40Btn("닫기 ✕", () => { sfx("ui"); setR40Lib(null); }, "bg-slate-800 border-slate-500 shrink-0", { "data-testid": "lib-close" })),
        H40("div", { className: "grid grid-cols-4 gap-1 px-2 py-1.5", "data-testid": "lib-tabs" }, R40_TABS.map(([k, nm]) => r40Btn(nm, () => { sfx("ui"); setR40Lib({ tab: k, io: L.io, msg: null }); }, tab === k ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-slate-900 border-slate-700 text-slate-300", { key: k, "data-tab": k, "aria-pressed": tab === k }))),
        H40("div", { className: "flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3", style: { WebkitOverflowScrolling: "touch" } }, body,
          H40("div", { className: "mt-3 pt-2 border-t border-slate-800" },
            H40("div", { className: "flex flex-wrap gap-1 mb-1 items-center" }, r40Btn("기록 내보내기(JSON 복사)", r40DoExport, "bg-emerald-900/60 border-emerald-500/60 text-emerald-100", { "data-testid": "save-export" }), r40Btn("불러오기(붙여넣기)", r40DoImport, "bg-sky-900/60 border-sky-500/60 text-sky-100", { "data-testid": "save-import" }), L.msg ? H40("span", { className: "text-[9px] text-amber-200", "data-testid": "lib-msg" }, L.msg) : null),
            H40("textarea", { "data-testid": "save-io", value: L.io || "", onChange: (e) => setR40Lib(Object.assign({}, r40LibRef.current || L, { io: e.target.value })), placeholder: "내보내기를 누르면 여기에 기록(JSON)이 나타나요. 다른 기기의 기록을 여기에 붙여 넣고 불러오기를 누르세요.", className: "w-full h-14 text-[9px] bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-300 font-mono" }))));
    };
    const r40PairView = () => {
      const P = r40Pair;
      return H40("div", { className: "fixed inset-0 z-50 bg-slate-950/85 flex flex-col items-center justify-center gap-3 px-4", style: { pointerEvents: "auto" }, "data-testid": "rush-pair" },
        H40("div", { className: "text-amber-300 font-black text-sm text-center" }, "⚔ " + P.n + "/3 · " + P.boss + " 앞 — 먼저 일어난 사건은?"),
        H40("div", { className: "w-full max-w-sm h-1.5 bg-slate-800 rounded-full overflow-hidden" }, H40("div", { className: "h-full bg-rose-400", style: { animation: P.done ? "none" : "r39seal " + P.ms + "ms linear forwards" } })),
        H40("div", { className: "grid grid-cols-2 gap-2 w-full max-w-sm" }, [P.a, P.b].map((ev, i) => H40("button", { key: i, "data-pair": i, disabled: !!P.done, onClick: () => r40AnswerPair(i), className: "py-4 px-2 rounded-2xl border-2 font-black text-[13px] leading-tight " + (P.done ? i === P.earlier ? "bg-emerald-900 border-emerald-400 text-emerald-100" : i === P.picked ? "bg-rose-900 border-rose-400 text-rose-100" : "bg-slate-900 border-slate-700 text-slate-500" : "bg-slate-900 border-amber-400/70 text-slate-100 active:bg-amber-400 active:text-slate-950") }, (i + 1) + ". " + ev[0], P.done ? H40("div", { className: "text-[10px] opacity-80 mt-0.5" }, ev[1]) : null))),
        P.done ? H40("div", { className: "font-black text-sm " + (P.pass ? "text-emerald-300" : "text-rose-300") }, P.pass ? "정답! 보스 그로기 개전 ⚡" : P.picked < 0 ? "시간 초과 — 보스 광폭화!" : "틀렸어요 — 보스 광폭화!") : H40("div", { className: "text-[10px] text-slate-400" }, "키보드 1 · 2 로도 고를 수 있어요 · 3.5초"));
    };
    const r40ResultView = () => {
      const R = r40Result;
      return H40("div", { className: "fixed inset-0 z-50 bg-slate-950/90 flex flex-col items-center justify-center gap-3 px-4", style: { pointerEvents: "auto" }, "data-testid": "rush-result" },
        H40("div", { className: "text-2xl font-black " + (R.clear ? "text-amber-300" : "text-rose-300") }, R.clear ? "🏆 보스러시 클리어!" : "⏱ 보스러시 종료"),
        H40("div", { className: "text-slate-200 font-bold text-sm" }, R.wins + "연승 · " + r40Mmss(R.ms)),
        R.best ? H40("div", { className: "text-amber-200 text-xs font-black" }, "✨ 최고 기록 갱신!") : null,
        H40("button", { onClick: r40ResultOk, "data-testid": "rush-ok", className: "px-6 py-3 rounded-2xl bg-amber-400 text-slate-950 font-black" }, "확인 (타이틀로)"));
    };
    const r40RushHud = () => hud.r40rush ? H40("div", { className: "fixed top-1 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-2 py-0.5 rounded-full bg-rose-950/90 border border-rose-400/70 text-rose-100 text-[10px] font-black tabular-nums", "data-testid": "rush-hud" }, "⏱ " + r40Mmss(hud.r40rush.left * 1000 / 60) + " · " + hud.r40rush.wins + "/3") : null;
