#!/usr/bin/env python3
"""R40 UI가 쓰는 클래스가 빌드의 정적 CSS에 있는지 점검한다.

이 빌드에는 Tailwind JIT(브라우저 컴파일러)가 없다 — index.html 안에 미리 컴파일된 CSS 한 줄만 있어서,
옛 빌드에 없던 클래스 이름(예: bg-slate-950/85)은 써도 아무 효과가 없다. 새 UI를 쓸 때마다 이 스크립트로
빠진 클래스를 찾아 tools/r40/r40_css.css 에 규칙을 직접 적는다(패치가 <style>에 끼워 넣는다).

사용: python -I tools/r40/css_audit.py shinsi-R40/index.html tools/r40/r40_app_p1.js tools/r40/r40_app_p2.js ...
출력: 빠진 클래스 목록. 하나도 없으면 RESULT PASS(종료 코드 0), 있으면 FAIL(1)."""
import re
import sys

html = open(sys.argv[1], encoding="utf-8").read()
css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
SINGLE = {"flex", "grid", "fixed", "absolute", "relative", "hidden", "block", "inline", "truncate", "border", "italic", "underline", "rounded", "shadow", "static", "sticky", "contents", "table", "uppercase", "transition", "container"}
SKIP_PREFIX = ("data-", "aria-", "r40", "r39", "http", "shinsi", "#", "/", "env(")


def esc(tok):
    return re.sub(r"([:/\[\]\.%#\(\),!&>~+*'=])", r"\\\1", tok)


def looks_like_class(tok):
    if not tok or tok.startswith(SKIP_PREFIX) or not re.search(r"[a-z]", tok):
        return False
    if not re.match(r"^[a-z!-][a-z0-9:\-\[\]/\.%#\(\),]*$", tok):
        return False
    return "-" in tok or tok in SINGLE or ":" in tok


missing = {}
checked = set()
for path in sys.argv[2:]:
    src = open(path, encoding="utf-8").read()
    # className 값 안에 들어가는 문자열 조각만 본다: className: "..." 와 그 뒤 이어 붙인 "..." 조각
    for m in re.finditer(r"className:\s*([^\n]*)", src):
        # 줄 끝까지 넓게 본다(이어 붙인 조각을 놓치지 않게). 같은 줄의 data-testid 값 · env(...) 는 클래스가 아니므로 아래에서 뺀다
        seg = m.group(1)
        for tid in re.findall(r'"data-[a-z0-9-]+":\s*"([^"]*)"', seg):
            checked.add(tid)
        for lit in re.findall(r'"([^"\\]*)"', seg) + re.findall(r"`([^`]*)`", seg):
            for tok in lit.split():
                tok = re.sub(r"\$\{[^}]*\}", "", tok)
                if not looks_like_class(tok) or tok in checked:
                    continue
                checked.add(tok)
                # 정확히 그 선택자여야 한다(.top-2 가 .top-20 에 걸려 통과하면 안 된다): 뒤에 클래스 이름 글자가 이어지지 않을 것
                if not re.search(re.escape("." + esc(tok)) + r"(?![A-Za-z0-9_" + chr(92) * 2 + r"-])", css):
                    missing.setdefault(tok, path.split("/")[-1].split("\\")[-1])

print(f"INFO  검사한 클래스 {len(checked)}개")
for tok in sorted(missing):
    print(f"MISSING  {tok}   ({missing[tok]})")
print()
print("RESULT", "PASS" if not missing else f"FAIL — 빠진 클래스 {len(missing)}개")
sys.exit(1 if missing else 0)
