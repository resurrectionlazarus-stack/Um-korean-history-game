# -*- coding: utf-8 -*-
"""R41 capture runner — runs a script in chunks and saves a real page screenshot after each chunk.

usage: python -I tools/r41/qa/shot41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/shots_p1.js --dir OUT [--fx hd] [--size 1280x720] [--port 9352]
The script is split at lines "//# SHOT <name>": every chunk is an async function body (X, T, D, G in scope, values kept on X.v between chunks);
after a chunk returns, the page is captured to OUT/<name>.jpg. The virtual clock is frozen while capturing (X.auto = false)."""
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from h41 import arg, flag, js, open_game  # noqa: E402


def main():
    base = arg("--base", "http://127.0.0.1:8051/")
    port = int(arg("--port", "9352"))
    out = arg("--dir")
    os.makedirs(out, exist_ok=True)
    w, h = [int(v) for v in arg("--size", "1280x720").split("x")]
    src = open(arg("--js"), encoding="utf-8").read()
    parts = re.split(r"(?m)^//# SHOT (\S+)[^\n]*\n", src)
    # parts = [chunk0, name1, chunk1(after name1) ...] -> chunk i is followed by shot name i+1
    chunks = []
    for i in range(0, len(parts) - 1, 2):
        chunks.append((parts[i], parts[i + 1]))
    tail = parts[-1] if len(parts) % 2 == 1 else ""
    b, pg = open_game(base, port, arg("--profile") or os.path.join(tempfile.gettempdir(), "r41_shot_%d" % port), fx=arg("--fx", "hd"), w=w, h=h, virtual=True, cine=flag("--cine"), start=not flag("--nostart"), query=arg("--query", ""))
    res = {"shots": {}, "errors": {}}
    try:
        pg.ev("window.__xr.v = {}")
        for body, name in chunks:
            try:
                r = js(pg, "X.auto = false; " + body + "\n; X.auto = false; return X.v.ret === undefined ? null : X.v.ret;", timeout=float(arg("--timeout", "300")))
                n = pg.shot(os.path.join(out, name + ".jpg"), quality=int(arg("--quality", "86")))
                res["shots"][name] = {"bytes": n, "ret": r}
                print("shot", name, n, json.dumps(r, ensure_ascii=False)[:300], flush=True)
            except Exception as e:
                res["errors"][name] = str(e)[:600]
                print("ERR", name, str(e)[:300], flush=True)
        if tail.strip():
            try:
                res["tail"] = js(pg, tail, timeout=120)
            except Exception as e:
                res["errors"]["tail"] = str(e)[:600]
        res["pageErrors"] = pg.ev("window.__xr.err.slice(0, 30)")
        res["console"] = [c for c in pg.console if c.get("type") in ("error", "log-error")][:30]
        res["exceptions"] = pg.exceptions[:30]
        res["http4xx"] = [r for r in pg.responses if r[0] and r[0] >= 400][:30]
    finally:
        json.dump(res, open(os.path.join(out, "_shots.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        b.close()
    print(json.dumps({k: res.get(k) for k in ("errors", "pageErrors", "console", "exceptions", "http4xx")}, ensure_ascii=False)[:1500])


if __name__ == "__main__":
    main()
