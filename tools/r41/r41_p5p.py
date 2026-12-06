"""R41 P5-P — 타이틀 메뉴에 「단비의 역사 훈련장」(독립 학습 모드 shinsi-study/) 입구
(r41_p5.py 끝에서 P5-O 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 타이틀 메뉴 2×2(오너 지시 2026-12-06 — 메인은 공부):
      [ 시공 서고 ]          [ 무쌍 모드 · 쉬움 ]      ← 서고 줄(가로 · 세로 같음)
      [ 스토리(정사) 모드 ]  [ 단비의 역사 훈련장 ]    ← mode-select 줄(무쌍 자리에 훈련장)
    · 무쌍 버튼은 서고 줄로 옮겨 한 줄 높이로(메뉴가 아래 고정이라 높이가 늘면 위로 자라 로고 부제를 가린다 — 844×390 실측).
    · 무쌍 / 정사는 그대로 한 쌍의 선택(aria-pressed · r39SetMode) — 자리만 다르다.
    · 훈련장(data-testid study-btn) → ../shinsi-study/ · 부활 부적 보유 수(localStorage shinsi_danbi_talisman_count)를 글자로만.
    클래스는 원래 버튼과 똑같은 문자열(정적 Tailwind 에 있는 것만) · 수묵 스킨은 r41_css.css 타이틀 메뉴 규칙(study-btn · data-r41p-mode).
"""

BTN_CLS = "w-full max-w-xs py-2 rounded-xl bg-slate-900/70 border border-amber-400/50 text-amber-200 font-black text-xs active:scale-95"
LIB_CLICK = 'onClick: () => { sfx("ui"); setR40Lib({ tab: "campaign" }); }'
LIB_LINE = ('        /* @__PURE__ */ React.createElement("button", { ' + LIB_CLICK + ', "data-testid": "library-btn", className: "' + BTN_CLS + '" }, '
            '"📚 시공 서고 — 연표 캠페인 · 성물 덱 · 균열 · 보스러시"),\n')
MODE_CLS = ('`py-2 rounded-xl border font-black text-[11px] leading-tight active:scale-95 ${r39ModeUi === "musou" ? '
            '"bg-slate-100 text-slate-950 border-white" : "bg-slate-900/70 text-slate-300 border-slate-600"}`')

NEW_LINES = (
    '        /* [R41 P5] P5-P 타이틀 메뉴 2×2 — 서고 | 무쌍 / 정사 | 단비의 역사 훈련장(../shinsi-study/) */\n'
    '        /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-xs grid grid-cols-2 gap-2", "data-r41p": "menu-row" }, '
    'React.createElement("button", { ' + LIB_CLICK + ', "data-testid": "library-btn", className: "' + BTN_CLS + '" }, "시공 서고"), '
    'React.createElement("button", { onClick: () => { sfx("ui"); setR39ModeUi(r39SetMode("musou")); }, "data-mode": "musou", "data-r41p-mode": "1", '
    '"aria-pressed": r39ModeUi === "musou", className: ' + MODE_CLS + ' }, "무쌍 모드 · 쉬움")),\n'
)

# mode-select 의 무쌍 칸 → 훈련장 버튼(정사 버튼과 같은 틀 · 두 줄)
MAP_OLD = ('Object.values(R39_MODES).map((M) => /* @__PURE__ */ React.createElement(\n'
           '            "button",\n'
           '            {\n'
           '              key: M.key,\n')
MAP_NEW = ('Object.values(R39_MODES).map((M) => M.key === "musou" ? React.createElement("button", { key: "study", '
           'onClick: () => { sfx("ui"); setTimeout(() => { window.location.href = R41P_STUDY_URL; }, 120); }, "data-testid": "study-btn", '
           'className: "py-2 rounded-xl border font-black text-[11px] leading-tight active:scale-95 bg-slate-900/70 text-slate-300 border-slate-600" }, '
           'React.createElement("div", null, "단비의 역사 훈련장"), '
           'React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, "낱말 · 문제 · 미니 퍼즐" + (r41pTalisman() > 0 ? " · 부적 " + r41pTalisman() : ""))) : '
           '/* @__PURE__ */ React.createElement(\n'
           '            "button",\n'
           '            {\n'
           '              key: M.key,\n')

MOD = (
    '  // [R41 P5] P5-P 학습 모드 입구 — 경로 · 부적 보유 수(읽기만)\n'
    '  var R41P_STUDY_URL = "../shinsi-study/";\n'
    '  function r41pTalisman() { try { var n = parseInt(window.localStorage.getItem("shinsi_danbi_talisman_count"), 10); return n > 0 ? n : 0; } catch (e) { return 0; } }\n'
)


def apply_p(B):
    B.rep("\n  // src/painters.js\n", "\n" + MOD + "\n  // src/painters.js\n")
    B.rep(LIB_LINE, NEW_LINES)
    B.rep(MAP_OLD, MAP_NEW)
    B.rep("""          r41nPlay: (n, o) => {""", """          r41p5p: () => ({ url: R41P_STUDY_URL, talisman: r41pTalisman(), btn: !!document.querySelector('[data-testid="study-btn"]') }), // [R41 P5] P5-P 검증
          r41nPlay: (n, o) => {""")
