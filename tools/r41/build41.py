#!/usr/bin/env python3
"""R41 빌드 — shinsi-R40/index.html(v0.40-baseline · 고치지 않는다)에 PHASE 패치를 차례로 얹어 shinsi-R41/index.html 을 만든다.

사용: python -I tools/r41/build41.py [phase]        (phase = 1~5 · 기본 = 있는 패치 전부)
 · 늘 기준 빌드에서 다시 만든다(패치를 두 번 얹는 일이 없다). 앵커 수가 다르면 그 자리에서 멈춘다.
 · 패치 모듈: tools/r41/r41_p{N}.py 의 apply(B) — B.rep(옛, 새, 횟수) · B.readf(조각 파일) · B.s(전체 문자열)
 · 조각: r41_mod_p{N}.js(모듈 범위) · r41_app_p{N}.js(App 범위) · r41_draw_p{N}.js(렌더 범위)"""
import importlib.util
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(REPO, "shinsi-R40", "index.html")
DST = os.path.join(REPO, "shinsi-R41", "index.html")


class Build:
    def __init__(self, text):
        self.s = text
        self.n = 0
        self.phase = 0

    def rep(self, old, new, count=1):
        c = self.s.count(old)
        if c != count:
            print("ANCHOR MISMATCH P%d (%d != %d): %r" % (self.phase, c, count, old[:140]))
            sys.exit(1)
        self.s = self.s.replace(old, new)
        self.n += 1

    def sub(self, pattern, repl, count):
        """정규식 치환 — 일치 수가 count 와 같아야 한다."""
        self.s, c = re.subn(pattern, repl, self.s)
        if c != count:
            print("REGEX MISMATCH P%d (%d != %d): %r" % (self.phase, c, count, pattern[:140]))
            sys.exit(1)
        self.n += 1

    def has(self, text):
        return text in self.s

    @staticmethod
    def readf(name):
        return open(os.path.join(HERE, name), encoding="utf-8").read()


def main():
    top = int(sys.argv[1]) if len(sys.argv) > 1 else 9
    B = Build(open(SRC, encoding="utf-8").read())
    done = []
    for ph in range(1, top + 1):
        fp = os.path.join(HERE, "r41_p%d.py" % ph)
        if not os.path.exists(fp):
            continue
        spec = importlib.util.spec_from_file_location("r41_p%d" % ph, fp)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        B.phase = ph
        n0 = B.n
        mod.apply(B)
        done.append("P%d %d곳" % (ph, B.n - n0))
    # 기준 빌드와 같은 줄바꿈(CRLF)으로 쓴다 — 어느 PC에서 만들어도 같은 바이트
    open(DST, "w", encoding="utf-8", newline="\r\n").write(B.s)
    print("R41 build ok — %s → shinsi-R41/index.html (%d줄 · %.2fMB · [R41] 표식 %d)" % (" · ".join(done), B.s.count("\n"), len(B.s.encode("utf-8")) / 1e6, len(re.findall(r"\[R41( P\d)?\]", B.s))))


if __name__ == "__main__":
    main()
