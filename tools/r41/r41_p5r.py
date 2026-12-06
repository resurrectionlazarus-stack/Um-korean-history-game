"""R41 P5-R — 본편에 「단비의 역사 훈련장」 개편 녹이기(2026-12-06 오너 지시)
(r41_p5.py 끝에서 P5-Q 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 타이틀 메뉴 훈련장 버튼: 「단비의 역사 훈련장 / 낱말 · 문제 · 미니 퍼즐 · 부적 N」 → 「단비의 역사 훈련장 / 역사 문제 풀고 유물 모으기」(이름은 오너가 주자감 → 다시 단비의 역사 훈련장으로 정함 · 「10문제 한 판 · 수장고」는 어색하다는 피드백)
    (부적 수 표시를 뺐다 — 부적 키 shinsi_danbi_talisman_count 와 부활 연동은 그대로)
[2] 훈련장으로 갈 때 주소에 시각을 붙인다(../shinsi-study/?from=game&t=…) — GitHub Pages 는 max-age=600 이라
    예전 index.html 이 남아 새 CSS 와 옛 JS 가 섞인 화면(아이폰 실기 2026-12-06)이 나왔다. 늘 새 index.html 을 받게 한다.
[3] START 밑 고지는 원래 문구(「단비의 역사 훈련장」) 그대로
[4] 정사 버튼 「스토리 모드 / 아케이드 액션」 두 줄(한능검 글자 · 「정사 (표준·도전)」 칩 제거) · 두 버튼 모두 이름과 설명 사이 3px
[5] 타이틀 그림 아래 부제(찢어진 시간의 틈 …) 뺌
[6] 시공 서고 | 무쌍 모드 줄 숨김(DOM 은 남김 — QA / check40 이 library-btn 을 기다림) → 수장고 버튼(../shinsi-study/?from=vault&t=…#vault) · 타이틀은 늘 정사 모드
"""

OLD_LABEL = ('React.createElement("div", null, "단비의 역사 훈련장"), '
             'React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, "낱말 · 문제 · 미니 퍼즐" + (r41pTalisman() > 0 ? " · 부적 " + r41pTalisman() : ""))')
NEW_LABEL = ('React.createElement("div", null, "단비의 역사 훈련장"), '
             'React.createElement("div", { className: "text-[9px] font-bold opacity-70", style: { marginTop: "3px" } }, "역사 문제 풀고 유물 모으기")')

# 정사 버튼: 「스토리(정사) 모드 / 한능검 · 정통 난이도 / [정사 (표준·도전)]」 세 줄이 길다(오너) → 「스토리 모드 / 아케이드 액션」 두 줄 · 줄 사이 3px
OLD_STORY = ('            /* @__PURE__ */ React.createElement("div", null, M.name),\n'
             '            /* @__PURE__ */ React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, M.sub),\n'
             '            r41kModeChip(M)\n')
NEW_STORY = ('            /* [R41 P5] P5-R 정사 버튼 두 줄 */ React.createElement("div", null, M.key === "jeongsa" ? "스토리 모드" : M.name),\n'
             '            React.createElement("div", { className: "text-[9px] font-bold opacity-70", style: { marginTop: "3px" } }, M.key === "jeongsa" ? "아케이드 액션" : M.sub)\n')

def _esc(t):
    """esbuild 출력처럼 한글을 \\uXXXX 로 적는다(빌드의 원문 표기)."""
    return ''.join((chr(92) + 'u%04X') % ord(c) if ord(c) > 127 else c for c in t)


# 타이틀 그림 아래 부제 「찢어진 시간의 틈, 여섯 시대의 성물로 한반도의 정사를 되찾아라.」 빼기(오너)
OLD_TAG = (', /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 left-0 right-0 px-3 text-[10px] font-bold italic text-amber-100/90", '
           'style: { textShadow: "0 1px 2px #000" } }, "' + _esc('찢어진 시간의 틈, 여섯 시대의 성물로 한반도의 정사를 되찾아라.') + '")')
NEW_TAG = ' /* [R41 P5] P5-R 타이틀 부제 뺌 */'

OLD_GO ='setTimeout(() => { window.location.href = R41P_STUDY_URL; }, 120);'
NEW_GO = 'setTimeout(() => { window.location.href = R41P_STUDY_URL + "?from=game&t=" + Date.now(); }, 120);'

# [6] 시공 서고 | 무쌍 모드 줄을 화면에서 뺀다(오너). QA 하니스 · check40 이 library-btn 을 기다리므로 DOM 에는 남기고 숨긴다.
OLD_ROW = '"data-r41p": "menu-row" }, '
NEW_ROW = '"data-r41p": "menu-row", style: { display: "none" }, "aria-hidden": "true" }, '
# 그 자리에 수장고 — 본편 성물 + 훈련장 유물을 함께 보는 훈련장 #vault(가로 그대로 · 뒤로 = 본편)
OLD_MENU_C = '        /* [R41 P5] P5-P 타이틀 메뉴 2×2'
NEW_MENU_C = ('        /* [R41 P5] P5-R 수장고 */ React.createElement("button", { onClick: () => { sfx("ui"); setTimeout(() => { window.location.href = R41P_STUDY_URL + "?from=vault&t=" + Date.now() + "#vault"; }, 120); }, '
              '"data-testid": "vault-btn", className: "w-full max-w-xs py-2 rounded-xl bg-slate-900/70 border border-amber-400/50 text-amber-200 font-black text-xs active:scale-95" }, '
              '"수장고", React.createElement("span", { className: "text-[9px] font-bold opacity-70", style: { marginLeft: "8px" } }, "전장 성물 · 훈련장 유물")),\n'
              '        /* [R41 P5] P5-P 타이틀 메뉴 2×2')
# 무쌍 버튼이 없으니 타이틀은 늘 정사(예전에 무쌍을 고른 저장값이 남아 있어도)
OLD_MODE = 'const [r39ModeUi, setR39ModeUi] = useState(R39_MODE);'
NEW_MODE = 'const [r39ModeUi, setR39ModeUi] = useState(() => r39SetMode("jeongsa")); /* [R41 P5] P5-R 무쌍 버튼 뺌 → 늘 정사 */'


def apply_r(B):
    B.rep(OLD_LABEL, NEW_LABEL)
    B.rep(OLD_GO, NEW_GO)
    B.rep(OLD_STORY, NEW_STORY)
    B.rep(OLD_TAG, NEW_TAG)
    B.rep(OLD_ROW, NEW_ROW)
    B.rep(OLD_MENU_C, NEW_MENU_C)
    B.rep(OLD_MODE, NEW_MODE)
    B.rep("""          r41nPlay: (n, o) => {""", """          r41p5r: () => { var b = document.querySelector('[data-testid="study-btn"]'); var v = document.querySelector('[data-testid="vault-btn"]'); return { btn: !!b, text: b ? b.textContent : "", vault: !!v, url: R41P_STUDY_URL }; }, // [R41 P5] P5-R 검증
          r41nPlay: (n, o) => {""")
