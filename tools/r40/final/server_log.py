#!/usr/bin/env python3
"""Summarize a python http.server access log into evidence JSON (HTTP status of every request of a QA run).

usage: python -I tools/r40/final/server_log.py <log file> <out.json> --pack tools/r40/final/pack220.json
           [--since "29/Nov/2026 06:31:01"] [--prefix /shinsi-R40/] [--label qa]
Only request lines at or after --since are counted. --prefix is the URL path of the build folder on that server
("/" when the build folder itself is the server root)."""
import json
import re
import sys
from datetime import datetime

args = sys.argv[1:]


def opt(name, default=None):
    if name in args:
        i = args.index(name)
        v = args[i + 1]
        del args[i:i + 2]
        return v
    return default


since = opt("--since")
prefix = opt("--prefix", "/shinsi-R40/")
label = opt("--label", "qa")
pack_path = opt("--pack")
log_path, out_path = args[0], args[1]
FMT = "%d/%b/%Y %H:%M:%S"
t_since = datetime.strptime(since, FMT) if since else None
pack = []
if pack_path:
    pj = json.load(open(pack_path, encoding="utf-8"))
    pack = sorted(pj["files"]) if isinstance(pj, dict) else sorted(pj)
LINE = re.compile(r'^\S+ - - \[([^\]]+)\] "(GET|HEAD|POST) (\S+) HTTP/[\d.]+" (\d{3}) ')
n = 0
by_status = {}
non_ok = {}
got = {}
first = last = None
for raw in open(log_path, encoding="utf-8", errors="replace"):
    m = LINE.match(raw)
    if not m:
        continue
    t = datetime.strptime(m.group(1), FMT)
    if t_since and t < t_since:
        continue
    path = m.group(3).split("?")[0]
    st = int(m.group(4))
    n += 1
    first = first or m.group(1)
    last = m.group(1)
    by_status[str(st)] = by_status.get(str(st), 0) + 1
    if st >= 400:
        non_ok[path] = {"status": st, "n": non_ok.get(path, {}).get("n", 0) + 1}
    if path.startswith(prefix):
        rel = path[len(prefix):]
        got.setdefault(rel, set()).add(st)
# served with 200 at least once and never with an error status (304 = revalidated, unchanged)
pack_ok = [f for f in pack if 200 in got.get(f, ()) and max(got[f]) < 400]
pack_bad = {f: sorted(got[f]) for f in pack if f in got and not (200 in got[f] and max(got[f]) < 400)}
pack_none = [f for f in pack if f not in got]
out = {
    "label": label, "since": since, "first": first, "last": last, "prefix": prefix,
    "requests": n, "byStatus": by_status,
    "non2xx": [{"path": p, "status": v["status"], "n": v["n"]} for p, v in sorted(non_ok.items())],
    "non2xxBuild": [{"path": p, "status": v["status"], "n": v["n"]} for p, v in sorted(non_ok.items()) if p.startswith(prefix)],
    "pack": {"files": len(pack), "requested200": len(pack_ok), "otherStatus": pack_bad, "notRequested": pack_none},
}
json.dump(out, open(out_path, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
print("server log [%s] %s ~ %s: requests %d, by status %s, 4xx/5xx %d path(s) (%d under %s), pack 200 %d/%d" % (
    label, first, last, n, json.dumps(by_status, sort_keys=True), len(non_ok), len(out["non2xxBuild"]), prefix, len(pack_ok), len(pack)))
