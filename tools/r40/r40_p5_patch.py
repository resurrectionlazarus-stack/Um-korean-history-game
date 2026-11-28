#!/usr/bin/env python3
"""R40 STEP 1(최종 마스터 아트팩) — 권율 새 8프레임 달리기(webp) 연결.

사용: python -I tools/r40/r40_p5_patch.py shinsi-R40/index.html   (Phase 1~4 빌드에 적용 · 에셋 반영은 tools/r40/final/apply_pack.py)
 · ACTOR_SPEC.era5_hero: run~run8 을 webp 로 읽고(extPose), 프레임마다 윗몸이 좌우로 12px(원본) 떠도는 것을 poseDX 로 고정한다
   (실측 tools/r40/final/run_align.py — run 기준 윗몸 위치 0 · -8 · -4 · -4 · -4 · -12 · -12 · -10 → 평균 -6.75 를 빼고 부호 반전).
 · 재생 속도(HERO_STEP8 = 4틱 · 최고 속도 3.5틱/프레임)와 접지선(groundY 470)은 그대로 둔다:
   새 원화의 보폭(두 발 간격 최대 약 320px × 0.29 = 93px)과 엔진의 한 걸음 거리(7.2px × 3.5틱 × 4프레임 = 100.8px)가 8% 안에서 맞고,
   접지 프레임 6장은 발끝 y468~469, 공중 프레임 2장(run4 · run8)은 y453(화면에서 4.9px 뜸 — 원화에 그려진 도약)이다.
앵커 수가 다르면 즉시 중단."""
import sys

P = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R40/index.html"
s = open(P, encoding="utf-8").read()
n = 0


def rep(old, new, count=1):
    global s, n
    c = s.count(old)
    if c != count:
        print("ANCHOR MISMATCH (%d != %d): %r" % (c, count, old[:90]))
        sys.exit(1)
    s = s.replace(old, new)
    n += 1


rep("""    era5_hero: { role: "hero", kind: "hero", poses: ["idle", "run", "atk1", "atk2", "hit"], extra: ["run2", "run3", "run4", "run5", "run6", "run7", "run8"], groundY: 470, anchorX: 228, view: 0.29, topY: 22, footW: 70, feet: 28, swing:""",
    """    // [R40 P5] 권율 달리기 = 최종 아트팩의 남색 찰갑 8프레임(webp · 옛 3포즈 PNG 8장 삭제). poseDX = 프레임별 윗몸 좌우 흔들림(원본 12px) 고정
    era5_hero: { role: "hero", kind: "hero", poses: ["idle", "run", "atk1", "atk2", "hit"], extra: ["run2", "run3", "run4", "run5", "run6", "run7", "run8"], extPose: { run: "webp", run2: "webp", run3: "webp", run4: "webp", run5: "webp", run6: "webp", run7: "webp", run8: "webp" }, poseDX: { run: -7, run2: 1, run3: -3, run4: -3, run5: -3, run6: 5, run7: 5, run8: 3 }, groundY: 470, anchorX: 228, view: 0.29, topY: 22, footW: 70, feet: 28, swing:""")

open(P, "w", encoding="utf-8").write(s)
print("R40 P5 patch ok —", n, "edits")
