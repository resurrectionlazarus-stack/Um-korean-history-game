"""R41 P5-G — 연출 2건(r41_p5.py 끝에서 P5-F 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

① 김원봉(내부 10 · 화면 11) 이동 잔상: 달리기 · 점프 · 회피(대시) · 교차 연사 중 어두운 코트 먹 잔상(p.ghosts shadow) ·
   은빛 / 혈홍 기류 띠(고정 링 버퍼) · 사격마다 황금 탄피(고정 풀) — 대시 슬라이드 잔상 3개(P5-E)는 그대로
② 최종 엔딩(광복 1945) · 감사 전면 재연출: Ken Burns · 샷 사이 크로스페이드 · 영웅 12명(어재연 포함) 3명씩 수묵 액자 몽타주 ·
   명조 · 금빛 불티 · 13초 호명 스크롤 · 어둠에서 밝아지는 태극기 — 김구 언급 없음 · 감사 첫 3초 건너뛰기 잠금(P5-E) 그대로
조각: r41_mod_p5g.js(모듈 범위) · r41_app_p5g.js(App 범위)
"""


def p5g_frag(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5g.js") + "\n  // src/painters.js\n")
    rep("""    const advanceToNextEraImmediate = () => {
""", readf("r41_app_p5g.js") + """    const advanceToNextEraImmediate = () => {
""")
    rep("""      r41fSiegeTick(g); // [R41 P5] P5-F""", """      r41gKwbTick(g); // [R41 P5] P5-G 김원봉 이동 잔상 · 기류 띠 · 탄피
      r41fSiegeTick(g); // [R41 P5] P5-F""")


def p5g_kwb(B):
    rep = B.rep
    # 주인공 그리기(drawHeroEnt 는 guard38 보존 구간) — 부르는 자리 바로 앞에서 기류 띠 · 탄피(몸 뒤 · 같은 깊이 순서)
    rep("""          else if (ent.k === "P") { r40HeroRim(g); drawHeroEnt(g, eObj, qt); }""",
        """          else if (ent.k === "P") { r40HeroRim(g); if (R41G_KW.on) r41gTrailDraw(ctx, g, g.player); drawHeroEnt(g, eObj, qt); } // [R41 P5] P5-G 김원봉 은빛 · 혈홍 기류 띠 · 황금 탄피""")
    # 권총 한 발마다 탄피
    rep("""      if (e) { e.ax = R41_KWB.fxAx; R41_KWB_STAT.fx++; g.r41cfx = (g.r41cfx || 0) + 1; }""",
        """      if (e) { e.ax = R41_KWB.fxAx; R41_KWB_STAT.fx++; g.r41cfx = (g.r41cfx || 0) + 1; }
      r41gCasing(g, p, dir, Z); // [R41 P5] P5-G 황금 탄피""")


def p5g_cine(B):
    # 컷씬 프레임: paint41 샷(최종 엔딩 · 감사)은 P5-G 그리기 — 샷마다 검은 페이드 대신 크로스페이드
    B.rep("""      const amp = sh.shake ? sh.shake(t) : 0;""",
          """      if (sh.paint41) { r41gFrame(S, R, sh, t, now); R.frames = (R.frames || 0) + 1; if (t * 1000 >= sh.d) { R.t0 = now - 400; r40ShotNext(); } return; } // [R41 P5] P5-G Ken Burns · 크로스페이드
      const amp = sh.shake ? sh.shake(t) : 0;""")


def p5g_dev(B):
    B.rep("""          // [R41 P5] P5-F 검증(알림 벨 · 5단 녹음 · 졸라맨 · 자막 · 콤보 해금 · 동래성)
""", """          // [R41 P5] P5-G 검증(김원봉 잔상 · 최종 엔딩)
          r41p5g: () => { const g = gameRef.current, R = r40CineRef.current, sh = (k) => (R40_CINE[k] ? R40_CINE[k].shots : []).map((s) => ({ d: s.d, paint: !!s.paint41, art: s.art41 || null, mont: s.mont41 || 0, cap: s.cap })); return { stage: R39_CUR_STAGE, stat: JSON.parse(JSON.stringify(R41G_STAT)), kw: { on: R41G_KW.on, ghosts: g.player.ghosts.filter((x) => x.k41g).length, cases: R41G_CASE.filter((c) => c.on).length }, secs: R41_FIN.secs, faces: R41_FIN_FACES.slice(), heroes: R41G_HEROES.map((h) => h.name + "|" + h.era + "|" + h.path), lib: sh("liberation1945"), trib: sh("tribute"), names: R41_TRIBUTE_NAMES.slice(), cine: R ? { key: R.key, i: R.i } : null }; },
          r41gCineAt: (i, sec) => { const R = r40CineRef.current; if (!R || !R.shots || !R.shots[i]) return false; R.i = i; R.t0 = performance.now() - (sec || 0) * 1000; R.fired = 99; setR40Cine(r40CineCap(R)); return true; },
          // [R41 P5] P5-F 검증(알림 벨 · 5단 녹음 · 졸라맨 · 자막 · 콤보 해금 · 동래성)
""")


def apply_g(B):
    p5g_frag(B)
    p5g_kwb(B)
    p5g_cine(B)
    p5g_dev(B)
