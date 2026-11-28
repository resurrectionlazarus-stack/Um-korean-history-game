#!/usr/bin/env python3
"""R40 final pack: per-frame body metrics for hero sprite sets (512x512, groundY 470).
Usage: python -I hero_metrics.py <assets_root> [out_json]
For every frame: top / bottom opaque row, head / torso / hip centre x, lowest (contact) foot x, leg spread.
The numbers feed ACTOR_SPEC (anchorX, topY, poseDX) so the body stays put while the legs cycle."""
import sys, os, json
import numpy as np
from PIL import Image

root = sys.argv[1]
SETS = {"st04_hero": "webp", "st05_hero": "webp", "st08_hero": "webp", "st09_hero": "webp", "era5_hero": None}
POSES = ["idle", "run", "run2", "run3", "run4", "run5", "run6", "run7", "run8", "atk1", "atk2", "hit"]


def load(name, pose):
    for ext in ("webp", "png"):
        p = os.path.join(root, "hero", "%s_%s.%s" % (name, pose, ext))
        if os.path.exists(p):
            return np.asarray(Image.open(p).convert("RGBA"))[..., 3] >= 128, ext
    return None, None


def band_cx(m, y0, y1):
    ys, xs = np.where(m[int(y0):int(y1) + 1])
    return float(xs.mean()) if len(xs) else float("nan")


out = {}
for name in SETS:
    rows = {}
    for pose in POSES:
        m, ext = load(name, pose)
        if m is None:
            continue
        ys, xs = np.where(m)
        top, bot = int(ys.min()), int(ys.max())
        h = bot - top
        foot = m[bot - 10:bot + 1]
        fx = np.where(foot.any(axis=0))[0]
        # split the foot band into runs (left / right foot)
        runs = np.split(fx, np.where(np.diff(fx) > 6)[0] + 1)
        feet = [(int(r.min()), int(r.max())) for r in runs if len(r) >= 6]
        legs = m[top + int(h * 0.72):bot + 1]
        lx = np.where(legs.any(axis=0))[0]
        rows[pose] = {
            "ext": ext, "top": top, "bot": bot,
            "head": round(band_cx(m, top, top + h * 0.14), 1),
            "torso": round(band_cx(m, top + h * 0.18, top + h * 0.50), 1),
            "hip": round(band_cx(m, top + h * 0.50, top + h * 0.62), 1),
            "feet": feet, "footCx": round(float(fx.mean()), 1),
            "spread": int(lx.max() - lx.min()),
            "x0": int(xs.min()), "x1": int(xs.max()),
        }
    out[name] = rows
    idle = rows.get("idle")
    print("== %s (idle: top %d bot %d head %.0f torso %.0f hip %.0f feet %s)" % (name, idle["top"], idle["bot"], idle["head"], idle["torso"], idle["hip"], idle["feet"]))
    for pose in POSES:
        r = rows.get(pose)
        if not r:
            continue
        print("  %-5s %-4s top %3d bot %3d head %5.1f torso %5.1f hip %5.1f dHip %+6.1f dTorso %+6.1f spread %3d feet %s" % (pose, r["ext"], r["top"], r["bot"], r["head"], r["torso"], r["hip"], r["hip"] - idle["hip"], r["torso"] - idle["torso"], r["spread"], r["feet"]))
if len(sys.argv) > 2:
    json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
