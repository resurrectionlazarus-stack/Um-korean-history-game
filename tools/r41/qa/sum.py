# -*- coding: utf-8 -*-
"""Print a compact summary of an h41.py result file: python -I -X utf8 tools/r41/qa/sum.py out.json [--all]"""
import json
import sys

d = json.load(open(sys.argv[1], encoding="utf-8"))
show_all = "--all" in sys.argv
print({k: d.get(k) for k in ("script", "sec", "error", "pageErrors", "console", "exceptions", "failedRequests", "http4xx")})
r = d.get("result") or {}
if isinstance(r, dict) and "checks" in r:
    cs = r["checks"]
    print("pass", sum(1 for c in cs if c.get("ok")), "/", len(cs))
    for c in cs:
        print(("OK   " if c.get("ok") else "FAIL ") + str(c.get("name")))
        if not c.get("ok") or show_all:
            det = c.get("detail") if "detail" in c else {k: v for k, v in c.items() if k not in ("name", "ok")}
            print("      " + json.dumps(det, ensure_ascii=False)[:1100])
else:
    print(json.dumps(r, ensure_ascii=False)[:3000])
