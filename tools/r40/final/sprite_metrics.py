#!/usr/bin/env python3
"""R40 final pack: anchor / height metrics for boss, mob and prop sprite sets -> numbers for ACTOR_SPEC / R40 unit tables.
Usage: python -I sprite_metrics.py <build_root>
anchorX = midpoint of the idle feet (outer edges) ; bodyTop = first opaque row inside the body column (feet mid +-70px),
i.e. the head, not a raised weapon ; walkDX = shift that puts the walk frame's upper body on the idle one (XOR mask search)."""
import glob, json, os, sys
import numpy as np
from PIL import Image

root = os.path.join(sys.argv[1], "assets")


def mask(p):
    return np.asarray(Image.open(p).convert("RGBA"))[..., 3] >= 128


def feet(m, band=16, gap=12, mn=10):
    ys = np.where(m.any(axis=1))[0]
    bot = ys.max()
    cols = np.where(m[bot - band:bot + 1].any(axis=0))[0]
    runs = [r for r in np.split(cols, np.where(np.diff(cols) > gap)[0] + 1) if len(r) >= mn]
    return [(int(r.min()), int(r.max())) for r in runs], int(bot)


def body_top(m, cx, half=70):
    sub = m[:, max(0, int(cx - half)):int(cx + half)]
    ys = np.where(sub.any(axis=1))[0]
    return int(ys.min())


def upper(m, frac=0.46):
    ys = np.where(m.any(axis=1))[0]
    top, bot = ys.min(), ys.max()
    u = np.zeros_like(m)
    cut = top + int((bot - top) * frac)
    u[top:cut] = m[top:cut]
    return u, top


def align(ref_m, m):
    ref, rtop = upper(ref_m)
    u, top = upper(m)
    best = (1e18, 0)
    for dy in range(rtop - top - 8, rtop - top + 9, 4):
        sh = np.roll(u, dy, axis=0)
        for dx in range(-60, 61, 2):
            d = np.logical_xor(np.roll(sh, dx, axis=1), ref).sum()
            if d < best[0]:
                best = (d, dx)
    return best[1]


sets = {}
for d in ("boss", "mob", "hero", "fx"):
    for p in sorted(glob.glob(os.path.join(root, d, "*.webp"))):
        b = os.path.basename(p)[:-5]
        if not (b.startswith("st") or b.startswith("era5_gunner_demon") or b.startswith("era5_samurai_demon")):
            continue
        if "_hero_" in b or "_bg_" in b:
            continue
        key, pose = b.rsplit("_", 1)
        if pose.isdigit():
            key, p2 = key.rsplit("_", 1)
            pose = p2 + "_" + pose
        sets.setdefault((d, key), {})[pose] = p
out = {}
for (d, key), poses in sorted(sets.items()):
    ref_pose = "idle" if "idle" in poses else sorted(poses)[0]
    m = mask(poses[ref_pose])
    f, bot = feet(m)
    ys, xs = np.where(m)
    ax = (f[0][0] + f[-1][1]) / 2 if f else (xs.min() + xs.max()) / 2
    bt = body_top(m, ax)
    row = {"dir": d, "poses": sorted(poses), "ref": ref_pose, "anchorX": round(float(ax)), "bodyTop": bt, "top": int(ys.min()), "bot": bot, "feet": f, "x": [int(xs.min()), int(xs.max())]}
    wdx = {}
    for pz, pp in poses.items():
        if pz.startswith("walk") or pz in ("run",):
            wdx[pz] = -align(m, mask(pp))
    row["walkDX"] = wdx
    out[key] = row
    print("%-5s %-28s ref %-6s anchorX %3d bodyTop %3d top %3d feet %-26s x %s walkDX %s  poses %s" % (d, key, ref_pose, row["anchorX"], bt, row["top"], f, row["x"], wdx, ",".join(sorted(poses))))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sprite_metrics.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
