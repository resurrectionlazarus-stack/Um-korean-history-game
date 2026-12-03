#!/usr/bin/env python3
"""R41 P5-E — 최종 아트 30장(R41-Final-Art-30) 이관 도구.

사용:
  python -I -X utf8 tools/r41/apply_final41.py [--dry] [--keep-src]   찾기 → 검증 → 이관 → MANIFEST · pack41 · guard_allow41 갱신 → 원본 정리
  python -I -X utf8 tools/r41/apply_final41.py --verify                디스크 = pack41 = MANIFEST(최종 30장 · 제거 1장) → tools/r41/evidence/final30_verify.json

원본 찾기(이 순서): shinsi-R41/SHINSI_R41_FINAL_ART.zip → shinsi-R41/_incoming_final30/(하위 폴더 포함 · MANIFEST_R41_FINAL.json 이 있는 곳)
 · zip 은 임시 폴더(tempfile)에 zipfile 로 푼다 — 표에 있고 경로 모양이 맞는 항목만 받는다.
검증(30장 모두): 파일 존재 · sha256 · bytes · 해상도 · WebP · 투명 알파(fx · hero · mob) · 아래 끝 / 접지선(bottomOpaqueY · groundY ±3) · 손 좌표 gx / gy(그림 안 · 불투명 근처)
이관 규칙
 · assets/<분류>/<이름>.webp 그대로. 단 hero/st10_kimjwajin_idle.webp 는 김좌진 대기 자세의 '교체'라 게임이 읽는 자리
   hero/st09_kimjwajin_idle.webp(R40 원화)에 넣는다 — pack41 에 retouch(옛 R40 sha256) · was · patch 를 남기고 guard_allow41 의 retouched 로 승인 목록에 오른다.
 · 대체되어 쓰지 않게 된 fx/r41_ultfx_wanggeon_dragon.webp(R41-Patch-24)는 디스크 · MANIFEST · pack41 에서 지운다(고아 0).
 · 끝나면 원본(zip · _incoming_final30/)을 지운다(--keep-src 면 남긴다)."""
import hashlib
import importlib.util
import io
import json
import os
import re
import shutil
import sys
import tempfile
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("apply_pack41", os.path.join(HERE, "apply_pack41.py"))
AP = importlib.util.module_from_spec(spec)
spec.loader.exec_module(AP)

ROOT, R40 = AP.ROOT, AP.R40
NAME = "R41-Final-Art-30"
ZIP = os.path.join(ROOT, "SHINSI_R41_FINAL_ART.zip")
INC = os.path.join(ROOT, "_incoming_final30")
MAN_NAME = "MANIFEST_R41_FINAL.json"
PATH_RE = re.compile(r"^assets/(bg|cine|fx|hero|mob)/[a-z0-9_]+\.webp$")
CATS = {"bg": 3, "cine": 19, "fx": 3, "hero": 3, "mob": 2}
# 패치 표의 경로 → 게임이 읽는 경로(교체)
REMAP = {"assets/hero/st10_kimjwajin_idle.webp": "assets/hero/st09_kimjwajin_idle.webp"}
REMOVE = ["assets/fx/r41_ultfx_wanggeon_dragon.webp"]
# 손 좌표 정정(실측): 표의 gx / gy 가 코트 위 빈 곳을 가리킨다(±10px 불투명 0) — 권총이 그림에 그려진 자세라
#  손(앞 손 = gx / gy) · 총구(muz41 = [[앞 x, y], [뒤 x, y]])를 확대 판독으로 다시 잡는다. 표 값은 gxPack / gyPack 으로 남긴다.
HAND_FIX = {
    "assets/hero/st11_kimwonbong_slide.webp": {"gx": 377, "gy": 210, "hand2": [310, 217], "muz41": [[435, 189], [367, 193]], "dir41": [1, 1]},
    "assets/hero/st11_kimwonbong_crossfire.webp": {"gx": 335, "gy": 119, "hand2": [245, 166], "muz41": [[388, 98], [191, 165]], "dir41": [1, -1]},
}


def find_source():
    if os.path.isfile(ZIP):
        tmp = tempfile.mkdtemp(prefix="final30_")
        with zipfile.ZipFile(ZIP) as z:
            for i in z.infolist():
                n = i.filename.replace("\\", "/")
                if i.is_dir() or ".." in n or n.startswith("/"):
                    continue
                base = n.split("/", 1)[1] if not n.startswith(("assets/", MAN_NAME)) and "/" in n else n
                if base == MAN_NAME or PATH_RE.match(base):
                    dst = os.path.join(tmp, base.replace("/", os.sep))
                    os.makedirs(os.path.dirname(dst), exist_ok=True)
                    with open(dst, "wb") as f:
                        f.write(z.read(i))
        return tmp, "SHINSI_R41_FINAL_ART.zip", AP.sha(AP.rbytes(ZIP)), tmp
    if os.path.isdir(INC):
        for d, _, fs in os.walk(INC):
            if MAN_NAME in fs:
                return d, "_incoming_final30" + d[len(INC):].replace("\\", "/"), None, None
    sys.exit("최종 아트 원본이 없다: %s 또는 %s" % (ZIP, INC))


def check(src):
    from PIL import Image
    U = json.loads(AP.rbytes(os.path.join(src, MAN_NAME)).decode("utf-8"))
    F = U.get("files") or {}
    probs, items, cats = [], [], {}
    if U.get("version") != NAME or U.get("totalFiles") != 30 or len(F) != 30:
        probs.append("묶음 표: version %r · totalFiles %r · 항목 %d (기대 %s · 30)" % (U.get("version"), U.get("totalFiles"), len(F), NAME))
    disk = []
    for d, _, fs in os.walk(os.path.join(src, "assets")):
        for f in fs:
            disk.append(os.path.relpath(os.path.join(d, f), src).replace("\\", "/"))
    extra = sorted(set(disk) - set(F))
    for x in extra:
        probs.append("표에 없는 파일(받지 않는다): " + x)
    rep = []
    for rel, e in F.items():
        if rel in HAND_FIX:
            e = dict(e, gxPack=e.get("gx"), gyPack=e.get("gy"), handSrc="hand", **HAND_FIX[rel])
            F[rel] = e
        cat = rel.split("/")[1] if rel.count("/") == 2 else "?"
        cats[cat] = cats.get(cat, 0) + 1
        if not PATH_RE.match(rel) or e.get("category") != cat:
            probs.append("경로 형식 / 분류: " + rel)
            continue
        p = os.path.join(src, rel.replace("/", os.sep))
        if not os.path.isfile(p):
            probs.append("없음: " + rel)
            continue
        b = AP.rbytes(p)
        r = {"rel": rel, "dst": REMAP.get(rel, rel), "sha": AP.sha(b), "bytes": len(b)}
        if r["sha"] != e.get("sha256"):
            probs.append("sha256 다름: " + rel)
        if len(b) != e.get("bytes"):
            probs.append("bytes %d ≠ 표 %s: %s" % (len(b), e.get("bytes"), rel))
        im = Image.open(io.BytesIO(b))
        if im.format != "WEBP":
            probs.append("WebP 아님: " + rel)
        if list(im.size) != list(e["size"]):
            probs.append("해상도 %s ≠ 표 %s: %s" % (im.size, e["size"], rel))
        r["size"] = list(im.size)
        if cat in ("fx", "hero", "mob"):
            a = im.convert("RGBA").getchannel("A")
            box = a.point(lambda v: 255 if v > 24 else 0).getbbox()
            r["alphaMin"], r["box"] = a.getextrema()[0], box
            if a.getextrema()[0] > 8 or not box:
                probs.append("투명 알파 아님 / 빈 그림: " + rel)
            else:
                if e.get("bottomOpaqueY") is not None and abs(box[3] - 1 - e["bottomOpaqueY"]) > 3:
                    probs.append("아래 끝 y %d ≠ 표 %d: %s" % (box[3] - 1, e["bottomOpaqueY"], rel))
                if cat in ("hero", "mob") and e.get("groundY") is not None and abs(box[3] - e["groundY"]) > 3:
                    probs.append("접지선: 발끝 %d ≠ groundY %d: %s" % (box[3], e["groundY"], rel))
            if e.get("gx") is not None:
                gx, gy = e["gx"], e["gy"]
                if not (0 <= gx < im.size[0] and 0 <= gy < im.size[1]):
                    probs.append("손 좌표 그림 밖 (%s, %s): %s" % (gx, gy, rel))
                else:
                    near = a.crop((max(0, gx - 10), max(0, gy - 10), min(im.size[0], gx + 11), min(im.size[1], gy + 11)))
                    r["handOpaque"] = sum(1 for v in near.getdata() if v > 128)
                    if r["handOpaque"] < 20:
                        probs.append("손 좌표 근처(±10px)가 비어 있음 (%s, %s): %s" % (gx, gy, rel))
        else:
            r["alphaMin"] = None
        man_have = r["dst"] in AP.load_manifest()["files"]
        r["replace"] = man_have
        if man_have:
            rep.append(r["dst"])
        items.append((r, b, e))
    if cats != CATS:
        probs.append("분류별 장수 %s ≠ 기대 %s" % (cats, CATS))
    return U, items, probs, cats


def install(dry, keep):
    src, src_name, src_sha, tmp = find_source()
    U, items, probs, cats = check(src)
    m, pack = AP.load_manifest(), AP.load_pack()
    old = AP.r40_files()
    for r, b, e in items:
        if r["replace"] and r["dst"] not in pack["files"] and r["dst"] not in REMAP.values():
            probs.append("R40 원화(승인 목록 밖)를 덮어쓰려 함: " + r["dst"])
    print("최종 아트 %s — %d장(%s) · 출처 %s%s" % (U.get("version"), len(items), " · ".join("%s %d" % (k, cats[k]) for k in sorted(cats)), src_name, " · sha256 " + src_sha[:16] + "…" if src_sha else ""))
    for r, b, e in items:
        print("  %s %-44s %s%s" % ("교체" if r["replace"] else "추가", r["dst"], "%dx%d" % tuple(r["size"]), (" · 손(%d,%d) 불투명 %d" % (e["gx"], e["gy"], r["handOpaque"]) if e.get("gx") is not None and "handOpaque" in r else "")))
    for k in REMOVE:
        print("  제거 " + k + ("" if k in m["files"] else " (이미 없음)"))
    for p in probs:
        print("  ✗ " + p)
    if probs:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
        sys.exit("문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
        return
    for r, b, e in items:
        rel, dst_rel = r["rel"], r["dst"]
        dst = os.path.join(ROOT, dst_rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        meta = {k: v for k, v in e.items() if k not in ("filename", "sha256")}
        meta["size"] = "%dx%d" % tuple(e["size"])
        meta["kind"] = e["category"]
        if e["category"] not in ("bg", "cine"):
            meta["alpha"] = True
        if e["category"] == "bg":
            meta["horizonY"] = e.get("groundY") or 670
        prev_m = m["files"].get(dst_rel) or {}
        for k in ("pose", "tone", "facing"):
            if prev_m.get(k) is not None and meta.get(k) is None:
                meta[k] = prev_m[k]
        meta["r41"] = NAME
        if dst_rel != rel:
            meta["from"] = rel  # 패치 표의 이름(교체 자리로 옮겨 넣음)
        ent = {"sha256": r["sha"], "bytes": r["bytes"], "size": meta["size"], "patch": NAME}
        if os.path.isfile(dst):
            prev = AP.rbytes(dst)
            prev_pack = pack["files"].get(dst_rel) or {}
            if prev_pack.get("patch") == NAME and prev_pack.get("was"):
                ent["was"] = prev_pack["was"]
                if prev_pack.get("retouch"):
                    ent["retouch"] = prev_pack["retouch"]
            else:
                ent["was"] = {"sha256": AP.sha(prev), "bytes": len(prev), "pack": prev_m.get("r41") or prev_m.get("r40") or AP.PACK_NAME}
                if dst_rel in old:
                    ent["retouch"] = prev_pack.get("retouch") or {"was": AP.sha(prev), "wasBytes": len(prev)}
            if prev_m.get("r41") or prev_m.get("r40"):
                meta["replaces"] = prev_m.get("r41") or prev_m.get("r40")
        if dst_rel != rel:
            ent["from"] = rel
        AP.wbytes(dst, b)
        m["files"][dst_rel] = meta
        pack["files"][dst_rel] = ent
    removed = []
    for k in REMOVE:
        p = os.path.join(ROOT, k.replace("/", os.sep))
        if os.path.isfile(p):
            os.remove(p)
        a1 = m["files"].pop(k, None) is not None
        a2 = pack["files"].pop(k, None) is not None  # 둘 다 지운다(단락 평가로 pack41 쪽이 남지 않게)
        if a1 or a2:
            removed.append(k)
    rec = {"name": NAME, "files": len(items), "replaced": sum(1 for r, _, _ in items if r["replace"]), "added": sum(1 for r, _, _ in items if not r["replace"]), "removed": REMOVE, "remap": REMAP, "source": src_name}
    if src_sha:
        rec["sha256"] = src_sha
    pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") != NAME] + [rec]
    AP.commit(m, pack)
    # MANIFEST r41 요약에 최종 묶음 줄을 덧붙인다(commit 의 patch 요약은 두 묶음을 합친 값)
    m = AP.load_manifest()
    R = m["r41"]
    R["final"] = {"name": NAME, "files": len(items), "replaced": rec["replaced"], "added": rec["added"], "removed": REMOVE, "remap": REMAP}
    R["note"] = R["note"] + " · 최종 아트 %s %d장(교체 %d · 추가 %d) · 대체되어 지운 원화 %d장" % (NAME, len(items), rec["replaced"], rec["added"], len(REMOVE))
    AP.save_manifest(m)
    print("이관 %d장(교체 %d · 추가 %d) · 제거 %d → MANIFEST files %d · pack41 %d" % (len(items), rec["replaced"], rec["added"], len(removed), len(m["files"]), len(pack["files"])))
    if tmp:
        shutil.rmtree(tmp, ignore_errors=True)
    if not keep:
        if os.path.isdir(INC):
            shutil.rmtree(INC)
        if os.path.isfile(ZIP):
            os.remove(ZIP)
        print("원본 정리: _incoming_final30/ · SHINSI_R41_FINAL_ART.zip 없음")


def verify():
    P = AP.load_pack()
    pack = P["files"]
    M = AP.load_manifest()
    man = M["files"]
    res = {"name": NAME, "files": 0, "diskOk": 0, "manifestOk": 0, "removedGone": 0, "bad": [], "list": {}}
    for rel, e in pack.items():
        if e.get("patch") != NAME:
            continue
        res["files"] += 1
        p = os.path.join(ROOT, rel.replace("/", os.sep))
        b = AP.rbytes(p) if os.path.isfile(p) else None
        if b is not None and AP.sha(b) == e["sha256"] and len(b) == e["bytes"]:
            res["diskOk"] += 1
        else:
            res["bad"].append("디스크 ≠ pack41 " + rel)
        if (man.get(rel) or {}).get("r41") == NAME and (man.get(rel) or {}).get("bytes") == e["bytes"]:
            res["manifestOk"] += 1
        else:
            res["bad"].append("MANIFEST 표식 / bytes " + rel)
        res["list"][rel] = {"sha256": e["sha256"], "bytes": e["bytes"], "was": (e.get("was") or {}).get("sha256"), "from": e.get("from")}
    for k in REMOVE:
        if k not in man and k not in pack and not os.path.exists(os.path.join(ROOT, k.replace("/", os.sep))):
            res["removedGone"] += 1
        else:
            res["bad"].append("제거 대상이 남아 있음 " + k)
    for d in (INC, ZIP):
        if os.path.exists(d):
            res["bad"].append("원본이 남아 있음 " + os.path.basename(d))
    if res["files"] != 30:
        res["bad"].append("최종 묶음 장수 %d ≠ 30" % res["files"])
    res["art"] = sum(1 for k in pack if not k.startswith("assets/bgm/"))
    res["manifestFiles"] = len(man)
    os.makedirs(os.path.join(HERE, "evidence"), exist_ok=True)
    AP.wjson(os.path.join(HERE, "evidence", "final30_verify.json"), res)
    print("최종 %s %d장 — 디스크 %d · MANIFEST %d · 제거 확인 %d/%d · 아트 총 %d · MANIFEST %d%s" % (NAME, res["files"], res["diskOk"], res["manifestOk"], res["removedGone"], len(REMOVE), res["art"], len(man), "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for x in res["bad"]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--verify" in a:
        sys.exit(verify())
    install("--dry" in a, "--keep-src" in a)
