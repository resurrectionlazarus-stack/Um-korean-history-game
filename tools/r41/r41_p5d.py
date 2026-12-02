"""R41 PHASE 5-D — 오너 피드백 외과 패치(r41_p5.py 의 apply 끝 · r41_p5c.py 다음에 부른다 · 같은 PHASE 5 빌드).

 조각: r41_mod_p5d.js(모듈) · r41_app_p5d.js(App) + 고친 조각(r41_cine_p3 · r41_mod_p3 · r41_app_p1 / p3 / p5b / p5c · r41_mod_p5b / p5c · r41_css.css)
 ① 제거: 사각파 비프 / 박자음(효과음 엔진 · 컷씬 큐) · MEGA CRASH(버튼 · Q · 동시 입력 · 처리기 · 안내 글)           — p5d_sound · p5d_crash
    (청해진 컷씬은 조각 · 검사 파일에서 지웠다 — r41_cine_p3.js · r41_mod_p3.js · r41_p5.py)
 ② 버그: 6시대 광복 오발동(마지막 스테이지 전용으로) · 녹두장군(내부 8) 시작 3 ~ 5초 도트 장면(시대 묶음 유지 · 미리 받기 · 원화 관문) — p5d_fix · p5d_gate
 ③ 척준경 FX 절제(한 동작 = 원화 FX 한 장) · 도깨비 톤 표기 / 소리 · ST.5 공산 전투 포위 압박 · 신숭겸 후위 호위        — p5d_cheok · p5d_gongsan
 ④ 스테이지 진입 = Lv.1 · 레벨업 회복 25% · 4단 Lv.6 / 5단 Lv.10 · 해금 대형 콜아웃 + 첫 적중 슬로 + HUD '다음 단까지 N격파' — p5d_level
 ⑤ UI: 콤보 등급(영문) 제거 → K.O. 엠블럼에 통합 · 전투 중 연표 접기 · 세로 화면 말풍선 고정 · 캔버스 팝업 동시 상한      — p5d_ui
 ⑥ DEV 훅(검증)                                                                                                        — p5d_dev"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def esc(s):
    """원문(esbuild 출력)의 표기로: 비 ASCII 글자 → \\xNN / \\uNNNN (옛 문자열 리터럴의 앵커를 한글로 적기 위한 도우미)"""
    return "".join(ch if ord(ch) < 0x80 else ("\\x%02X" % ord(ch) if ord(ch) < 0x100 else "\\u%04X" % ord(ch)) for ch in s)


def p5d_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5d.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5d.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      r41P5bTick(g); // [R41 P5] 콤보 단수 · 콜아웃 · 스테이지 압박 · 투석 · 최종 사령관""", """      r41P5bTick(g); // [R41 P5] 콤보 단수 · 콜아웃 · 스테이지 압박 · 투석 · 최종 사령관
      r41P5dTick(g); // [R41 P5] P5-D 지금 구역 · 공산 전투 포위 물결""")


def p5d_sound(B):
    rep = B.rep
    # 녹음(징 · 차임)이 준비 전일 때 사각파 아르페지오(levelup)로 떨어지던 폴백을 끊는다
    rep('''missionGong: "levelup", bombBlast: "explosion", buddhaBell: "ult", buddhaChime: "levelup",''',
        '''missionGong: "", bombBlast: "explosion", buddhaBell: "ult", buddhaChime: "",''')
    # 이름 → 대체 표 + 낮은 나팔
    rep("""    const smpStat = { loaded: 0, failed: 0, played: 0, capped: 0, by: {} };
""", """    const smpStat = { loaded: 0, failed: 0, played: 0, capped: 0, by: {} };
    // [R41 P5] P5-D 사각파 비프 / 박자음 제거 — 이 이름들은 합성음 대신: "" = 무음 · { to } = 녹음(차임 · 징 · 각성) · horn = 낮게 깔리는 짧은 나팔(gap ms 안에는 다시 울리지 않는다).
    //  녹음이 준비 전이거나 file:// · ?sfx=synth 면 무음이다(합성 폴백 없음). 전투 예고는 붉은 예고 표시가 주 신호 — 소리는 낮게 한 번만.
    const R41_SND = { alarm: { horn: 1, gap: 3600 }, levelup: { to: "buddhaChime", v: 0.9, r: 1 }, coin: { to: "buddhaChime", v: 0.55, r: 1.26 }, go: { to: "missionGong", v: 0.7, r: 1.12 }, orb: "", ui: "", bad: "" }; // orb(정수 구슬 흡수 — 잦다) = 무음 · 기술 / 연격 해금은 그 자리에서 relicAwaken 을 직접 울린다
    const r41snd = { asked: {}, sent: {}, mute: 0, horn: 0, t: {} };
    smpStat.r41 = r41snd;
    const r41Horn = (o) => { // war_horn 앞머리 1.1초를 피치 0.62 로(끝은 페이드) — warHorn 의 동시 발음 칸을 차지하지 않는다
      const b = smpBuf.warHorn;
      if (!b) { r41snd.mute++; return; }
      const src = ac.createBufferSource(), gn = ac.createGain(), t0 = ac.currentTime, v = (SMP_VOL.warHorn || 0.6) * 0.5 * (o && o.v || 1);
      src.buffer = b;
      src.playbackRate.value = 0.62;
      gn.gain.setValueAtTime(1e-4, t0);
      gn.gain.linearRampToValueAtTime(v, t0 + 0.05);
      gn.gain.setValueAtTime(v, t0 + 0.6);
      gn.gain.exponentialRampToValueAtTime(1e-4, t0 + 1.1);
      src.connect(gn);
      gn.connect(master);
      src.start(t0);
      src.stop(t0 + 1.15);
      r41snd.horn++;
    };
""")
    # 합성음 표: 사각파 / 순음 비프 정의를 지운다(guardUp 은 고역 잡음 '칙'만 남긴다)
    rep("""      orb: () => {
        tone("sine", 660, 660, 0.07, 0.18);
        tone("sine", 990, 990, 0.09, 0.15, 0.06);
      },""", """      orb: () => {
      }, // [R41 P5] P5-D 삐 소리 제거(구슬 흡수 = 무음 · 기술 해금 = 녹음 relicAwaken)""")
    rep("""      addLight(p.x, p.z, 50, 120, U.color, 1, 18);
      sfx("orb");""", """      addLight(p.x, p.z, 50, 120, U.color, 1, 18);
      sfx("relicAwaken", { v: 0.8 }); // [R41 P5] P5-D 기술 해금 = 녹음(삐 소리 orb 대신)""")
    rep("""      levelup: () => [523, 659, 784, 1046].forEach((f, i) => tone("square", f, f, 0.12, 0.11, i * 0.07)),""",
        """      levelup: () => {
      }, // [R41 P5] P5-D 사각파 아르페지오 제거(→ 녹음 buddhaChime)""")
    rep("""      coin: () => {
        tone("square", 988, 988, 0.07, 0.12);
        tone("square", 1319, 1319, 0.22, 0.12, 0.07);
      },""", """      coin: () => {
      }, // [R41 P5] P5-D 사각파 2음 제거(→ 녹음 buddhaChime)""")
    rep("""      ui: () => tone("square", 840, 840, 0.04, 0.07),""", """      ui: () => {
      }, // [R41 P5] P5-D 사각파 '틱' 제거(초읽기 포함 — 무음)""")
    rep("""      bad: () => tone("square", 200, 140, 0.22, 0.17),
      go: () => [784, 988, 1319].forEach((f, i) => tone("square", f, f, 0.1, 0.14, i * 0.08)),""",
        """      bad: () => {
      }, // [R41 P5] P5-D 사각파 하강음 제거(무음)
      go: () => {
      }, // [R41 P5] P5-D 사각파 아르페지오 제거(→ 녹음 missionGong)""")
    rep("""      alarm: () => {
        tone("square", 1180, 1180, 0.07, 0.1);
        tone("square", 1180, 1180, 0.07, 0.1, 0.12);
      },""", """      alarm: () => {
      }, // [R41 P5] P5-D 삐삐 2연타 제거(→ 낮은 나팔 r41Horn)""")
    rep("""      guardUp: () => {
        tone("square", 1320, 1180, 0.05, 0.07);
        noise(0.05, 0.12, "highpass", 3e3, 0, 0.6);
      },""", """      guardUp: () => {
        noise(0.05, 0.12, "highpass", 3e3, 0, 0.6); // [R41 P5] P5-D 사각파 제거 — 방패를 드는 '칙' 소리(잡음)만
      },""")
    # play(): 이름을 바꿔 끼우고, 표에 없는 이름은 무음(전에는 ui 삐 소리)
    rep("""        if (voices > 26) return;
        voices++;""", """        if (voices > 26) return;
        const Q41 = R41_SND[name]; // [R41 P5] P5-D 비프 대체 표
        if (Q41 !== void 0) {
          r41snd.asked[name] = (r41snd.asked[name] || 0) + 1;
          if (!Q41) { r41snd.mute++; return; }
          const now41 = performance.now(), k41 = Q41.horn ? "horn" : Q41.to;
          if (Q41.gap && now41 - (r41snd.t[k41] == null ? -1e9 : r41snd.t[k41]) < Q41.gap) { r41snd.mute++; return; }
          r41snd.t[k41] = now41;
          if (Q41.horn) { r41Horn(o); return; }
          if (!smpBuf[Q41.to]) { r41snd.mute++; return; }
          name = Q41.to;
          o = { v: (o && o.v || 1) * Q41.v, r: (o && o.r || 1) * Q41.r };
          r41snd.sent[name] = (r41snd.sent[name] || 0) + 1;
        }
        voices++;""")
    rep("""          (DEFS[name] || DEFS.ui)();""", """          if (DEFS[name]) DEFS[name](); // [R41 P5] P5-D 표에 없는 이름은 무음(전에는 ui 삐 소리)""")
    # 컷씬의 비프 큐 5곳(R40 기준 컷씬 — R41 컷씬 2곳은 r41_cine_p3.js 에서 징으로 바꿨다)
    rep("""sfx: [[0.2, "missionGong", { v: 0.8 }], [1.4, "levelup", { v: 0.6 }]]""", """sfx: [[0.2, "missionGong", { v: 0.8 }]]""")
    rep("""sfx: [[0.1, "missionGong", { v: 1 }], [0.9, "levelup", { v: 0.8 }], [1.6, "warHorn", { v: 0.7, r: 1.2 }]]""", """sfx: [[0.1, "missionGong", { v: 1 }], [1.6, "warHorn", { v: 0.7, r: 1.2 }]]""")
    rep("""sfx: [[1.9, "alarm", { v: 0.9 }], [2.1, "bossRoar", { v: 0.9, r: 1.1 }]]""", """sfx: [[2.1, "bossRoar", { v: 0.9, r: 1.1 }]]""")
    rep("""sfx: [[0.4, "breath", { v: 0.8 }], [2.6, "guardUp", { v: 0.6 }]]""", """sfx: [[0.4, "breath", { v: 0.8 }]]""")
    rep("""sfx: [[0.2, "missionGong", { v: 0.9 }], [1.2, "levelup", { v: 0.7 }]]""", """sfx: [[0.2, "missionGong", { v: 0.9 }]]""")


def p5d_crash(B):
    rep = B.rep
    # 처리기(triggerMegaCrash) 통째로 · 상수 · 잠금 타이머
    B.sub(r"    const triggerMegaCrash = \(\) => \{\n[\s\S]*?\n    \};\n(?=    const triggerJump = \(\) => \{\n)", "", 1)
    rep("""  var MEGA_CRASH_MIN_HP = 0.12;
  var MEGA_CRASH_COST = 0.1;
  var MEGA_CRASH_RADIUS = 190;
  var MEGA_CRASH_IFRAMES = 28;
  var MEGA_CRASH_CHORD = 3;
""", "")
    rep("""        if (p.megaLock > 0) p.megaLock--;
""", "")
    # 공격 + 점프 동시 입력(점프 쪽 · 공격 쪽) — R41 P2 의 앵커는 이미 지나갔다(이 패치는 그 뒤에 얹힌다)
    rep("""      if (g.tick - ((_a = g.lastAtkPress) != null ? _a : -99) <= MEGA_CRASH_CHORD && triggerMegaCrash()) return;
      g.lastJumpPress = g.tick;
""", "")
    rep("""      if (g.tick - ((_a = g.lastJumpPress) != null ? _a : -99) <= MEGA_CRASH_CHORD && triggerMegaCrash()) return;
      g.lastAtkPress = g.tick;
""", """      g.lastAtkPress = g.tick; // [R41 P5] P5-D 동시 입력 판정은 걷었다 — 진단 훅이 읽는 마지막 공격 입력 시각만 남긴다
""")
    # 키보드 Q
    rep("""          triggerGuard();
        } else if (k === "q") {
          e.preventDefault();
          triggerMegaCrash();
        }""", """          triggerGuard();
        }""")
    # 버튼 + 12칸 재배분: 링 2 + 아이템 6 + 막기 4
    B.sub(r',\n        /\* @__PURE__ \*/ React\.createElement\(\n          "button",\n          \{\n            onPointerDown: \(e\) => \{\n              e\.preventDefault\(\);\n              triggerMegaCrash\(\);\n            \},[\s\S]*?"Q"\)\n        \)', "", 1)
    rep("""              className: `col-span-5 py-2 rounded-xl border font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition min-w-0 ${cnt > 0 ?""",
        """              className: `col-span-6 py-2 rounded-xl border font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition min-w-0 ${cnt > 0 ?""")
    rep("""            className: "relative overflow-hidden col-span-3 py-2 rounded-xl border font-black text-xs flex flex-col items-center justify-center active:scale-95 bg-gradient-to-br from-sky-500 to-indigo-700 text-white border-sky-300/60",""",
        """            className: "relative overflow-hidden col-span-4 py-2 rounded-xl border font-black text-xs flex flex-col items-center justify-center active:scale-95 bg-gradient-to-br from-sky-500 to-indigo-700 text-white border-sky-300/60",""")
    # 안내 글 3곳(바닥 예고 해설 · 타이틀 조작 안내 · 일시정지 조작표)
    rep(esc("""비켜서거나 막기·메가 크래시로 받아치세요!"""), esc("""비켜서거나 막기로 받아치세요!"""))
    rep(esc(""" · E 막기 · Q 크래시 · P 일시정지"""), esc(""" · E 막기 · P 일시정지"""))
    rep(esc("""막기는 맞기 직전에 누르면 저스트 패링 · 크래시는 체력 10%로 포위 탈출"""), esc("""막기는 맞기 직전에 누르면 저스트 패링"""))
    rep(esc("""        ["메가 크래시 (HP 10%)", "Q · 공격+점프"],
"""), "")


def p5d_fix(B):
    rep = B.rep
    # 6시대 광복 오발동: 광복 연출 · 필살의 색 복원은 마지막 스테이지(다음 스테이지 없음)에서만 — 6시대의 양요(내부 12) · 독립 전쟁(내부 9)에서는 여느 스테이지처럼 넘어간다
    rep("""              if (g.era === 6) {
                startLiberation(g);""", """              if (g.era === 6 && r41IsFinal()) { // [R41 P5] P5-D 마지막 스테이지 전용
                startLiberation(g);""")
    rep("""      if (g.era === 6) {
        g.liberated = true;
        setLiberationColorMode(true);
      }""", """      if (g.era === 6 && r41IsFinal()) { // [R41 P5] P5-D 필살의 색 복원(광복)도 마지막 스테이지 전용
        g.liberated = true;
        setLiberationColorMode(true);
      }""")
    rep("""      if (targetEra < 6) {
        g.liberated = false;
        setLiberationColorMode(false);
      }""", """      if (targetEra < 6 || !r41IsFinal()) { // [R41 P5] P5-D 6시대라도 마지막 스테이지가 아니면 광복 색을 걷는다
        g.liberated = false;
        setLiberationColorMode(false);
      }""")


def p5d_gate(B):
    rep = B.rep
    # (가) 시대 묶음 해제: 다음 스테이지(화면 순서) · 곧 들어갈 출격 스테이지의 시대 묶음은 남긴다
    rep("""releaseEraAssets([targetEra, targetEra + 1]);""", """releaseEraAssets(r41EraKeep(targetEra)); // [R41 P5] P5-D 다음 스테이지의 시대 묶음도 남긴다(6시대 → 5시대로 되돌아가는 내부 12 → 8)""")
    # (나) 미리 받기: 보스 격파 때 다음 스테이지의 시대 묶음 · 효과음 / 출격 · 이어하기 때 그 스테이지의 시대 묶음
    # (효과음 미리 받기는 호출 자리를 늘리지 않는다 — guard38 의 r37preload 호출 수 3 유지: 있던 줄의 '시대 + 1'을 '다음 스테이지의 시대'로 바꾼다)
    rep("""              { const nx41 = r41NextId(R39_CUR_STAGE); if (nx41) loadStageArt(nx41, g.quality.dpr || 1); } // [R40 P6 → R41 P3] 다음 스테이지 원화도 미리
              // [R37] 다음 시대 효과음도 함께
              if (g.era < 6 && sfxRef.current) sfxRef.current.r37preload(g.era + 1);""",
        """              const e41n = r41EraOf(r41NextId(R39_CUR_STAGE)); // [R41 P5] P5-D 다음 스테이지(화면 순서)의 시대 — '시대 + 1'이 아닐 수 있다(내부 12 = 6시대 → 내부 8 = 5시대)
              { const nx41 = r41NextId(R39_CUR_STAGE); if (nx41) { loadStageArt(nx41, g.quality.dpr || 1); if (e41n && e41n !== g.era) loadEraAssets(e41n, g.quality.dpr || 1); } } // [R40 P6 → R41 P3] 다음 스테이지 원화도 미리 · [R41 P5] P5-D 그 스테이지의 시대 묶음도
              // [R37] 다음 시대 효과음도 함께 · [R41 P5] P5-D 다음 스테이지의 시대가 다르면 그 시대의 것을
              { const e41s = e41n && e41n !== g.era ? e41n : g.era < 6 ? g.era + 1 : 0; if (e41s && sfxRef.current) sfxRef.current.r37preload(e41s); }""")
    rep("""if (st6) loadStageArt(st6, r40Dpr()); } // [R40 P6] 그 스테이지 원화를 미리 읽는다""",
        """if (st6) { loadStageArt(st6, r40Dpr()); loadEraAssets(r41EraOf(st6), r40Dpr()); } } // [R40 P6] 그 스테이지 원화를 미리 읽는다 · [R41 P5] P5-D 시대 묶음도""")
    # (다) 원화 관문: 덜 구워졌으면 시뮬레이션을 멈추고(프레임) 수묵 가림막만 그린다(렌더)
    rep("""        if (g.ultFreeze > 0 && syncRef.current.gameState === "PLAYING") {
          g.ultFreeze = Math.max(0, g.ultFreeze - dt / STEP_MS);
          timedRender(-1);""", """        if (r41GateCheck(g, syncRef.current.gameState)) { acc = 0; renderScene(); return; } // [R41 P5] P5-D 스테이지 원화 관문(옛 도트 장면이 비치지 않게)
        if (g.ultFreeze > 0 && syncRef.current.gameState === "PLAYING") {
          g.ultFreeze = Math.max(0, g.ultFreeze - dt / STEP_MS);
          timedRender(-1);""")
    rep("""        if (TITLE_GATE.closed) {
          TITLE_GATE.closed = false;
          TITLE_GATE.fade0 = performance.now();
        }""", """        if (r41GateCheck(g, sync.gameState)) { // [R41 P5] P5-D 스테이지 원화 관문: 시대 묶음 · 스테이지 묶음이 구워질 때까지 수묵 가림막(타이틀과 같은 그림). 그리기 직전에도 확인한다 — 틱 안에서 스테이지가 바뀐 바로 그 프레임부터 가린다
          screen.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
          screen.imageSmoothingEnabled = true;
          drawTitleCurtain(screen, VIEW_W, VIEW_H, r41GateP(g), 1);
          return;
        }
        if (TITLE_GATE.closed) {
          TITLE_GATE.closed = false;
          TITLE_GATE.fade0 = performance.now();
        }""")


    # 검증용: 원화 없이(옛 도트 장면 · 시대 공통 주인공으로) 그린 전투 프레임 수 — 관문이 제 몫을 하면 0 에서 늘지 않는다
    rep("""        const AS = r40ArtView(eraAssetsAny(g.era, dpr), dpr); // [R40 P6] 스테이지 전용 원화 층""",
        """        const AS = r40ArtView(eraAssetsAny(g.era, dpr), dpr); // [R40 P6] 스테이지 전용 원화 층
        if (sync.gameState === "PLAYING" && !state.disabled && (!AS || !stageArtAny(R39_CUR_STAGE, dpr))) R41_GATE.dots++; // [R41 P5] P5-D 검증: 원화 없이 그린 전투 프레임 수""")


def p5d_cheok(B):
    rep = B.rep
    # 소리: 용 포효 → 도깨비 · 귀신 무장(낮게 끓는 울음)
    rep("""      sfx("dragonRoar");
      g.r33dragons = (g.r33dragons || 0) + 1;""", """      if (r41Cheok()) r41CheokRoar(ult); else sfx("dragonRoar"); // [R41 P5] P5-D 척준경 = 도깨비 · 귀신 무장의 소리
      g.r33dragons = (g.r33dragons || 0) + 1;""")
    # 5단 뒤의 파동: 먹 고리 3개만(충격 고리 · 섬광은 필살의 파동에서만)
    rep("""        addShock(cx, pp.z, P.primary, R, 16);
        r41HfxPulse(gg, cx, pp.z, i); // [R41 P5] P5-C 파동마다 커지는 섬광""",
        """        if (ult) { addShock(cx, pp.z, P.primary, R, 16); r41HfxPulse(gg, cx, pp.z, i); } // [R41 P5] P5-C 파동마다 커지는 섬광 → P5-D 5단 뒤의 파동은 먹 고리만(충격 고리 · 섬광은 필살에서만)""")
    # 5단 마무리 직후(50틱 안)의 공중 내리꽂기: 척준경은 십자 수묵을 그리지 않는다 — 5단 장면에는 크레이터 한 장 + 먹 고리 3개만 남는다(공격을 연타해도)
    rep("""      if (r40Fx("r41_fx_combo4_cross", p.x, p.z, p.y + 40, 0.7, 16, 0, p.facing, 2, 1.25)) g.r41cfx = (g.r41cfx || 0) + 1; // [R41 P5] 공중 강타 = 십자 수묵""",
        """      if (!(r41Cheok() && g.tick - (g._fin41 == null ? -999 : g._fin41) < 50) && r40Fx("r41_fx_combo4_cross", p.x, p.z, p.y + 40, 0.7, 16, 0, p.facing, 2, 1.25)) g.r41cfx = (g.r41cfx || 0) + 1; // [R41 P5] 공중 강타 = 십자 수묵 · P5-D 척준경의 5단 직후에는 생략""")
    # 일섬 이름
    rep("""      const nm = SPECIAL_NAME[g.era] || SPECIAL_NAME[1];""", """      const nm = r41Cheok() ? R41_CHEOK_TXT.special : SPECIAL_NAME[g.era] || SPECIAL_NAME[1]; // [R41 P5] P5-D 척준경: 청룡 → 도깨비 톤""")


def p5d_gongsan(B):
    rep = B.rep
    # 견훤이 쓰러진 뒤의 포위: 8 → 10명(셋마다 기병 · 방패 정예) — 양쪽에서 더 촘촘히. 신숭겸은 왕건의 등 뒤에 선다
    rep("""      for (let i = 0; i < 8; i++) {
        const left = i % 2 === 0;
        addTimer(6 + i * 5, () => spawnEnemyAt(left ? L - 20 : R + 20, 360 + (i * 37) % 120, { unit: i % 4 === 3 ? "JURCHEN_CAV" : "KHITAN_INF", keepPos: true }));
      }
      const e = r40Ent(g, "st05_shinsunggyeom", clamp(p.x - 80, L + 40, R - 40), clamp(p.z + 14, 356, 480), { role: "ssg", pose: "idle", name: "신숭겸 장군", hp: 5, hold: 56, side: 14 });
      r40Say(e, "폐하, 갑옷을 바꿔 입으소서 — 제가 적을 끌어내겠습니다!", 170);""",
        """      for (let i = 0; i < R41_GONGSAN.encircle.n; i++) { // [R41 P5] P5-D 포위 10명: 셋마다 기병 · 방패 정예 · 도끼병 — 양쪽에서 동시에
        const left = i % 2 === 0;
        addTimer(6 + i * 4, () => r41GsSpawn(gameRef.current, left ? L - 20 : R + 20, 360 + (i * 37) % 120, i % 3 === 2 ? "JURCHEN_CAV" : i % 3 === 0 ? "KHITAN_INF" : "JURCHEN_INF"));
      }
      const e = r40Ent(g, "st05_shinsunggyeom", clamp(p.x - p.facing * R41_GONGSAN.ssg.back, L + 40, R - 40), clamp(p.z + 12, 356, 480), { role: "ssg", pose: "idle", name: "신숭겸 장군", hp: R41_GONGSAN.ssg.hp, hold: 40, side: 14, face: -p.facing });
      r40Say(e, R41_GONGSAN.ssg.say.in, 170); // [R41 P5] P5-D 후위 호위의 대사""")
    rep("""      r40Say(e, "폐하… 부디 뜻을 이루소서…", 150);""", """      r40Say(e, R41_GONGSAN.ssg.say.end, 160);""")
    rep("""          if (e.hold > 0) { e.hold--; e.pose = "idle"; continue; }
          const r = r40AllyStep(g, e, { reach: 58, k: 0.09, cd: 40, spd: 3.2 });
          if (e.hurt > 0) { e.hurt--; e.pose = "hit"; }
          else e.pose = r === "hit" || r === "atk" ? "fight" : "idle";
          if (e.t % 150 === 149 && r40Near(g, e.x, e.z, 120)) { e.hurt = 16; e.flash = 8; e.hp--; spawnHitSpark(e.x, e.z, 70, true); sfx("hurt", { v: 0.5 }); }""",
        """          if (e.hold > 0) { e.hold--; e.pose = "idle"; e.face = -g.player.facing; continue; }
          const r = r41SsgGuard(g, e); // [R41 P5] P5-D 후위 호위: 왕건 곁을 떠나지 않고 등 뒤로 다가오는 적을 막아선다(전에는 가장 가까운 적을 쫓아 멀리 나갔다)
          if (e.hurt > 0) { e.hurt--; e.pose = "hit"; }
          else e.pose = r === "hit" || r === "atk" ? "fight" : "idle";
          if (e.t % R41_GONGSAN.ssg.hurtEvery === R41_GONGSAN.ssg.hurtEvery - 1 && r40Near(g, e.x, e.z, 120)) { e.hurt = 16; e.flash = 8; e.hp--; spawnHitSpark(e.x, e.z, 70, true); sfx("hurt", { v: 0.5 }); r41SsgLine(g, e); }""")


def p5d_level(B):
    rep = B.rep
    # 스테이지 진입(switchEraDirectly — r39SetStage 가 부른다): 레벨 1 · 경험치 0 · 공격력 = 시대 기준치 · 잡몹 체력 기준도 Lv.1
    rep("""      g.stats.weaponTier = 1;
      g.stats.weaponLabel = null;
      g.stats.powerAtEraStart = g.stats.atk + g.stats.level * 38;""", """      g.stats.weaponTier = 1;
      g.stats.weaponLabel = null;
      r41StageLv1(g.stats, targetEra); // [R41 P5] P5-D 스테이지 진입 = Lv.1(레벨 1 · 경험치 0 · 다음 레벨 100 · 공격력 = 시대 기준치 · powerAtEraStart 도 Lv.1) — 이어하기는 이 뒤에 저장값을 되살린다""")
    # 다음 스테이지로: +110 이월을 없앤다(소프트 캡은 각성 단계만 다듬는다)
    rep("""        r39SetStage(next41);
        g.stats.atk += 110;
        r39SoftCap(g.stats, g.era); // [R39 P2] 시대별 공격력 소프트 캡""", """        r39SetStage(next41);
        r39SoftCap(g.stats, g.era); // [R39 P2] 시대별 공격력 소프트 캡 · [R41 P5] P5-D 공격력은 r39SetStage 가 시대 기준치로 되돌렸다(+110 이월 없음)""")
    # 서고 출격: 화면 번호에 따른 레벨 보정을 없앤다(출격도 Lv.1)
    rep("""      g.stats.level = Math.max(g.stats.level, (r41No(stage) - 1) * 2 + 1); // [R41 P3] 화면 번호 기준
""", """      // [R41 P5] P5-D 출격도 Lv.1(전에는 (화면 번호 − 1) × 2 + 1 로 올렸다)
""")
    # 레벨업 회복: 전부 → 최대 체력의 25%
    rep("""        st.atk += 40;
        st.hp = st.maxHp;
        sfx("levelup");""", """        st.atk += 40;
        st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * R41_LV.healK)); // [R41 P5] P5-D 레벨업 회복 = 최대 체력의 25%(전에는 전부)
        sfx("levelup");""")
    # HUD: 다음 단까지 남은 격파 수 · 콜아웃 표시 시간(해금 콜아웃은 조금 길다)
    rep("""combo41: r41ComboSt(g), // [R41 P5] K.O. 엠블럼 · 콤보 단수""", """combo41: r41ComboSt(g), next41: r41NextStep(g), // [R41 P5] K.O. 엠블럼 · 콤보 단수 · P5-D 다음 단까지 남은 격파""")
    rep("""c.key === r41Call.key ? null : c), R41_CALL.ms + 40);""", """c.key === r41Call.key ? null : c), (r41Call.ms || R41_CALL.ms) + 40);""")


def p5d_ui(B):
    rep = B.rep
    # 콤보 등급(영문 A · S · SSS + SWIFT WARRIOR …) 블록을 지운다 — 연격 수는 우측 상단 K.O. 엠블럼(r41KoEl)이 함께 보여 준다
    B.sub(r'hud\.combo > 0 && /\* @__PURE__ \*/ React\.createElement\("div", \{ className: "text-right flex flex-col items-end" \},[\s\S]*?comboRank\.title\)\)',
          lambda m: "null /* [R41 P5] P5-D 영문 콤보 등급 제거 — 연격 수는 K.O. 엠블럼에 통합 */", 1)
    # 전투 중 표식(연표 접기) · 배치(세로 / 가로)
    rep(""""data-r41ui": "1", /* [R41 P5] UI 스킨 범위 */""", """"data-r41ui": "1", /* [R41 P5] UI 스킨 범위 */
        "data-r41fight": gameState === "PLAYING" && hud.zoneState === "LOCKED" ? "1" : "0", /* [R41 P5] P5-D 전투 중: 상단 연표를 접는다 */""")
    rep("""    const compact = layout.compact;
""", """    const compact = layout.compact;
    R41_LAYOUT.wide = wide; // [R41 P5] P5-D 캔버스 쪽(말풍선 자리)이 배치를 안다
""")
    # 세로 화면 말풍선: HUD 패널 아래 고정 띠
    rep("""    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(t.c, bx - t.w / 2, by - t.h / 2, t.w, t.h);
  }
  function drawWeaponTrail(ctx, pts, fx) {""", """    ctx.imageSmoothingEnabled = true;
    { const B41 = r41BubbleFit(bx, by, t.w, t.h); bx = B41.x; by = B41.y; } // [R41 P5] P5-D 세로 화면: 말풍선은 HUD 패널 아래 고정 띠 · 가로 화면: 화면 밖으로 잘리지 않게 가로만 맞춘다
    ctx.drawImage(t.c, bx - t.w / 2, by - t.h / 2, t.w, t.h);
  }
  function drawWeaponTrail(ctx, pts, fx) {""")
    rep("""        const camRX = clamp(g.cameraX + g.kickX, 0, MAX_CAM);""", """        const camRX = clamp(g.cameraX + g.kickX, 0, MAX_CAM);
        R41_BUBBLE.cam = camRX; R41_BUBBLE.n = 0; // [R41 P5] P5-D 말풍선 고정 띠의 기준""")
    # 캔버스 팝업 동시 상한: 피해 숫자 10(혼전 8) · 글자 팝업(기술 이름 · 알림) 3
    rep("""      if (crowd41 && g.damagePopups.length >= 14) { g.r41popSkip = (g.r41popSkip || 0) + 1; return; }
      if (g.damagePopups.length > 28) g.damagePopups.shift();
      g.damagePopups.push({""", """      { // [R41 P5] P5-D 동시 상한 — 넘치면 숫자는 버리고, 글자 팝업은 가장 오래된 것을 지운다(새 알림이 보인다)
        const L41 = g.damagePopups, num41 = typeof value === "number";
        let n41 = 0, t41 = 0, old41 = -1;
        for (let i = 0; i < L41.length; i++) { if (L41[i].num41) n41++; else { t41++; if (old41 < 0) old41 = i; } }
        if (num41 && n41 >= (crowd41 ? R41_POP.numCrowd : R41_POP.num)) { g.r41popSkip = (g.r41popSkip || 0) + 1; return; }
        if (!num41 && t41 >= R41_POP.text && old41 >= 0) { L41.splice(old41, 1); g.r41popDrop = (g.r41popDrop || 0) + 1; }
      }
      g.damagePopups.push({
        num41: typeof value === "number",""")


def p5d_dev(B):
    B.rep("""          // [R41 P5] P5-C 검증(왕건 · 척준경 전용 FX)
""", """          // [R41 P5] P5-D 검증(원화 관문 · 비프 대체 · 공산 전투 · Lv.1 초기화 · 해금 강조 · 팝업 상한)
          r41p5d: () => { const g = gameRef.current, st = g.stats, d = g.quality.dpr || 1, S = sfxRef.current ? sfxRef.current.sampleStats : null; return { stage: R39_CUR_STAGE, era: g.era, final: r41IsFinal(), gate: { on: R41_GATE.on, open: R41_GATE.open, key: R41_GATE.key, n: R41_GATE.n, dots: R41_GATE.dots, max: R41_GATE.max, log: R41_GATE.log.slice(), off: R41_GATE.off }, art: { era: !!eraAssetsReady(g.era, d) || !!eraAssetsAny(g.era, d), eraStatus: eraLoadInfo(g.era).status, stage: !!stageArtAny(R39_CUR_STAGE, d), busy: r41ArtBusy(R39_CUR_STAGE, g.era, d), keep: r41EraKeep(g.era), eras: Object.keys(assetDebug.eras || {}) }, snd: S && S.r41 ? JSON.parse(JSON.stringify(S.r41)) : null, lv: { level: st.level, exp: st.exp, maxExp: st.maxExp, atk: st.atk, base: r41BaseAtk(g.era), p0: st.powerAtEraStart, hp: st.hp, maxHp: st.maxHp }, combo: r41ComboSt(g), next: r41NextStep(g), comboCfg: Object.assign({}, R41_COMBO), unlock: { calls: R41_UNLOCK_STAT.calls.slice(), first: R41_UNLOCK_STAT.first.slice(), pending: Object.assign({}, g.r41first || {}) }, gs: g.r41gs ? JSON.parse(JSON.stringify(g.r41gs)) : null, press: r41Press(), zi: R41_ZI.v, ssg: g.r40x && g.r40x.ssg ? { hp: g.r40x.ssg.ent.hp, x: Math.round(g.r40x.ssg.ent.x), dx: Math.round(g.r40x.ssg.ent.x - g.player.x), face: g.r40x.ssg.ent.face, pose: g.r40x.ssg.ent.pose, say: g.r40x.ssg.ent.say || null, done: g.r40x.ssg.done } : null, pop: { n: g.damagePopups.length, num: g.damagePopups.filter((q) => q.num41).length, text: g.damagePopups.filter((q) => !q.num41).length, skip: g.r41popSkip || 0, drop: g.r41popDrop || 0, cfg: R41_POP }, liberated: !!g.liberated, layout: Object.assign({}, R41_LAYOUT), bubble: Object.assign({}, R41_BUBBLE), hfx: { dropped: Object.assign({}, R41_HFX_STAT.dropped), sparkCut: R41_HFX_STAT.sparkCut }, slowMo: g.slowMo || 0 }; },
          r41gate: (on) => { R41_GATE.off = on === false; return !R41_GATE.off; },
          r41lv1: () => { const g = gameRef.current; r41StageLv1(g.stats, g.era); return { level: g.stats.level, atk: g.stats.atk }; },
          r41kills: (n) => { const g = gameRef.current; for (let i = 0; i < (n || 1); i++) killEnemyCredit({ x: g.player.x + 60, z: g.player.z, facing: -1 }); return { level: g.stats.level, kills: g.stats.kills, hp: g.stats.hp }; },
          // [R41 P5] P5-C 검증(왕건 · 척준경 전용 FX)
""")


def apply_d(B):
    p5d_frag(B)
    p5d_sound(B)
    p5d_crash(B)
    p5d_fix(B)
    p5d_gate(B)
    p5d_cheok(B)
    p5d_gongsan(B)
    p5d_level(B)
    p5d_ui(B)
    p5d_dev(B)
