"""R41 P5-R — 본편에 학습 모드 「주자감」(구 신시 역사 훈련장) 녹이기(2026-12-06 오너 지시)
(r41_p5.py 끝에서 P5-Q 뒤에 부른다 · 같은 PHASE 5 빌드에 얹는다)

[1] 타이틀 메뉴 훈련장 버튼: 「단비의 역사 훈련장 / 낱말 · 문제 · 미니 퍼즐 · 부적 N」 → 「주자감 / 10문제 한 판 · 수장고」(오너가 이름을 주자감으로 정함 — 「발해의 학교」 같은 설명은 붙이지 않는다)
    (훈련장에서 단비 · 부적 표시를 뺐다 — 부적 키 shinsi_danbi_talisman_count 와 부활 연동은 그대로)
[2] 훈련장으로 갈 때 주소에 시각을 붙인다(../shinsi-study/?from=game&t=…) — GitHub Pages 는 max-age=600 이라
    예전 index.html 이 남아 새 CSS 와 옛 JS 가 섞인 화면(아이폰 실기 2026-12-06)이 나왔다. 늘 새 index.html 을 받게 한다.
[3] START 밑 고지의 「단비의 역사 훈련장」 → 「주자감」
"""

OLD_LABEL = ('React.createElement("div", null, "단비의 역사 훈련장"), '
             'React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, "낱말 · 문제 · 미니 퍼즐" + (r41pTalisman() > 0 ? " · 부적 " + r41pTalisman() : ""))')
NEW_LABEL = ('React.createElement("div", null, "주자감"), '
             'React.createElement("div", { className: "text-[9px] font-bold opacity-70" }, "10문제 한 판 · 수장고")')

OLD_GO = 'setTimeout(() => { window.location.href = R41P_STUDY_URL; }, 120);'
NEW_GO = 'setTimeout(() => { window.location.href = R41P_STUDY_URL + "?from=game&t=" + Date.now(); }, 120);'

OLD_NOTE = '"정확한 역사는 「단비의 역사 훈련장」에서 확인해 보세요."'
NEW_NOTE = '"정확한 역사는 「주자감」에서 확인해 보세요."'


def apply_r(B):
    B.rep(OLD_LABEL, NEW_LABEL)
    B.rep(OLD_GO, NEW_GO)
    B.rep(OLD_NOTE, NEW_NOTE)
    B.rep("""          r41nPlay: (n, o) => {""", """          r41p5r: () => { var b = document.querySelector('[data-testid="study-btn"]'); return { btn: !!b, text: b ? b.textContent : "", url: R41P_STUDY_URL }; }, // [R41 P5] P5-R 검증
          r41nPlay: (n, o) => {""")
