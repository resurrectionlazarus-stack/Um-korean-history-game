"""R41 P5-O — 골드마스터 영웅 원화 통합(hero_fixed 280 → FINAL_36 → GAIT_24 · 파편 14 소거 · 김원봉 run / run5 키 보정 · WebP q86 재최적화)
(r41_p5.py 끝에서 P5-N 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다 · 원화 이관 = tools/r41/apply_o41.py)

[1] hero_fixed 가 옮긴 대사냥꾼 · 해모수 · 척준경 달리기 8장 → R40 코드 리그(R27_HUNTER_FRAMES · R26_HM_FRAMES · R26_CJG_FRAMES)의 쥔 자리 x 를 같은 양만큼
[2] 김원봉 그림 총(분리 총기 숨김 · muz41)은 MANIFEST 만으로 동작 — 코드는 DEV 확인 훅만 더한다
조각: r41_mod_p5o.js(모듈 범위)
"""


def apply_o(B):
    rep, readf = B.rep, B.readf
    rep("\n  // src/painters.js\n", "\n" + readf("r41_mod_p5o.js") + "\n  // src/painters.js\n")
    B.rep("""          r41nPlay: (n, o) => {""", """          r41p5o: () => { const g = gameRef.current, H = r41HA(g); return { stat: Object.assign({}, R41O_STAT), shift: R41O_RUN_SHIFT, hunter: { run3: R27_HUNTER_FRAMES.run3.slice() }, gunDraw: Object.assign({}, R41_GUNDRAW, { last: R41_GUNDRAW.last }), kwb: Object.assign({}, R41_KWB_STAT), muz41: JSON.parse(JSON.stringify(R41_MUZ41.st11_kimwonbong || {})), hero: H ? { name: H.name, anchorX: H.anchorX, weapon: !!H.weapon, pdx: Object.assign({}, H.poseDX) } : null }; }, // [R41 P5] P5-O 검증
          r41nPlay: (n, o) => {""")
