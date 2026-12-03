# -*- coding: utf-8 -*-
"""R40 통합 QA(tools/r40/qa40_console.js)를 R41 의 스테이지 배치에 맞춘 판(tools/r41/qa/qa40_r41.js)으로 만든다.

원본은 고치지 않는다. 아래 치환 목록이 '달라진 기대값과 그 까닭'의 전부다 — 나머지 검사(세이브 · 서고 · 성물 12종 · 갈림길 4종 ·
오답 균열 봉인전 · 컷신 · 10.00초 저격 · 전술 기믹 · 3분 보스러시)는 한 글자도 바꾸지 않고 그대로 돈다.

사용: python -I -X utf8 tools/r41/qa/make_qa40_r41.py
"""
import os

here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "..", "..", "r40", "qa40_console.js"), encoding="utf-8").read()

R41_CINES = '"samgukyusa", "daeyaseong", "balhae_found", "gochang", "gwibu", "seohui", "seohui_win", "seohui_end", "imjin_despair", "yisunsin", "bridge230"'
# [P5-E] 오프닝 7 · 엔딩 3 · 공산 전투(신숭겸) — 최종 엔딩 · 감사(liberation1945 · tribute)는 건너뛰기 규칙이 달라 이 반복에서 빼고 qa_p5e_smoke 가 본다
R41_CINES_E = '"open_st01", "open_st07", "open_st11", "open_st12", "open_st08", "open_st09", "open_st10", "end_st01", "end_st02", "end_st03", "gongsan_sacrifice"'

EDITS = [
    # (원문, 바꾼 글, 까닭)
    ('r.deck12 = qa("[data-relic]").length === 12;', 'r.deck13 = qa("[data-relic]").length === 13;',
     "R41 P5-A: 성물 13종(옛 12종 그대로 + 「의열단 폭탄」 신설 — check41 의 성물 대체 항목과 같은 까닭)"),
    ('r.cards10 = qa("[data-stage]").length === 10 && qa(\'[data-unlocked="1"]\').length === 1;',
     'r.cards11 = qa("[data-stage]").length === 11 && qa(\'[data-unlocked="1"]\').length === 1;',
     "R41: 연표 카드 11장(8번 호란 · 양요가 새로 생김)"),
    ('g.enemies.forEach((e) => { e.hp = e.maxHp; e.breakT = 0; e.hitStun = 200; e.x = p.x + p.facing * 70; e.z = p.z; e.facing = -p.facing; }); p.cdUpper = 0; Dv.r40upper();',
     'if (!g.enemies.some((e) => e.state !== "DYING")) { Dv.spawnUnit("KHITAN_INF", p.x + 120, p.z); await wt(28); } g.enemies.forEach((e) => { e.hp = e.maxHp; e.breakT = 0; e.hitStun = 200; e.x = p.x + p.facing * 70; e.z = p.z; e.facing = -p.facing; }); p.cdUpper = 0; Dv.r40upper();',
     "R41 P1: 잡몹이 1~2방이라 앞 단계(팔주령 번개)에서 시험용 적이 쓰러진다 → 주먹도끼 검사 앞에서 다시 세운다(검사 조건은 그대로)"),
    ('const want = { 5: ["seohui", "gwiju"], 7: ["hansan", "haengju"], 8: ["jeonju", "ugeumchi"], 9: ["bongo", "cheongsan"] };',
     'const want = { 6: ["seohui", "gwiju"], 7: ["hansan", "haengju"], 8: ["jeonju", "ugeumchi"], 9: ["bongo", "cheongsan"] };',
     "R41 P3: 서희의 담판 / 귀주대첩 갈림길은 5번(후삼국 통일)에서 6번(고려의 대외 항쟁)으로"),
    ('for (const st of [5, 7, 8, 9]) for (const i of [0, 1]) {', 'for (const st of [6, 7, 8, 9]) for (const i of [0, 1]) {', "위와 같음"),
    ('r.cines12 = Dv.r40cines().length === 12;', 'r.cines36 = Dv.r40cines().length === 36;', "R41 P3: R40 컷신 12편 + R41 컷신 11편(P5-D: 청해진 컷씬 제거) + P5-E 13편(오프닝 7 · 엔딩 3 · 공산 · 광복 1945 · 감사)"),
    ('for (const k of ["gungye", "goryeo", "ajibaldo", "snipe_hit", "snipe_dodge", "wihwado", "samjeondo", "gatling", "sujagi", "balhae", "manbugyo", "gando"]) {',
     'for (const k of ["gungye", "goryeo", "ajibaldo", "snipe_hit", "snipe_dodge", "wihwado", "samjeondo", "gatling", "sujagi", "balhae", "manbugyo", "gando", ' + R41_CINES + ', ' + R41_CINES_E + ']) {',
     "R41 컷신 12편도 모두 그려지는지(빈 화면이 아닌지) 함께 본다"),
    ('r.to6 = Dv.r39stage().stage === 6;', 'r.to6 = Dv.r39stage().stage === 6; await sleep(500); Dv.r40cineSkip(); await sleep(250); await ready();',
     "R41 P3: 6번은 서희 담판 오프닝(컷신 + 미니게임)으로 시작한다 → 건너뛰고 다음 단계로"),
    ('Dv.advance(); await sleep(200); r.samjeondo = Dv.r40cineState().key === "samjeondo"; await shots(); await sleep(300); await ready();\n    Dv.advance(); await sleep(200); r.gatling = Dv.r40cineState().key === "gatling"; await shots(); await sleep(300); await ready(); r.to9 = Dv.r39stage().stage === 9;',
     'Dv.advance(); await sleep(200); r.yisunsin = Dv.r40cineState().key === "yisunsin"; await shots(); await sleep(300); await ready(); r.to8a = Dv.r39stage().stage === 11;\n'
     '    Dv.advance(); await sleep(200); r.samjeondo = Dv.r40cineState().key === "samjeondo"; const s3 = await shots(); r.bridge230 = s3.includes("bridge230:0"); await sleep(300); await ready(); r.to8b = Dv.r39stage().stage === 12;\n'
     '    Dv.advance(); await sleep(200); r.sujagi = Dv.r40cineState().key === "sujagi"; await shots(); await sleep(300); await ready(); r.toDonghak = Dv.r39stage().stage === 8;\n'
     '    Dv.advance(); await sleep(200); r.gatling = Dv.r40cineState().key === "gatling"; await shots(); await sleep(300); await ready(); r.to9 = Dv.r39stage().stage === 9;',
     "R41 P3: 7번 임진왜란(이순신 엔딩) → 8번 1부 호란(삼전도 → 230년 컷신) → 8번 2부 양요(수자기) → 9번 동학(우금치) → 10번 독립전쟁"),
    ('Dv.r39stage(4); await ready(); g.zoneIdx = 2; g.zoneState = "ROAM"; p.x = m.zoneTrig[2] + 30; await wt(8); await skipQuiz(); safe(false);',
     'Dv.r39stage(3); await ready(); g.zoneIdx = 2; g.zoneState = "ROAM"; p.x = m.zoneTrig[2] + 30; await wt(8); await skipQuiz(); safe(false);',
     "R41 P3: 해전 포격 기믹은 4번(청해진 해적선)에서 3번 3막(676 기벌포 해전)으로"),
    ('Dv.r39stage(7); await ready(); g.zoneIdx = 1; g.zoneState = "ROAM"; p.x = m.zoneTrig[1] + 30; await wt(10);\n    r.siegeWaves',
     'Dv.r39stage(7); await ready(); g.zoneIdx = 2; g.zoneState = "ROAM"; p.x = m.zoneTrig[2] + 30; await wt(10);\n    r.siegeWaves',
     "R41 P3: 의병 봉기는 임진왜란 2막에서 3막(행주대첩)으로"),
    ('r.stage9Map = R.roster.includes("FR_RIFLE") && R.mid === "MB_FRENCH";\n    g.zoneIdx = 2; g.zoneState = "ROAM"; p.x = m.zoneTrig[2] + 30; await wt(8); await skipQuiz();',
     'r.stage10Map = R.roster.every((u) => /^(JP_|MG_NEST)/.test(u)) && R.mid === null;\n    g.zoneIdx = 1; g.zoneState = "ROAM"; p.x = m.zoneTrig[1] + 30; await wt(8); await skipQuiz();',
     "R41 P3: 양요(프랑스 · 미군)는 8번 2부로 — 10번(내부 9)은 전 구역 일본군 · 봉오동 매복 신호는 2막"),
    ('Dv.r40refugee(); await wt(4);',
     'Dv.r40refugee(); await wt(4); { const keep = Dv.r39stage().stage; Dv.r39stage(12); await ready(); const R8 = Dv.r40p3(); r.yangyoMap = R8.roster.includes("FR_RIFLE") && Dv.r41info().gun === "posu"; Dv.r39stage(keep); await ready(); Dv.r40refugee(); await wt(4); }',
     "R41 P3: 프랑스군 병종 · 포수 주인공은 8번 2부(내부 12)에서 확인"),
    ('key("Enter", "Enter", 13); const ok = await waitFor(() => G() && G().player && G().stats && G().tick > 30, 10000);',
     'key("Enter", "Enter", 13); const ok = await waitFor(() => { if (D().r40cineState && D().r40cineState().state === "CINEMA") D().r40cineSkip(); return G() && G().player && G().stats && G().tick > 30; }, 10000);',
     "R41 P5-E: 새 게임 = ST.1 오프닝 컷씬(석장리) — 이 회귀 검사는 시작 직후 플레이를 보므로 오프닝은 건너뛴다"),
    ('window.__QA40 = QA;\n  return "QA40 ready', 'window.__QA40 = QA;\n  window.__QA40_R41 = %d;\n  return "QA40(R41 layout) ready' % 0, "표식"),
]

out = src
for old, new, why in EDITS:
    n = out.count(old)
    if n != 1:
        raise SystemExit("ANCHOR MISMATCH (%d) — %s\n  %s" % (n, why, old[:90]))
    out = out.replace(old, new)
out = out.replace("window.__QA40_R41 = 0;", "window.__QA40_R41 = %d;" % (len(EDITS) - 1))
head = "// 자동 생성: tools/r41/qa/make_qa40_r41.py — tools/r40/qa40_console.js 를 R41 스테이지 배치에 맞춘 판(치환 %d곳 · 까닭은 생성 스크립트에)\n" % (len(EDITS) - 1)
open(os.path.join(here, "qa40_r41.js"), "w", encoding="utf-8", newline="\n").write(head + out)
print("qa40_r41.js written — %d edits" % (len(EDITS) - 1))
for _, _, why in EDITS[:-1]:
    print("  ·", why)
