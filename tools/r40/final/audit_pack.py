#!/usr/bin/env python3
"""R40 최종 마스터 아트팩(220장) 규격 감사 — 풀어 둔 스테이징 폴더에도, 반영한 shinsi-R40/assets 에도 쓴다.

사용: python -I tools/r40/final/audit_pack.py <root> [--list tools/r40/final/pack220.json] [--json out.json]
  <root> 아래에 assets/{bg,boss,cine,fx,hero,mob}/*.webp 가 있어야 한다(스테이징이면 <root>/MANIFEST.json 도 대조).
  --list 가 있으면 그 목록(220개 경로)만 본다 — shinsi-R40 처럼 다른 원화가 섞인 폴더용.

검사: ① 개수(bg 11 · boss 51 · cine 28 · fx 17 · hero 68 · mob 45 = 220) ② 전부 WebP(RIFF/WEBP 머리 · 확장자)
 ③ 크기(주인공 · 병종 · 조연 · 이펙트 512x512 / 보스 768x640 / 배경 · 컷신 1920x1080 = 16:9)
 ④ 알파(스프라이트는 네 귀퉁이 투명 · 배경/컷신은 불투명) ⑤ 접지(512 = 발끝 y469 ±1, 달리기 공중 프레임 run4·run8 은 y452~453 /
 보스 = y598~599 / 오브젝트 = y468~469 / 순수 이펙트 r40_* 는 제외) ⑥ 캔버스 끝 잘림 ⑦ 흰 바탕 잔여(평평한 흰 덩어리 300px 이상)
 ⑧ 체크무늬 잔여 ⑨ 발밑 가로선(참고 표시). 끝에 RESULT PASS/FAIL — FAIL 이면 종료 코드 1."""
import collections
import glob
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

args = sys.argv[1:]
root = args[0]
lst = args[args.index("--list") + 1] if "--list" in args else None
out_json = args[args.index("--json") + 1] if "--json" in args else None
EXPECT = {"bg": 11, "boss": 51, "cine": 28, "fx": 17, "hero": 68, "mob": 45}
SIZE = {"bg": (1920, 1080), "cine": (1920, 1080), "boss": (768, 640), "hero": (512, 512), "mob": (512, 512), "fx": (512, 512)}
fails, notes = [], []


def chk(label, ok, info=""):
    if not ok:
        fails.append(label)
    print("%s  %s%s" % ("PASS" if ok else "FAIL", label, (" — " + info) if info else ""))


if lst:
    rels = sorted(json.load(open(lst, encoding="utf-8"))["files"])
else:
    rels = sorted(p.replace("\\", "/")[len(root) + 1:] for p in glob.glob(os.path.join(root, "assets", "*", "*")))
man = None
mp = os.path.join(root, "MANIFEST.json")
if os.path.exists(mp):
    man = json.load(open(mp, encoding="utf-8")).get("files")

cnt = collections.Counter(r.split("/")[1] for r in rels)
chk("① 개수 220", len(rels) == 220 and dict(cnt) == EXPECT, " · ".join("%s %d" % (k, cnt.get(k, 0)) for k in EXPECT) + " = %d" % len(rels))
if man is not None:
    chk("① 묶음 MANIFEST 와 파일 목록 일치", sorted(man) == rels, "MANIFEST %d · 파일 %d" % (len(man), len(rels)))

res = {}
bad = collections.defaultdict(list)
for rel in rels:
    p = os.path.join(root, rel)
    if not os.path.exists(p):
        bad["missing"].append(rel)
        continue
    with open(p, "rb") as f:
        head = f.read(16)
    im = Image.open(p)
    fmt = im.format
    im.load()
    w, h = im.size
    cat = rel.split("/")[1]
    base = os.path.basename(rel)[:-5]
    arr = np.asarray(im.convert("RGBA"))
    a = arr[..., 3]
    transparent = bool((a < 250).any())
    r = {"size": [w, h], "bytes": os.path.getsize(p), "alpha": transparent}
    if not (head[:4] == b"RIFF" and head[8:12] == b"WEBP" and fmt == "WEBP" and rel.endswith(".webp")):
        bad["webp"].append(rel)
    if (w, h) != SIZE[cat]:
        bad["size"].append("%s %dx%d" % (rel, w, h))
    if cat in ("bg", "cine"):
        if transparent:
            bad["alpha"].append(rel + " (배경인데 투명 픽셀)")
        if abs(w / h - 16 / 9) > 1e-3:
            bad["ratio"].append(rel)
    else:
        corners = [a[0, 0], a[0, -1], a[-1, 0], a[-1, -1]]
        if not transparent or max(int(c) for c in corners) > 8:
            bad["alpha"].append(rel + " (귀퉁이 불투명)")
        ys, xs = np.where(a >= 128)
        bot = int(ys.max())
        r.update(bottom=bot, top=int(ys.min()), x0=int(xs.min()), x1=int(xs.max()))
        pure_fx = cat == "fx" and base.startswith("r40_")
        if not pure_fx:
            if cat == "boss":
                ok = 598 <= bot <= 599
            elif cat == "hero" and base.endswith(("_run4", "_run8")):
                ok = 452 <= bot <= 453 or 468 <= bot <= 469
                r["air"] = bot < 460
            else:
                ok = 468 <= bot <= 469
            if not ok:
                bad["ground"].append("%s y%d" % (rel, bot))
            edge = [(a[0] >= 128).any(), (a[-1] >= 128).any(), (a[:, 0] >= 128).any(), (a[:, -1] >= 128).any()]
            if any(edge):
                bad["clip"].append(rel)
            rgb = arr[..., :3].astype(np.int16)
            white = (a >= 200) & (rgb.min(axis=-1) >= 244) & ((rgb.max(axis=-1) - rgb.min(axis=-1)) <= 6)
            lab, n = ndi.label(white)
            sizes = np.asarray(ndi.sum(white, lab, range(1, n + 1))) if n else np.zeros(0)
            wb = int(sizes[sizes >= 300].sum())
            r["whiteBlob"] = wb
            if wb >= 300:
                bad["white"].append("%s %dpx" % (rel, wb))
            g = rgb.mean(axis=-1)
            chk_px = (a >= 200) & ((g > 190) & (g < 215)) & ((rgb.max(axis=-1) - rgb.min(axis=-1)) <= 3)
            if chk_px.mean() > 0.02:
                bad["checker"].append(rel)
            rowcnt = (a >= 128).sum(axis=1)
            run = int(rowcnt[bot - 2:bot + 1].max())
            above = int(rowcnt[bot - 14:bot - 5].min())
            if cat in ("boss", "hero", "mob") and run > 150 and run > 1.5 * above and "fall" not in base and "gatling" not in base:
                notes.append("%s 발밑 가로선(폭 %dpx · 그 위 발 폭 %dpx)" % (rel, run, above))
    if man is not None and rel in man:
        m = man[rel]
        if list(m.get("size") or []) != [w, h] or m.get("bytes") != r["bytes"]:
            bad["manifest"].append(rel)
        if m.get("bottomOpaqueY") is not None and "bottom" in r and abs(m["bottomOpaqueY"] - r["bottom"]) > 1 and not (cat == "fx" and base.startswith("r40_")):
            bad["manifestBottom"].append("%s 표기 %s 실측 %d" % (rel, m["bottomOpaqueY"], r["bottom"]))
    res[rel] = r

chk("② 전부 WebP(머리 RIFF/WEBP · 확장자)", not bad["webp"] and not bad["missing"], ("없음 " + ", ".join(bad["missing"][:4])) if bad["missing"] else "220/220" if not bad["webp"] else ", ".join(bad["webp"][:4]))
chk("③ 크기(512x512 · 768x640 · 1920x1080)", not bad["size"], ", ".join(bad["size"][:4]) or "주인공·조연 68 + 병종 45 + 이펙트 17 = 512x512 · 보스 51 = 768x640 · 배경 11 + 컷신 28 = 1920x1080")
chk("③ 배경 · 컷신 16:9", not bad["ratio"], ", ".join(bad["ratio"][:4]) or "39/39")
chk("④ 알파(스프라이트 귀퉁이 투명 · 배경/컷신 불투명)", not bad["alpha"], ", ".join(bad["alpha"][:4]) or "스프라이트 181 · 불투명 39")
chk("⑤ 접지(512 = y468~469 · 달리기 공중 프레임 y452~453 · 보스 y598~599)", not bad["ground"], ", ".join(bad["ground"][:6]) or "오차 1px 이내")
chk("⑥ 캔버스 끝 잘림 없음", not bad["clip"], ", ".join(bad["clip"][:4]))
chk("⑦ 흰 바탕 잔여 없음(평평한 흰 덩어리 300px 이상)", not bad["white"], ", ".join(bad["white"][:6]))
chk("⑧ 체크무늬 잔여 없음", not bad["checker"], ", ".join(bad["checker"][:4]))
if man is not None:
    chk("묶음 MANIFEST 의 size · bytes 가 실제와 같음", not bad["manifest"], ", ".join(bad["manifest"][:4]))
    print("INFO  묶음 MANIFEST bottomOpaqueY 2px 이상 차이: %d건%s" % (len(bad["manifestBottom"]), (" — " + " / ".join(bad["manifestBottom"][:6])) if bad["manifestBottom"] else ""))
air = sorted(k for k, v in res.items() if v.get("air"))
print("INFO  달리기 공중 프레임(발끝 y452~453): %d장 — %s" % (len(air), ", ".join(os.path.basename(k)[:-5] for k in air)))
for n in notes:
    print("NOTE  " + n)
if out_json:
    json.dump(res, open(out_json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print()
print("RESULT", "PASS" if not fails else "FAIL — " + " / ".join(fails))
sys.exit(1 if fails else 0)
