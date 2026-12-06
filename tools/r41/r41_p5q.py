"""R41 P5-Q — 오너 실기 피드백(2026-12-06): 일시정지 찾기 · 타이틀로 돌아가기 · START 밑 고지
(r41_p5.py 끝에서 P5-P 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 일시정지 버튼에 글자 「멈춤」(CSS ::after · 아이콘 28px 만으로는 못 찾았다)
[2] 일시정지 창 맨 위에 [계속하기 | 타이틀로] — 가로 화면(390px)에서 원래 재개 버튼은 긴 조작표 아래라 스크롤해야 보였다.
    타이틀로 = 원래 있던 goTitle()(게임 오버 · 보스러시 결과와 같은 길) · 확인 창 하나 · 이어하기는 마지막으로 깬 스테이지부터(r40Checkpoint).
[3] START 밑 키보드 안내 → 「게임은 게임일 뿐 — 역사적 사실과 다를 수 있음」 고지(조작표는 일시정지 창에 그대로 있다)
"""

MOD = (
    '  // [R41 P5] P5-Q 일시정지 창 맨 위 [계속하기 | 타이틀로]\n'
    '  var R41Q_STAT = { title: 0, resume: 0 };\n'
    '  var r41qPauseTop = (resume, toTitle) => React.createElement("div", { className: "grid grid-cols-2 gap-2 mt-2", "data-r41q-top": "1" },\n'
    '    React.createElement("button", { onClick: () => { R41Q_STAT.resume++; resume(); }, "data-testid": "pause-resume-top", className: "w-full py-3 bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 font-black text-sm rounded-xl shadow-lg active:scale-95" }, "계속하기"),\n'
    '    React.createElement("button", { onClick: () => { if (window.__R41Q_NOCONFIRM || window.confirm("타이틀로 나갈까요?\\n지금 스테이지 진행은 사라지고, 마지막으로 깬 스테이지부터 이어하기 할 수 있어요.")) { R41Q_STAT.title++; toTitle(); } }, "data-testid": "pause-title", className: "py-2.5 bg-slate-950 border border-slate-700 text-slate-300 font-black text-[11px] rounded-xl active:scale-95" }, "타이틀로"));\n'
)

# 고지(키보드 안내 자리) — 안내 div 는 data-r41q-keys 로 표시해 CSS 로 숨긴다
KEYS_OLD = r'/* @__PURE__ */ React.createElement("div", { className: "text-[10px] font-bold text-slate-400 leading-relaxed" }, "WASD \uC774\uB3D9'
KEYS_NEW = ('/* [R41 P5] P5-Q 고지 */ React.createElement("div", { className: "text-[10px] font-bold text-slate-400 leading-relaxed", "data-r41q-note": "1" }, '
            '"게임은 게임일 뿐 — 일부 장면과 인물 설정은 역사적 사실과 다를 수 있습니다.", React.createElement("br", null), '
            '"정확한 역사는 「단비의 역사 훈련장」에서 확인해 보세요."), '
            r'/* @__PURE__ */ React.createElement("div", { className: "text-[10px] font-bold text-slate-400 leading-relaxed", "data-r41q-keys": "1" }, "WASD \uC774\uB3D9')


def apply_q(B):
    B.rep("\n  // src/painters.js\n", "\n" + MOD + "\n  // src/painters.js\n")
    B.rep("BRAND_KO), r41jPauseStats(", "BRAND_KO), r41qPauseTop(togglePause, goTitle), r41jPauseStats(")
    B.rep(KEYS_OLD, KEYS_NEW)
    B.rep("""          r41nPlay: (n, o) => {""", """          r41p5q: () => ({ stat: Object.assign({}, R41Q_STAT), top: !!document.querySelector('[data-r41q-top]'), note: !!document.querySelector('[data-r41q-note]') }), // [R41 P5] P5-Q 검증
          r41nPlay: (n, o) => {""")
