# -*- coding: utf-8 -*-
"""증거 파일(tools/r41/evidence/*_<tag>.json)을 표로 — 보고서에 그대로 붙인다.
사용: python -I -X utf8 tools/r41/qa/report_table.py [tag=final]"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
EV = os.path.join(HERE, "..", "evidence")
tag = sys.argv[1] if len(sys.argv) > 1 else "final"
LABEL = {
    "qa_p3_boot": "11스테이지(+ 8번 2부) 부팅 · 이름표 · 총기 · 컷신 단계",
    "qa_p3_title": "타이틀: 시공 서고 카드 11장 · 성물 덱 13종의 화면 번호",
    "qa_p3": "PHASE 3 — 재편 · 아군 실제 피격 · 서희 담판 · 기믹",
    "qa_p3_siege60": "동래성 60초 수성전(3600틱 실측 · 컷신 켬)",
    "qa_p1": "PHASE 1 — 무쌍 · 타격감 · 결함 4건(최종 빌드 재실행)",
    "qa_p2": "PHASE 2 — 총기 아키타입(최종 빌드 재실행 · 내부 12 · 9 · 10)",
    "qa_p4": "PHASE 4 — 전용 BGM 2곡 읽기 · 디코딩 · 재생",
    "qa_p5": "PHASE 5 — 299장 전수(요청 · 바이트 · 디코딩) · 패치 24장 · 왕건 / 척준경 전용 FX · 미구현 연결 4건 · 콤보 해금 / 타격 계층 · 척준경 · 압박 · UI(K.O. · 콜아웃 · 스킨)",
    "qa_p5_resume": "자동 이어하기(새로 띄운 브라우저 · 8번 2부부터) · K.O. 엠블럼 복원",
    "qa_p5_press": "스테이지 압박 A/B(ST.6 · ST.7 — 통제 실측 · 압박 on / off)",
    "qa40_r41_a": "R40 회귀 a — 세이브 · 서고(성물 덱 13종) · 오답 균열 봉인전",
    "qa40_r41_b": "R40 회귀 b — 성물 효과 12종 · 갈림길 4종",
    "qa40_r41_c": "R40 회귀 c — 컷신 24편 · 10.00초 저격 · 스테이지 전환",
    "qa40_r41_d": "R40 회귀 d — 전술 기믹 5종",
    "qa40_r41_e": "R40 회귀 e — 3분 선후 판별 보스러시",
}
rows = []
tot = [0, 0]
for f in sorted(os.listdir(EV)):
    if not f.endswith("_%s.json" % tag):
        continue
    key = f[: -len("_%s.json" % tag)]
    d = json.load(open(os.path.join(EV, f), encoding="utf-8"))
    r = d.get("result") or {}
    if isinstance(r, dict) and "checks" in r:
        n, ok = len(r["checks"]), sum(1 for c in r["checks"] if c.get("ok"))
    elif isinstance(r, dict) and "summary" in r:
        n = sum(v.get("items", 0) for v in r["summary"].values())
        ok = n - sum(len(v.get("fails", [])) for v in r["summary"].values())
    elif isinstance(r, dict) and "stages" in r:
        n = len(r["stages"])
        ok = sum(1 for s in r["stages"] if s.get("want") == s.get("no") and s.get("art") == "ready" and s.get("state") == "PLAYING")
    else:
        n, ok = 1, 1 if r else 0
    bad = sum(len(d.get(k) or []) for k in ("pageErrors", "console", "exceptions"))
    net = sum(len(d.get(k) or []) for k in ("failedRequests", "http4xx"))
    tot[0] += ok
    tot[1] += n
    rows.append("| %s | %s | %d / %d | %d | %d |" % (LABEL.get(key, key), "`%s`" % f, ok, n, bad, net) + ("" if not d.get("error") else " 오류: " + str(d["error"])[:80]))
print("| 검증 | 증거 파일(`tools/r41/evidence/`) | 통과 | 페이지 오류 | 요청 실패 · 4xx |")
print("|---|---|---|---|---|")
for row in rows:
    print(row)
print("| **합계** | %d개 | **%d / %d** | | |" % (len(rows), tot[0], tot[1]))
