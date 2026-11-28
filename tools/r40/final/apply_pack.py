#!/usr/bin/env python3
"""R40 최종 마스터 아트팩 반영 — 스테이징(풀어 둔 ZIP) → shinsi-R40/assets + MANIFEST.json 병합.

사용: python -I tools/r40/final/apply_pack.py <staging_root> <build_root(shinsi-R40)>
 ① 220장을 assets/{bg,boss,cine,fx,hero,mob}/ 에 복사(같은 이름이 이미 있으면 바이트가 같을 때만 통과)
 ② 구 권율 달리기 PNG 8장(assets/hero/era5_hero_run*.png)을 디스크 · MANIFEST 에서 삭제
 ③ MANIFEST.files 에 220항목 추가(엔진 표기: size "WxH" · bytes · groundY · bottomOpaqueY(실측) · facing · alpha · tone · kind · pose · horizonY)
 ④ tools/r40/final/pack220.json(220개 경로 · sha256 · 크기) 기록 — 이후 감사 · 보존 점검의 기준
여러 번 돌려도 결과가 같다."""
import hashlib
import json
import os
import shutil
import sys

import numpy as np
from PIL import Image

stg, build = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
pm = json.load(open(os.path.join(stg, "MANIFEST.json"), encoding="utf-8"))
pf = pm["files"]
mp = os.path.join(build, "assets", "MANIFEST.json")
man = json.load(open(mp, encoding="utf-8"))
files = man["files"]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for ch in iter(lambda: f.read(1 << 20), b""):
            h.update(ch)
    return h.hexdigest()


removed = []
for k in sorted(list(files)):
    if k.startswith("assets/hero/era5_hero_run") and k.endswith(".png"):
        del files[k]
        removed.append(k)
for n in ["run"] + ["run%d" % i for i in range(2, 9)]:
    p = os.path.join(build, "assets", "hero", "era5_hero_%s.png" % n)
    if os.path.exists(p):
        os.remove(p)
        if ("assets/hero/era5_hero_%s.png" % n) not in removed:
            removed.append("assets/hero/era5_hero_%s.png" % n)

pack = {}
added = replaced = 0
for rel in sorted(pf):
    src = os.path.join(stg, rel)
    dst = os.path.join(build, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst) and sha(dst) != sha(src) and "--force" not in sys.argv:
        raise SystemExit("이름 충돌(다른 바이트): " + rel)
    shutil.copyfile(src, dst)
    im = Image.open(dst)
    w, h = im.size
    cat = rel.split("/")[1]
    m = pf[rel]
    e = {"size": "%dx%d" % (w, h), "bytes": os.path.getsize(dst), "kind": cat, "pose": m.get("pose")}
    if cat in ("bg",):
        e["horizonY"] = 670
    elif cat == "cine":
        pass
    else:
        a = np.asarray(im.convert("RGBA"))[..., 3]
        e["alpha"] = True
        pure_fx = cat == "fx" and os.path.basename(rel).startswith("r40_")
        if not pure_fx:
            e["groundY"] = m.get("groundY")
            e["bottomOpaqueY"] = int(np.where((a >= 128).any(axis=1))[0].max())
            e["facing"] = m.get("facing") or "right"
        if m.get("tone"):
            e["tone"] = m["tone"]
    e["r40"] = "R40-Final-Master-220"
    if rel in files:
        replaced += 1
    else:
        added += 1
    files[rel] = e
    pack[rel] = {"sha256": sha(dst), "bytes": e["bytes"], "size": e["size"]}

man["r40"] = {
    "note": "R40 최종 마스터 아트팩 220장(webp) 병합 — 배경 11 · 보스/중간보스 51 · 컷신 28 · 이펙트/오브젝트 17 · 주인공/조연 68 · 병종/아군 45. 구 권율 달리기 PNG 8장은 새 8프레임(webp)으로 교체되어 디스크 · 목록에서 삭제. bottomOpaqueY 는 실측값(묶음 표기와 1px 다른 15장 포함).",
    "pack": pm.get("version"), "added": added, "replaced": replaced, "removedPng": removed, "totalFiles": len(files),
    "naming": "st{NN}_ = 스테이지 전용(tools/r40 R40_STAGE_ART 가 읽는다) · r40_ = 공통 컷신/이펙트 · era5_hero_run* = 권율 달리기",
}
json.dump(man, open(mp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump({"pack": pm.get("version"), "count": len(pack), "files": pack}, open(os.path.join(here, "pack220.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
disk = sum(len(fs) for _, _, fs in os.walk(os.path.join(build, "assets"))) - 1
print("copied %d (added %d · replaced %d) · removed png %d · MANIFEST files %d · assets on disk %d (MANIFEST.json 제외)" % (len(pack), added, replaced, len(removed), len(files), disk))
missing = [k for k in files if not os.path.exists(os.path.join(build, k))]
extra = []
for d, _, fs in os.walk(os.path.join(build, "assets")):
    for f in fs:
        rel = os.path.relpath(os.path.join(d, f), build).replace("\\", "/")
        if rel != "assets/MANIFEST.json" and rel not in files:
            extra.append(rel)
print("MANIFEST 에만 있는 경로(죽은 경로): %d %s" % (len(missing), missing[:5]))
print("디스크에만 있는 파일: %d %s" % (len(extra), extra[:5]))
sys.exit(1 if missing or extra else 0)
