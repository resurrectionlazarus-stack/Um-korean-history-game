# -*- coding: utf-8 -*-
"""R41 headless QA harness (Chrome DevTools Protocol, throwaway profile, virtual clock).

usage:
  python -I tools/r41/qa/h41.py --base http://127.0.0.1:8051/ --js tools/r41/qa/qa_p1.js --out out.json
options:
  --port 9351        Chrome remote-debugging port (one browser per port)
  --profile DIR      throwaway profile dir (default: %TEMP%/r41_qa_<port>)
  --fx lite|hd       quality lock passed as ?fx=
  --real             do NOT install the virtual clock (real rAF; needed for fps numbers)
  --cine             keep cutscenes / quizzes on (default: off via DEV hooks)
  --nostart          do not press Enter (title-screen tests)
  --size 1280x720    viewport
  --arg JSON         value exposed to the script as ARG
  --shots DIR        directory for screenshots requested by the script (X.shots.push({name, clip?}))

The script file is an async function BODY with X (window.__xr), T (helpers), D (DEV hooks), G (() => game) in scope;
its return value is written to --out as JSON together with console errors, failed requests and 4xx responses.
"""
import json
import os
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cdp import Browser  # noqa: E402

INIT = open(os.path.join(HERE, "xray_init.js"), encoding="utf-8").read()
LIB = open(os.path.join(HERE, "xray_lib.js"), encoding="utf-8").read()


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def flag(name):
    return name in sys.argv


def open_game(base, port, profile, fx="lite", w=1280, h=720, virtual=True, cine=False, start=True, query=""):
    b = Browser(profile, port=port, width=w, height=h)
    pg = b.first_page()
    pg.set_viewport(w, h)
    if virtual:
        pg.add_init_script(INIT)
    pg.navigate(base + "?fx=" + fx + query)
    ok = pg.ev("(async () => { const t0 = Date.now(); while (Date.now() - t0 < 90000 && !(window.__RELIC_DEV && document.querySelector('[data-testid=\"library-btn\"]'))) await new Promise((r) => setTimeout(r, 100)); return !!window.__RELIC_DEV; })()", timeout=120)
    if not ok:
        b.close()
        raise RuntimeError("game did not boot")
    if not virtual:
        # the helper library expects window.__xr; without the virtual clock give it a real-time pump
        pg.ev("""(() => { if (window.__xr) return; const X = window.__xr = { STEP: 16.667, frames: 0, auto: true, samplers: [], err: [], realNow: performance.now.bind(performance), t0: Date.now(), real: true };
          const loop = () => { X.frames++; for (const s of X.samplers) { try { s(); } catch (e) { X.err.push('sampler: ' + String(e).slice(0, 200)); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
          X.yield = () => new Promise((r) => setTimeout(r, 0));
          X.pump = (n, until) => new Promise((res) => { const f0 = X.frames; const t = () => { if (X.frames - f0 >= n || (until && until())) res(X.frames - f0); else requestAnimationFrame(t); }; requestAnimationFrame(t); });
          window.addEventListener('error', (e) => X.err.push('error: ' + String(e.message).slice(0, 200)));
          window.addEventListener('unhandledrejection', (e) => X.err.push('rejection: ' + String(e.reason && e.reason.message || e.reason).slice(0, 200))); })()""")
    pg.ev(LIB)
    pg.ev(open(os.path.join(HERE, "qa_lib41.js"), encoding="utf-8").read())
    if start:
        started = pg.ev("__xr.T.start(%s)" % ("true" if cine else "false"), timeout=240)
        if not started:
            b.close()
            raise RuntimeError("game did not start")
    return b, pg


def js(pg, body, timeout=600, argv=None):
    return pg.ev("(async () => { const X = window.__xr, T = X.T, D = T.D(), G = T.G, ARG = %s; %s })()" % (json.dumps(argv), body), timeout=timeout)


def main():
    base = arg("--base", "http://127.0.0.1:8051/")
    port = int(arg("--port", "9351"))
    profile = arg("--profile") or os.path.join(tempfile.gettempdir(), "r41_qa_%d" % port)
    w, h = [int(v) for v in arg("--size", "1280x720").split("x")]
    out_path = arg("--out")
    shots = arg("--shots")
    argv = json.loads(arg("--arg", "null"))
    body = open(arg("--js"), encoding="utf-8").read()
    res = {"script": os.path.basename(arg("--js")), "base": base, "fx": arg("--fx", "lite"), "virtualClock": not flag("--real")}
    t0 = time.time()
    b, pg = open_game(base, port, profile, fx=arg("--fx", "lite"), w=w, h=h, virtual=not flag("--real"), cine=flag("--cine"), start=not flag("--nostart"), query=arg("--query", ""))
    try:
        res["browser"] = b.version.get("Browser")
        # --pre FILE (repeatable): raw scripts evaluated before the test body (e.g. the R40 console QA suite)
        for i, a in enumerate(sys.argv):
            if a == "--pre":
                pg.ev(open(sys.argv[i + 1], encoding="utf-8").read())
        try:
            res["result"] = js(pg, body, timeout=float(arg("--timeout", "900")), argv=argv)
        except Exception as e:  # keep the diagnostics below even when the script throws
            res["error"] = str(e)[:1500]
        if shots:
            os.makedirs(shots, exist_ok=True)
            try:
                for s in pg.ev("(window.__xr.shots || []).slice(0, 40)") or []:
                    pass
            except Exception:
                pass
        res["pageErrors"] = pg.ev("window.__xr.err.slice(0, 30)")
        res["console"] = [c for c in pg.console if c.get("type") in ("error", "log-error")][:30]
        res["exceptions"] = pg.exceptions[:30]
        res["failedRequests"] = [f for f in pg.failed if not f.get("canceled")][:30]
        res["http4xx"] = [r for r in pg.responses if r[0] and r[0] >= 400][:30]
        res["responses"] = len(pg.responses)
        if flag("--finalshot") and shots:
            os.makedirs(shots, exist_ok=True)
            pg.shot(os.path.join(shots, arg("--finalshot")))
    finally:
        res["sec"] = round(time.time() - t0, 1)
        if out_path:
            json.dump(res, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        b.close()
    bad = bool(res.get("error") or res.get("pageErrors") or res.get("console") or res.get("exceptions") or res.get("failedRequests") or res.get("http4xx"))
    print(json.dumps({k: res.get(k) for k in ("script", "sec", "error", "pageErrors", "console", "exceptions", "failedRequests", "http4xx")}, ensure_ascii=False)[:3000])
    r = res.get("result")
    if r is not None:
        print(json.dumps(r, ensure_ascii=False)[:6000])
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
