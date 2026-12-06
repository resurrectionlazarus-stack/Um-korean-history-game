#!/usr/bin/env python3
"""R41 P5-S — 성물 발동 이펙트 원화 15장(R41-P5S-Relic-FX-15) 이관.

사용:
  python -I -X utf8 tools/r41/apply_s41.py [--src <SHINSI_R41_P5S_RELIC_FX_15.zip>] [--dry]   검증 → 이관 → MANIFEST · pack41 · guard_allow41 갱신
  python -I -X utf8 tools/r41/apply_s41.py --verify                                            디스크 = pack41 = MANIFEST · 규격 → tools/r41/evidence/s15_verify.json

원본(기본 = %USERPROFILE%\\Downloads\\SHINSI_R41_P5S_RELIC_FX_15.zip · 저장소에 넣지 않는다 · 표에 있는 항목만 메모리로 읽는다)
 · assets/fx/r41s_relic_<id>.webp 13장: 2048×256 가로 8프레임(256²) · 기준점 (128, 200) · 투명 · 15fps — 성물 발동 때 단비 발밑에서 한 번 재생
 · assets/ui/r41s_deck_frame.webp 64² (단비 옆 작은 아이콘 테두리) · assets/ui/r41s_banner_bg.webp 880×300 (출격 배너 두루마리)
모두 새 파일(R40 · 앞 패치 원화를 덮지 않는다). 여러 번 돌려도 같다."""
import importlib.util
import io
import json
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("apply_pack41", os.path.join(HERE, "apply_pack41.py"))
AP = importlib.util.module_from_spec(spec)
spec.loader.exec_module(AP)

ROOT = AP.ROOT
NAME = "R41-P5S-Relic-FX-15"
ZIP = "SHINSI_R41_P5S_RELIC_FX_15.zip"
TABLE = "MANIFEST_R41_P5S.json"
SRC_DEF = os.path.join(os.path.expanduser("~"), "Downloads", ZIP)
IDS = ["axe", "pottery", "bell", "bipa", "chilji", "hwarang", "balhae", "tripitaka", "hwatong", "hwacha", "jangtae", "taegukgi", "uibomb"]
WANT = {"assets/fx/r41s_relic_%s.webp" % i: ("relic", i) for i in IDS}
WANT["assets/ui/r41s_deck_frame.webp"] = ("ui", "deck_frame")
WANT["assets/ui/r41s_banner_bg.webp"] = ("ui", "banner_bg")


def probe(b):
    from PIL import Image
    im = Image.open(io.BytesIO(b))
    A = im.convert("RGBA").getchannel("A")
    return {"format": im.format, "size": list(im.size), "alphaMin": A.getextrema()[0]}


def check(src):
    probs, items = [], []
    if not os.path.isfile(src):
        sys.exit("원본이 없다: " + src)
    man = AP.load_manifest()["files"]
    with zipfile.ZipFile(src) as z:
        names = {i.filename.replace("\\", "/"): i for i in z.infolist() if not i.is_dir()}
        if TABLE not in names:
            sys.exit("묶음 표가 없다: " + TABLE)
        U = json.loads(z.read(names[TABLE]).decode("utf-8"))
        F = {e.get("path", "").replace("shinsi-R41/", "", 1): e for e in U.get("files") or []}
        if U.get("pack") != "R41-P5S-Relic-FX-15" or set(F) != set(WANT):
            probs.append("묶음 표: pack %r · 차이 %s" % (U.get("pack"), sorted(set(F) ^ set(WANT))))
        for rel, (kind, rid) in WANT.items():
            zn = "shinsi-R41/" + rel
            e = F.get(rel)
            if zn not in names or not e:
                probs.append("없음: " + rel)
                continue
            b = z.read(names[zn])
            r = {"rel": rel, "kind": kind, "id": rid, "sha": AP.sha(b), "bytes": len(b), "replace": rel in man}
            r.update(probe(b))
            if r["sha"] != e.get("sha256"):
                probs.append("sha256 다름: " + rel)
            if len(b) != e.get("bytes"):
                probs.append("bytes %d ≠ 표 %s: %s" % (len(b), e.get("bytes"), rel))
            if r["format"] != "WEBP":
                probs.append("WEBP 아님: " + rel)
            if r["size"] != e.get("size"):
                probs.append("해상도 %s ≠ 표 %s: %s" % (r["size"], e.get("size"), rel))
            if r["alphaMin"] > 8:
                probs.append("투명 아님(최소 알파 %d): %s" % (r["alphaMin"], rel))
            if kind == "relic" and (r["size"] != [2048, 256] or e.get("frames") != 8 or e.get("frameSize") != [256, 256] or e.get("anchor") != [128, 200]):
                probs.append("발동 시트 규격(2048×256 · 8프레임 · 기준점 128,200) 아님: " + rel)
            if r["replace"]:
                probs.append("이미 있는 경로(새 파일만 받는다): " + rel)
            r["meta"] = {k: e[k] for k in ("frames", "frameSize", "anchor") if k in e}
            items.append((r, b))
    if len(items) != 15:
        probs.append("이관 장수 %d ≠ 15" % len(items))
    return items, probs, U.get("fps")


def install(src, dry):
    items, probs, fps = check(src)
    m, pack = AP.load_manifest(), AP.load_pack()
    already = [r for r, _ in items if (pack["files"].get(r["rel"]) or {}).get("patch") == NAME]
    if already:  # 다시 돌림: 이미 이 묶음으로 들어간 자리는 '이미 있는 경로' 문제에서 뺀다
        probs = [p for p in probs if not any(p.endswith(r["rel"]) and p.startswith("이미 있는") for r in already)]
    print("성물 발동 이펙트 %s — %d장" % (NAME, len(items)))
    for r, _ in items:
        print("  %-40s %dx%d 최소알파 %d %dB" % (r["rel"], r["size"][0], r["size"][1], r["alphaMin"], r["bytes"]))
    for p in probs:
        print("  ✗ " + p)
    if probs:
        sys.exit("문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for r, b in items:
        rel, cat = r["rel"], r["rel"].split("/")[1]
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        meta = {"category": cat, "kind": "fx" if r["kind"] == "relic" else "ui", "size": "%dx%d" % tuple(r["size"]), "bytes": r["bytes"], "alpha": True,
                "purpose": ("성물 「%s」 발동 이펙트 — 가로 8프레임 시트(256²) · 기준점 128,200 · %sfps" % (r["id"], fps)) if r["kind"] == "relic"
                else ("단비 옆 끼운 성물 아이콘 테두리" if r["id"] == "deck_frame" else "캠페인 출격 배너 두루마리 바탕"),
                "src": NAME, "r41": NAME}
        if r["kind"] == "relic":
            meta.update(r["meta"])
            meta["fps"] = fps
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        AP.wbytes(dst, b)
        m["files"][rel] = meta
        pack["files"][rel] = {"sha256": r["sha"], "bytes": r["bytes"], "size": meta["size"], "patch": NAME}
    rec = {"name": NAME, "files": 15, "replaced": 0, "added": 15, "source": ZIP, "sha256": {ZIP: AP.sha(AP.rbytes(src))}}
    pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") != NAME] + [rec]
    AP.commit(m, pack)
    m = AP.load_manifest()
    R = m["r41"]
    R["p5s"] = {"name": NAME, "files": 15, "sheets": 13, "ui": 2, "frames": 8, "fps": fps}
    R["note"] = R["note"].split(" · P5-S ")[0] + " · P5-S %s 15장(성물 발동 시트 13 + 아이콘 테두리 · 배너 바탕 — 모두 새 파일)" % NAME
    AP.save_manifest(m)
    print("이관 15장 → MANIFEST files %d · pack41 %d · 아트 %d" % (len(m["files"]), len(AP.load_pack()["files"]), R.get("art")))


def verify():
    pack = AP.load_pack()["files"]
    man = AP.load_manifest()["files"]
    res = {"name": NAME, "files": 0, "diskOk": 0, "manifestOk": 0, "specOk": 0, "bad": [], "list": {}}
    for rel, (kind, rid) in WANT.items():
        e = pack.get(rel) or {}
        if e.get("patch") != NAME:
            res["bad"].append("pack41 표식 없음 " + rel)
            continue
        res["files"] += 1
        p = os.path.join(ROOT, rel.replace("/", os.sep))
        b = AP.rbytes(p) if os.path.isfile(p) else None
        if b is not None and AP.sha(b) == e["sha256"] and len(b) == e["bytes"]:
            res["diskOk"] += 1
        else:
            res["bad"].append("디스크 ≠ pack41 " + rel)
        me = man.get(rel) or {}
        if me.get("r41") == NAME and me.get("bytes") == e["bytes"]:
            res["manifestOk"] += 1
        else:
            res["bad"].append("MANIFEST 표식 / bytes " + rel)
        if b is not None:
            pr = probe(b)
            ok = pr["format"] == "WEBP" and "%dx%d" % tuple(pr["size"]) == me.get("size") and pr["alphaMin"] <= 8
            if kind == "relic":
                ok = ok and pr["size"] == [2048, 256] and me.get("frames") == 8 and me.get("anchor") == [128, 200]
            res["specOk"] += 1 if ok else 0
            if not ok:
                res["bad"].append("규격 %s: %s" % (pr["size"], rel))
        res["list"][rel] = {"sha256": e.get("sha256"), "bytes": e.get("bytes")}
    if res["files"] != 15 or res["specOk"] != 15:
        res["bad"].append("장수 %d ≠ 15 / 규격 %d ≠ 15" % (res["files"], res["specOk"]))
    res["pack"] = len(pack)
    res["manifestFiles"] = len(man)
    os.makedirs(os.path.join(HERE, "evidence"), exist_ok=True)
    AP.wjson(os.path.join(HERE, "evidence", "s15_verify.json"), res)
    print("%s %d장 — 디스크 %d · MANIFEST %d · 규격 %d/15 · pack41 %d · MANIFEST %d%s" % (NAME, res["files"], res["diskOk"], res["manifestOk"], res["specOk"], res["pack"], len(man), "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for x in res["bad"]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--verify" in a:
        sys.exit(verify())
    install(a[a.index("--src") + 1] if "--src" in a else SRC_DEF, "--dry" in a)
