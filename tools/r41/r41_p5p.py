"""R41 P5-P — 타이틀 메뉴에 「단비의 역사 훈련장」(독립 학습 모드 shinsi-study/) 입구
(r41_p5.py 끝에서 P5-O 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 타이틀 메뉴 「시공 서고」 자리에 훈련장 버튼(data-testid study-btn)을 더한다 — 누르면 ../shinsi-study/ 로 넘어간다.
    · 가로 화면(wide · 메뉴가 화면 아래에 떠 있다): 시공 서고 | 역사 훈련장 을 한 줄 2칸으로 — 메뉴 높이가 늘면 위로 자라 로고 부제를 가린다(실측 844×390).
    · 세로 화면: 시공 서고 원래 줄 그대로 + 아래에 훈련장 한 줄.
    클래스는 library-btn · mode-select 와 똑같은 문자열(정적 Tailwind 에 이미 있는 것만) · 수묵 스킨은 r41_css.css 타이틀 메뉴 규칙에 study-btn 을 더했다.
    부활 부적 보유 수(localStorage shinsi_danbi_talisman_count)는 글자로만 보여 준다 — 본편 게임 규칙은 바꾸지 않는다.
"""

BTN_CLS = "w-full max-w-xs py-2 rounded-xl bg-slate-900/70 border border-amber-400/50 text-amber-200 font-black text-xs active:scale-95"
LIB_CLICK = 'onClick: () => { sfx("ui"); setR40Lib({ tab: "campaign" }); }'
LIB_LINE = ('        /* @__PURE__ */ React.createElement("button", { ' + LIB_CLICK + ', "data-testid": "library-btn", className: "' + BTN_CLS + '" }, '
            '"📚 시공 서고 — 연표 캠페인 · 성물 덱 · 균열 · 보스러시"),\n')


def study_btn(label):
    return ('React.createElement("button", { onClick: () => { sfx("ui"); setTimeout(() => { window.location.href = R41P_STUDY_URL; }, 120); }, '
            '"data-testid": "study-btn", className: "' + BTN_CLS + '" }, ' + label + ', r41pTalisman() > 0 ? " · 부적 " + r41pTalisman() : "")')


NEW_LINES = (
    '        /* [R41 P5] P5-P 단비의 역사 훈련장(독립 학습 모드 · ../shinsi-study/) — 가로 = 서고와 한 줄 2칸 · 세로 = 서고 아래 한 줄 */\n'
    '        wide ? /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-xs grid grid-cols-2 gap-2", "data-r41p": "menu-row" }, '
    'React.createElement("button", { ' + LIB_CLICK + ', "data-testid": "library-btn", className: "' + BTN_CLS + '" }, "시공 서고"), '
    + study_btn('"단비의 역사 훈련장"') + ') : null,\n'
    '        !wide ? ' + LIB_LINE.strip().rstrip(',') + ' : null,\n'
    '        !wide ? ' + study_btn('"단비의 역사 훈련장 — 낱말 풀기 · 문제 · 미니 퍼즐"') + ' : null,\n'
)

MOD = (
    '  // [R41 P5] P5-P 학습 모드 입구 — 경로 · 부적 보유 수(읽기만)\n'
    '  var R41P_STUDY_URL = "../shinsi-study/";\n'
    '  function r41pTalisman() { try { var n = parseInt(window.localStorage.getItem("shinsi_danbi_talisman_count"), 10); return n > 0 ? n : 0; } catch (e) { return 0; } }\n'
)


def apply_p(B):
    B.rep("\n  // src/painters.js\n", "\n" + MOD + "\n  // src/painters.js\n")
    B.rep(LIB_LINE, NEW_LINES)
    B.rep("""          r41nPlay: (n, o) => {""", """          r41p5p: () => ({ url: R41P_STUDY_URL, talisman: r41pTalisman(), btn: !!document.querySelector('[data-testid="study-btn"]') }), // [R41 P5] P5-P 검증
          r41nPlay: (n, o) => {""")
