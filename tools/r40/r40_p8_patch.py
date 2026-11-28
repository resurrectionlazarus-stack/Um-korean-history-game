#!/usr/bin/env python3
"""R40 STEP 4(최종 마스터 아트팩) — 통합 QA 에서 고친 것 1곳.

사용: python -I tools/r40/r40_p8_patch.py shinsi-R40/index.html   (STEP 3 패치가 적용된 빌드에 적용)
 ① 파비콘 선언: 페이지에 아이콘 선언이 없어 브라우저가 서버 루트의 /favicon.ico 를 스스로 요청하고 404 를 받았다(R39 이전부터 같음).
    키 아트(thumb.jpg)에서 잘라 만든 favicon.ico(tools/r40/final/make_favicon.py)를 상대 경로로 선언한다
    — 게임 폴더를 루트로 띄운 서버에서도, 하위 경로에 올린 배포(GitHub Pages)에서도 200.
앵커 수가 다르면 즉시 중단."""
import sys

P = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R40/index.html"
s = open(P, encoding="utf-8").read()
n = 0


def rep(old, new, count=1):
    global s, n
    c = s.count(old)
    if c != count:
        print("ANCHOR MISMATCH (%d != %d): %r" % (c, count, old[:100]))
        sys.exit(1)
    s = s.replace(old, new)
    n += 1


rep('<link rel="artifact-thumbnail" href="thumb.jpg">',
    '<link rel="artifact-thumbnail" href="thumb.jpg">\n<link rel="icon" href="favicon.ico" sizes="any">')

open(P, "w", encoding="utf-8").write(s)
print("R40 P8 patch ok —", n, "edits")
