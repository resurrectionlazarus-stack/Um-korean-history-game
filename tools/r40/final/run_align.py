#!/usr/bin/env python3
"""R40 final pack: (1) idle feet midpoint (= body anchor) and (2) run-cycle jitter of the rigid upper body.
Usage: python -I run_align.py <assets_root>
(2) slides the head+torso mask of every run frame over frame 'run' (+-28px x, +-40px y) and reports the best shift.
dx is the horizontal wobble the engine would show with poseDX 0; dy is the natural bob drawn into the art."""
import sys, os
import numpy as np
from PIL import Image

root = sys.argv[1]
RUN = ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"]


def mask(name, pose):
    for ext in ("webp", "png"):
        p = os.path.join(root, "hero", "%s_%s.%s" % (name, pose, ext))
        if os.path.exists(p):
            return np.asarray(Image.open(p).convert("RGBA"))[..., 3] >= 128
    return None


def feet(m):
    ys, xs = np.where(m)
    bot = ys.max()
    cols = np.where(m[bot - 16:bot + 1].any(axis=0))[0]
    runs = [r for r in np.split(cols, np.where(np.diff(cols) > 12)[0] + 1) if len(r) >= 10]
    return [(int(r.min()), int(r.max())) for r in runs]


def upper(m, frac=0.46):
    ys, xs = np.where(m)
    top, bot = ys.min(), ys.max()
    u = np.zeros_like(m)
    cut = top + int((bot - top) * frac)
    u[top:cut] = m[top:cut]
    return u, top


for name in ("st04_hero", "st05_hero", "st08_hero", "st09_hero", "era5_hero"):
    idle = mask(name, "idle")
    f = feet(idle)
    mid = (f[0][0] + f[-1][1]) / 2 if f else float("nan")
    inner = ((f[0][0] + f[0][1]) / 2 + (f[-1][0] + f[-1][1]) / 2) / 2 if len(f) >= 2 else mid
    print("== %s idle feet %s  outer-mid %.0f  centre-mid %.0f" % (name, f, mid, inner))
    ref, rtop = upper(mask(name, "run"))
    line = []
    for p in RUN:
        u, top = upper(mask(name, p))
        best = (1e18, 0, 0)
        dy0 = rtop - top
        for dy in range(dy0 - 6, dy0 + 7, 2):
            sh = np.roll(u, dy, axis=0)
            for dx in range(-48, 49, 2):
                d = np.logical_xor(np.roll(sh, dx, axis=1), ref).sum()
                if d < best[0]:
                    best = (d, dx, dy)
        line.append("%s dx %+3d dy %+3d" % (p, -best[1], -best[2]))
    print("   upper-body offset vs run:  " + " | ".join(line))
    # head-only cross-check (top 20% of the figure) — a scarf, cape or rifle can drag the 46% mask
    ref, rtop = upper(mask(name, "run"), 0.2)
    line = []
    for p in RUN:
        u, top = upper(mask(name, p), 0.2)
        best = (1e18, 0, 0)
        dy0 = rtop - top
        for dy in range(dy0 - 6, dy0 + 7, 2):
            sh = np.roll(u, dy, axis=0)
            for dx in range(-48, 49, 2):
                d = np.logical_xor(np.roll(sh, dx, axis=1), ref).sum()
                if d < best[0]:
                    best = (d, dx, dy)
        line.append("%s dx %+3d" % (p, -best[1]))
    print("   head-only  offset vs run:  " + " | ".join(line))
