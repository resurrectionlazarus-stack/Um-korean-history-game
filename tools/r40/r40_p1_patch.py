#!/usr/bin/env python3
"""R40 Phase 1 — 영구 세이브(shinsi.save.v1) · 중단 저장(shinsi.run.v1) · 이어하기 · 시공 서고(연표 캠페인 · 성물 덱 · 시공의 균열 · 보스러시).

사용: python -I tools/r40/r40_p1_patch.py shinsi-R40/index.html   (shinsi-R39/index.html 사본에 적용)
앵커 수가 다르면 즉시 중단(아무것도 쓰지 않는다). 옛 코드의 한글은 \\uXXXX 로 들어 있어 그런 앵커는 esc() 로 만든다."""
import os
import sys

P = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R40/index.html"
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(P, encoding="utf-8").read()
n = 0


def esc(t):  # 한글 → \uXXXX (옛 코드 앵커용)
    return "".join(c if ord(c) < 128 else chr(92) + "u" + format(ord(c), "04X") for c in t)


def rep(old, new, count=1):
    global s, n
    c = s.count(old)
    if c != count:
        print("ANCHOR MISMATCH (%d != %d): %r" % (c, count, old[:90]))
        sys.exit(1)
    s = s.replace(old, new)
    n += 1


def readf(name):
    return open(os.path.join(HERE, name), encoding="utf-8").read()


# ───────── 1. 모듈 범위 데이터(세이브 · 성물 · 선후 쌍 · 비교표) — R39_MODES 앞 ─────────
rep("  var R39_MODES = ", readf("r40_data.js") + "  var R39_MODES = ")

# ───────── 2. App 상태 훅 — r39 상태 줄 뒤 ─────────
rep("""    const [sealTrial, setSealTrial] = useState(null); // [R39 P3] 시공 순서 봉인""",
    """    const [sealTrial, setSealTrial] = useState(null); // [R39 P3] 시공 순서 봉인
    const [r40Lib, setR40Lib] = useState(null); // [R40 P1] 시공 서고 { tab, io, msg, trial, all }
    const [r40Rev, setR40Rev] = useState(0); // [R40 P1] 세이브가 바뀌면 다시 그리기
    const [r40Pair, setR40Pair] = useState(null); // [R40 P1] 보스러시 선후 판별 카드
    const [r40Result, setR40Result] = useState(null); // [R40 P1] 보스러시 결과""")

# ───────── 3. App 로직 + 서고 UI — advanceToNextEraImmediate 앞 ─────────
rep("""    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (R39_CUR_STAGE < 10) { // [R39 P3] 10스테이지 — 마지막은 광복 엔딩
        r39SetStage(R39_CUR_STAGE + 1);
        g.stats.atk += 110;
        r39SoftCap(g.stats, g.era); // [R39 P2] 시대별 공격력 소프트 캡
        g.stats.hp = g.stats.maxHp;
      } else {""",
    readf("r40_app_p1.js") + """    const advanceToNextEraImmediate = () => {
      const g = gameRef.current;
      if (g.r40rush) { r40RushNext(g); return; } // [R40 P1] 보스러시: 다음 보스로
      r40StageClear(g, R39_CUR_STAGE); // [R40 P1] 영구 기록(클리어 · 등급 · 봉인 · 분기 · 성물 해금 · 다음 스테이지 해금)
      if (R39_CUR_STAGE < 10) { // [R39 P3] 10스테이지 — 마지막은 광복 엔딩
        r39SetStage(R39_CUR_STAGE + 1);
        g.stats.atk += 110;
        r39SoftCap(g.stats, g.era); // [R39 P2] 시대별 공격력 소프트 캡
        g.stats.hp = g.stats.maxHp;
        r40Checkpoint(g, R39_CUR_STAGE); // [R40 P1] 중단 저장 → 타이틀 [이어하기]
      } else {
        r40ClearRun(); // [R40 P1] 광복 엔딩 — 중단 저장은 지운다""")

# ───────── 4. engineReset 끝 — 예약된 시작 적용 · R40 런타임 필드 초기화 ─────────
rep("""      g.liberated = false;
      switchEraDirectly(1);
      setSolvedQuizCount(0);
      setLiberationColorMode(false);
      setGameState("PLAYING");
    };""",
    """      g.liberated = false;
      g.r40rush = null; // [R40 P1]
      g.r40pair = null;
      g.r40stageRevives = 0;
      g.r40stageMaxCombo = 0;
      switchEraDirectly(1);
      setSolvedQuizCount(0);
      setLiberationColorMode(false);
      r40ApplyPending(g); // [R40 P1] 타이틀에서 예약한 이어하기 · 출격 · 보스러시
      setGameState("PLAYING");
    };""")

# ───────── 5. 스테이지 시작마다 등급 계산용 카운터 초기화 ─────────
rep("""      g.r39sealBuff = null;
      g._r39stageLock = true;""",
    """      g.r39sealBuff = null;
      g.r40stageRevives = 0; // [R40 P1] 등급(S/A/B/C) 계산용
      g.r40stageMaxCombo = 0;
      g._r39stageLock = true;""")

# ───────── 6. 부활 횟수(스테이지 단위) ─────────
rep("""        st.continues = (st.continues || 0) + 1;""",
    """        st.continues = (st.continues || 0) + 1;
        g.r40stageRevives = (g.r40stageRevives || 0) + 1; // [R40 P1]""")

# ───────── 6b. 보스러시에서는 보스 격파 뒤 전설 시련(하드 시험) 없이 바로 격파 연출 → 다음 보스 ─────────
rep("""      if (!g.boss) return;
      if (g.era <= 5 && !sync.autoPassQuiz) {
        startLegendTrial();
        return;
      }
      triggerTrueAwakeningUlt(true);""",
    """      if (!g.boss) return;
      if (g.r40rush) { // [R40 P1] 보스러시: 시험 없이 바로 격파 연출(advanceToNextEraImmediate 가 다음 보스로 잇는다)
        triggerTrueAwakeningUlt(true);
        return;
      }
      if (g.era <= 5 && !sync.autoPassQuiz) {
        startLegendTrial();
        return;
      }
      triggerTrueAwakeningUlt(true);""")

# ───────── 7. 매 틱 — 보스러시 타이머 · 최대 콤보 ─────────
rep("""    const r39TickAll = (g) => {""",
    """    const r39TickAll = (g) => {
      r40Tick(g); // [R40 P1] 보스러시 타이머 · 스테이지 최대 콤보""")

# ───────── 8. 전멸(최종 게임오버) 때 보스러시 기록만 남김 ─────────
rep("""              syncRef.current = { ...syncRef.current, gameState: "GAMEOVER" };
              setGameState("GAMEOVER");""",
    """              if (gameRef.current.r40rush) r40RushEnd(gameRef.current, false, true); // [R40 P1] 보스러시 중 전멸 → 기록만
              syncRef.current = { ...syncRef.current, gameState: "GAMEOVER" };
              setGameState("GAMEOVER");""")

# ───────── 9. 오답 → 시공의 균열(부활 시험 · 전설 시련 · 중간 퀴즈 · 연표 봉인 실패) ─────────
rep("""      const q = ex.qs[ex.idx];
      const ok = choice === q.a;""",
    """      const q = ex.qs[ex.idx];
      const ok = choice === q.a;
      if (!ok) r40Wrong(q, "revive", choice); // [R40 P1] 오답 노트""")
rep("""      const q = lt.qs[lt.idx];
      const ok = choice === q.a;""",
    """      const q = lt.qs[lt.idx];
      const ok = choice === q.a;
      if (!ok) r40Wrong(q, "legend", choice); // [R40 P1] 오답 노트""")
rep("""      const q = bt.qs[bt.idx];
      const ok = choice === q.a;""",
    """      const q = bt.qs[bt.idx];
      const ok = choice === q.a;
      if (!ok) r40Wrong(q, "buddha", choice); // [R40 P1] 오답 노트""")
rep("""    const handleAnswerSpeedQuiz = (opt) => {
      if (quizGuarded()) return;
      const q = activeSpeedQuiz;""",
    """    const handleAnswerSpeedQuiz = (opt) => {
      if (quizGuarded()) return;
      const q = activeSpeedQuiz;
      if (q && !opt.isCorrect) r40Wrong(q, "mid", (q.options || []).indexOf(opt)); // [R40 P1] 오답 노트""")
rep("""      g.r39sealResult = { stage: T.stage, pass, why, ms: Math.round(performance.now() - T.t0) };""",
    """      g.r39sealResult = { stage: T.stage, pass, why, ms: Math.round(performance.now() - T.t0) };
      if (!pass) r40WrongTimeline(T.stage); // [R40 P1] 연표 봉인 실패 → 시공의 균열""")

# ───────── 10. HUD 동기화 — 보스러시 남은 시간 ─────────
rep("""            continues: st.continues || 0, // [R39] 부활 횟수""",
    """            continues: st.continues || 0, // [R39] 부활 횟수
            r40rush: g.r40rush && !g.r40rush.ended ? { left: Math.max(0, g.r40rushLeft || 0), wins: g.r40rush.wins } : null, // [R40 P1]""")

# ───────── 11. 키보드 — 서고가 열려 있으면 타이틀 시작 키 무시 · 선후 판별 1/2 · 결과 확인 ─────────
rep("""        if (syncRef.current.gameState === "SEAL_TRIAL") {
          // [R39 P3] 시공 순서 봉인 — 키보드 1~4""",
    """        if (syncRef.current.gameState === "RUSH_PAIR") { // [R40 P1] 선후 판별 — 키보드 1 · 2
          if ((k === "1" || k === "2") && k.length === 1) {
            e.preventDefault();
            if (r40AnswerPairRef.current) r40AnswerPairRef.current(Number(k) - 1);
          }
          return;
        }
        if (syncRef.current.gameState === "R40_RESULT") { // [R40 P1] 보스러시 결과 — Enter · Space
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (r40ResultOkRef.current) r40ResultOkRef.current();
          }
          return;
        }
        if (syncRef.current.gameState === "SEAL_TRIAL") {
          // [R39 P3] 시공 순서 봉인 — 키보드 1~4""")
rep("""        if (syncRef.current.gameState === "TITLE") {
          if (e.key === " " || e.key === "Enter" || k === "j") {""",
    """        if (syncRef.current.gameState === "TITLE") {
          if (r40LibRef.current) { // [R40 P1] 시공 서고가 열려 있으면 Esc 로 닫기만
            if (e.key === "Escape") setR40Lib(null);
            return;
          }
          if (e.key === " " || e.key === "Enter" || k === "j") {""")

# ───────── 12. 타이틀 — [이어하기] · [시공 서고] 버튼(모드 선택 위) ─────────
rep("""        /* [R39 P2] 난이도 2트랙 — 무쌍(스토리 · 초등) / 정사(D&D2 · 한능검). 선택은 localStorage에 남는다 */""",
    """        /* [R40 P1] 이어하기(중단 저장이 있을 때) · 시공 서고 */
        r40RunUi ? /* @__PURE__ */ React.createElement("button", { onClick: () => { sfx("coin"); r40Resume(); }, "data-testid": "resume-btn", className: "w-full max-w-xs py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/70 text-emerald-100 font-black text-xs active:scale-95" }, "▶ 이어하기 (STAGE " + r40RunUi.stage + " · " + (R39_MODES[r40RunUi.mode] || R39_MODES.musou).tag + " · " + r40Fmt(r40RunUi.stats.score) + "점)") : null,
        /* @__PURE__ */ React.createElement("button", { onClick: () => { sfx("ui"); setR40Lib({ tab: "campaign" }); }, "data-testid": "library-btn", className: "w-full max-w-xs py-2 rounded-xl bg-slate-900/70 border border-amber-400/50 text-amber-200 font-black text-xs active:scale-95" }, "📚 시공 서고 — 연표 캠페인 · 성물 덱 · 균열 · 보스러시"),
        /* [R39 P2] 난이도 2트랙 — 무쌍(스토리 · 초등) / 정사(D&D2 · 한능검). 선택은 localStorage에 남는다 */""")

# ───────── 13. 오버레이(서고 · 선후 판별 · 결과 · 보스러시 HUD) — 봉인 시련 오버레이 앞 ─────────
rep("""      })(), gameState === "SEAL_TRIAL" && sealTrial && (() => {""",
    """      })(), gameState === "TITLE" && r40Lib ? r40LibView() : null, gameState === "RUSH_PAIR" && r40Pair ? r40PairView() : null, gameState === "R40_RESULT" && r40Result ? r40ResultView() : null, gameState === "PLAYING" ? r40RushHud() : null, /* [R40 P1] */
      gameState === "SEAL_TRIAL" && sealTrial && (() => {""")

# ───────── 14. CSS — 서고 스크롤(iOS touch-action none 예외) · textarea 선택 허용 ─────────
rep("""  @keyframes r39seal { from { width: 100%; } to { width: 0%; } } /* [R39 P3] 시공 순서 봉인 5초 바 */""",
    """  @keyframes r39seal { from { width: 100%; } to { width: 0%; } } /* [R39 P3] 시공 순서 봉인 5초 바 */
  #root [data-r40-scroll], #root [data-r40-scroll] * { touch-action: pan-x pan-y !important; } /* [R40 P1] 시공 서고는 손가락 스크롤 허용(iOS 핫픽스 예외) */
  #root textarea { -webkit-user-select: text !important; user-select: text !important; } /* [R40 P1] 기록 내보내기 칸은 글자 선택 허용 */
""" + readf("r40_css.css").rstrip("\n"))

# ───────── 15. DEV 훅 ─────────
rep("""          r39revive: () => {""",
    """          // [R40 P1] 세이브 · 서고 · 보스러시 검증
          r40: () => ({ save: JSON.parse(JSON.stringify(R40_SV)), run: r40LoadRun(), slots: r40Slots(R40_SV), rev: R40_SV_REV, pending: R40_PENDING }),
          r40reset: () => { r40Reset(); r40Bump(); return r40Load(); },
          r40clear: (stage) => { const g = gameRef.current; const s0 = R39_CUR_STAGE; if (stage) R39_CUR_STAGE = stage; const gr = r40StageClear(g, R39_CUR_STAGE); R39_CUR_STAGE = s0; return gr; },
          r40checkpoint: () => { const g = gameRef.current; return r40Checkpoint(g, R39_CUR_STAGE); },
          r40resume: () => r40Resume(),
          r40deploy: (st) => r40Deploy(st),
          r40lib: (tab) => { setR40Lib(tab ? { tab } : null); return tab || null; },
          r40equip: (id) => { r40Equip(id); return R40_SV.equippedRelics.slice(); },
          r40wrong: (src) => { const q = QUIZ_BANK[3][0]; r40Wrong(q, src || "dev", 1); return R40_SV.cracks.wrongQuizIds.slice(); },
          r40wrongTime: (st) => { r40WrongTimeline(st || R39_CUR_STAGE); r40Bump(); return R40_SV.cracks.wrongTimelineStages.slice(); },
          r40crackStart: () => r40CrackStart(),
          r40crackAnswer: (i) => r40CrackAnswer(i),
          r40rush: () => r40RushStart(),
          r40pair: (i) => r40AnswerPair(i),
          r40rushState: () => { const g = gameRef.current; return { rush: g.r40rush ? Object.assign({}, g.r40rush, { pairs: g.r40rush.pairs.length }) : null, pair: g.r40pair, left: g.r40rushLeft, boss: !!g.boss, bossActive: g.bossActive, bossHitStun: g.boss ? g.boss.hitStun : null, enraged: !!(g.boss && g.boss.r39enraged), state: syncRef.current.gameState, result: g.r40resultLast || null, zone: g.zoneIdx, x: Math.round(g.player.x) }; },
          r40export: () => r40Export(),
          r40import: (t) => { const r = r40Import(t); r40Bump(); return r; },
          r40grade: () => r40GradeOf(gameRef.current),
          r39revive: () => {""")

open(P, "w", encoding="utf-8").write(s)
print("R40 P1 patch ok —", n, "edits")
