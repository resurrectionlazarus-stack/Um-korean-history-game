"""R41 P5-H — 최종 엔딩 「시공의 보고(1945 → 2026)」 전면 교체(r41_p5.py 끝에서 P5-G 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

· 아트: R41-Ending-8(tools/r41/apply_end41.py) — 새 엔딩 원화 8장(assets/cine/r41_end_*) · 김좌진 atk1 / point 남색 코트 리터치 2장
· 옛 엔딩을 빌드에서 지운다: P5-E 의 초상 몽타주(c41Faces · R41_FIN_FACES) · 호명 크레딧(c41Scroll · R41_TRIBUTE_NAMES · c41Black) · 감사 문구 샷,
  P5-G 의 영웅 12명 수묵 액자 몽타주(R41G_HEROES · r41gFrame1 · r41gMontage · r41gStrip · r41gMont) · 필름 띠 · 호명 스크롤 · 태극기 감사 문구
  (P5-G 의 그리기 엔진 — r41gKB · r41gText · r41gInk · r41gEmbers · r41gFrame 크로스페이드 — 은 그대로 쓴다)
· 새 8샷(엔딩 4 · 감사 4 = 39.5초 · v2 원화 1920x1080 불투명 · 김구 합성 오버레이 없음) = r41_mod_p5h.js · 크로스페이드 0.8초 · 엔딩 → 감사 사이도 크로스페이드(검은 화면 없음)
· 자막 상자(cinema-cap)는 최종 엔딩 · 감사 컷씬에서 숨긴다(data-fin41 · r41_css.css) — 글은 캔버스 하단 25% 세이프존의 명조 타이포만
· 정책: 백범 김구 선생 정식 편입 — P5-E / P5-G 의 '엔딩 김구 언급 0' 규칙 해제(check41 · qa_p5e_smoke · qa_p5g_smoke 갱신)
· 그대로: 엔딩곡(shinsi_ending) 갈래 · 감사 첫 3초 건너뛰기 잠금 · 엔딩에서 건너뛰면 감사로(P5-E)
"""


def cut(B, start, end, new, keep_end=True):
    """B.s 에서 start(한 번만 나와야 한다) ~ end(start 뒤 첫 자리) 사이를 new 로 바꾼다. keep_end = end 문자열은 남긴다."""
    import sys
    if B.s.count(start) != 1:
        print("CUT START MISMATCH P5-H (%d): %r" % (B.s.count(start), start[:120]))
        sys.exit(1)
    a = B.s.index(start)
    b = B.s.find(end, a + len(start))
    if b < 0:
        print("CUT END MISSING P5-H: %r" % end[:120])
        sys.exit(1)
    if not keep_end:
        b += len(end)
    B.s = B.s[:a] + new + B.s[b:]
    B.n += 1


def p5h_strip_p5e(B):
    # P5-E: 초상 몽타주 · 호명 크레딧 도구와 옛 엔딩 · 감사 샷
    cut(B, "  // 최종 엔딩 3샷: 11스테이지 주인공 초상이 차례로 겹쳐 지나가고 단비로 끝난다", "  Object.assign(R40_CINE, {\n",
        "  // [R41 P5] P5-H: 옛 최종 엔딩의 초상 몽타주(c41Faces) · 호명 크레딧(c41Scroll) · 감사 문구는 지웠다 — 새 엔딩 「시공의 보고」 = P5-H\n")
    cut(B, "    // 최종 엔딩 · 감사(R41_ENDING[10]) — 합계 26초\n", "\n  });\n  // 코드 그림 1샷 컷씬 5편에 원화 연결",
        "    // 최종 엔딩 · 감사(R41_ENDING[10]) — 샷은 P5-H(r41_mod_p5h.js)가 채운다\n"
        "    liberation1945: { fin41: true, shots: [] },\n"
        "    tribute: { fin41: true, tribute41: true, shots: [] }")
    # 마지막 스테이지에 들어설 때: 옛 초상 12장 대신 새 엔딩 원화 9장을 미리 받는다
    B.rep("      if (stage === R41_FIN.stage) for (const p of R41_FIN_FACES) { r41Img(p); n++; }",
          "      if (stage === R41_FIN.stage) for (const p of R41H_WARM) { r41Img(p); n++; } // [R41 P5] P5-H 새 엔딩 원화 9장(2026 한강 · 백범 풀프레임 포함) 미리 받기")


def p5h_strip_p5g(B):
    # P5-G: 영웅 몽타주 표 · 호명 스크롤 · 감사 문구를 걷어 내고 그리기 엔진만 남긴다
    cut(B, "  // ── ② 최종 엔딩(광복 1945) · 감사 — 정지 슬라이드 · 0.3초 초상 번쩍임", "  var R41G_END = {",
        "  // ── ② 최종 엔딩 · 감사 그리기 엔진 — Ken Burns(r41gKB) · 명조(r41gText) · 먹빛(r41gInk) · 금빛 불티(r41gEmbers) · 크로스페이드(r41gFrame)\n"
        "  //    (영웅 몽타주 · 필름 띠 · 호명 스크롤 · 감사 문구는 P5-H 에서 지웠다 — 샷 구성 = r41_mod_p5h.js)\n"
        "  var R41G_SERIF = \"'Nanum Myeongjo','Noto Serif KR','Batang','AppleMyungjo','Gungsuh',serif\";\n")
    cut(B, "  var r41gFilm = (S, t) => {", "R41_FIN.secs = Math.round([].concat(R40_CINE.liberation1945.shots, R40_CINE.tribute.shots).reduce((s, x) => s + x.d, 0) / 100) / 10; // 69.2\n",
        B.readf("r41_mod_p5h.js"), keep_end=False)


def p5h_frame(B):
    # 엔딩 → 감사 사이 크로스페이드: 감사 첫 샷(xin41)의 '앞 샷' = 엔딩 마지막 샷 · 엔딩 마지막 샷(carry41)은 먹빛으로 닫지 않는다
    B.rep("      const prev = R.i > 0 ? R.shots[R.i - 1] : null;",
          "      const L41 = R40_CINE.liberation1945 && R40_CINE.liberation1945.shots, prev = R.i > 0 ? R.shots[R.i - 1] : sh.xin41 && L41 && L41.length ? L41[L41.length - 1] : null; // [R41 P5] P5-H 엔딩 → 감사 크로스페이드")
    B.rep("""      if (R.i === 0) c40Fade(S, 1 - t / R41G_END.inS, "#000");""",
          """      if (R.i === 0 && !sh.xin41) c40Fade(S, 1 - t / R41G_END.inS, "#000"); else if (R.i === 0 && t < R41G_END.xf) R41H_STAT.xin++;""")
    B.rep("      if (R.i === R.shots.length - 1) { const o = (sh.out41 || R41G_END.outS * 1000);",
          "      if (R.i === R.shots.length - 1 && !sh.carry41) { const o = (sh.out41 || R41G_END.outS * 1000);")


def p5h_cap(B):
    # 자막 상자: 최종 엔딩 · 감사(fin41) 컷씬에서는 숨긴다(CSS [data-fin41="1"]) — 캔버스 하단 명조 타이포만
    B.rep("""    const r40CineCap = (R) => ({ key: R.key, i: R.i, n: R.shots.length, cap: R.shots[R.i].cap, mode: "cine", si: R.si, steps: R.steps.length });""",
          """    const r40CineCap = (R) => ({ key: R.key, i: R.i, n: R.shots.length, cap: R.shots[R.i].cap, mode: "cine", si: R.si, steps: R.steps.length, fin41: !!(R40_CINE[R.key] && R40_CINE[R.key].fin41) }); // [R41 P5] P5-H fin41 = 자막 상자 숨김""")
    B.rep(""""data-testid": "cinema", "data-cine": V.key, "data-shot": V.i,""",
          """"data-testid": "cinema", "data-cine": V.key, "data-shot": V.i, "data-fin41": V.fin41 ? "1" : "0",""")


def p5h_dev(B):
    # P5-G 검증 훅에서 지운 표(초상 · 영웅 · 호명)를 빼고, P5-H 검증 훅을 더한다
    B.rep("""secs: R41_FIN.secs, faces: R41_FIN_FACES.slice(), heroes: R41G_HEROES.map((h) => h.name + "|" + h.era + "|" + h.path), lib: sh("liberation1945"), trib: sh("tribute"), names: R41_TRIBUTE_NAMES.slice(), cine:""",
          """secs: R41_FIN.secs, lib: sh("liberation1945"), trib: sh("tribute"), cine:""")
    B.rep("""          r41gCineAt: (i, sec) => {""",
          """          r41p5h: () => { const R = r40CineRef.current, sh = (k) => (R40_CINE[k] ? R40_CINE[k].shots : []).map((s) => ({ d: s.d, paint: !!s.paint41, art: s.art41 || null, cap: s.cap, xin: !!s.xin41, carry: !!s.carry41, wipe: !!s.wipe41, kimgu: !!s.kimgu41, out: s.out41 || 0 })); const capEl = document.querySelector('[data-testid="cinema-cap"]'); return { secs: R41_FIN.secs, holdMs: R41_FIN.holdMs, xf: R41G_END.xf, warm: R41H_WARM.slice(), img: R41H_WARM.map((p) => p.split("/").pop() + ":" + (R41_IMG[p] ? R41_IMG[p].st : "none")), stat: JSON.parse(JSON.stringify(R41H_STAT)), lib: sh("liberation1945"), trib: sh("tribute"), cine: R ? { key: R.key, i: R.i } : null, capShown: capEl ? getComputedStyle(capEl).display !== "none" : null, fin41: capEl ? capEl.closest('[data-testid="cinema"]').getAttribute("data-fin41") : null, gone: ["c41Faces", "c41Scroll", "R41_FIN_FACES", "R41_TRIBUTE_NAMES", "R41G_HEROES", "r41gMontage", "r41gScroll", "c41Black"].filter((k) => { try { return typeof eval(k) !== "undefined"; } catch (e) { return false; } }) }; }, // [R41 P5] P5-H 검증(새 엔딩)
          r41gCineAt: (i, sec) => {""")


def apply_h(B):
    p5h_strip_p5e(B)
    p5h_strip_p5g(B)
    p5h_frame(B)
    p5h_cap(B)
    p5h_dev(B)
