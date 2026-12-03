#!/usr/bin/env python3
"""R41 P5-H — 최종 엔딩 아트 10장(R41-Ending-8 · 엔딩 원화 = v2 수묵 그래픽노블 톤) 이관 도구.

사용:
  python -I -X utf8 tools/r41/apply_end41.py [--dry]     검증 → 이관 → MANIFEST · pack41 · guard_allow41 갱신(원본 zip 은 지우지 않는다 · 커밋하지 않는다)
  python -I -X utf8 tools/r41/apply_end41.py --verify    디스크 = pack41 = MANIFEST(10장) · 엔딩 8장 규격 · 김좌진 남색 코트 판독 → tools/r41/evidence/end8_verify.json

원본(저장소 루트 · 임시 폴더(tempfile)에 zipfile 로 푼다 — 표에 있고 경로 모양이 맞는 항목만)
 · 엔딩 원화 8장(assets/cine/r41_end_*) = SHINSI_R41_ENDING_8_v2.zip(MANIFEST_R41_ENDING.json · pack R41-Ending-8-v2)
   — v1(실사풍 인물 + 투명 백범 오버레이)은 커밋하지 않고 v2 로 덮어썼다. v2 는 8장 모두 1920×1080 불투명(백범 미소도 풀프레임)
 · 김좌진 atk1 / point 2장(assets/hero) = SHINSI_R41_ENDING_8.zip(v1 묶음의 영웅 2장 — v2 에는 없다 · 그대로 유지)
검증: 표 = 기대 목록 · sha256 · bytes · WebP · 해상도 · 알파
 · cine 8장 = 1920×1080 · 불투명(알파 채널 없음 또는 최소 255)
 · hero 2장(512×512) = 투명 · 아래 끝 bottomOpaqueY ±3 · 접지선 groundY 470 ±3 — R40 원화 자리를 덮는 '리터치'
   (pack41 에 retouch(옛 R40 sha256) · was 를 남기고 commit() 이 guard_allow41 의 retouched 에 올린다)
여러 번 돌려도 같다: 이미 이 묶음(NAME)으로 들어간 파일은 옛 was / retouch 를 그대로 잇는다(v1 엔딩 원화는 커밋된 적이 없어 was 를 남기지 않는다).
"""
import importlib.util
import io
import json
import os
import shutil
import sys
import tempfile
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("apply_pack41", os.path.join(HERE, "apply_pack41.py"))
AP = importlib.util.module_from_spec(spec)
spec.loader.exec_module(AP)

ROOT, REPO = AP.ROOT, AP.REPO
NAME = "R41-Ending-8"
ZIP_CINE = os.path.join(REPO, "SHINSI_R41_ENDING_8_v2.zip")
ZIP_HERO = os.path.join(REPO, "SHINSI_R41_ENDING_8.zip")
PACK_CINE, PACK_HERO = "R41-Ending-8-v2", "R41-Ending-8"
MAN_NAME = "MANIFEST_R41_ENDING.json"
CINE = {  # 경로 → 용도
    "assets/cine/r41_end_joseon_guardians.webp": "엔딩 1 — 세종 · 이순신: 수백 년의 어둠 앞 흔들리지 않은 눈빛(수묵 그래픽노블)",
    "assets/cine/r41_end_martyrs_gaze.webp": "엔딩 2 — 유관순 · 윤봉길: 이름과 청춘을 바쳐 버텨 낸 밤(수묵)",
    "assets/cine/r41_end_martyr_smile.webp": "엔딩 3 — 이봉창의 미소: 끝내 보지 못한 내일(수묵)",
    "assets/cine/r41_end_ruins_1950.webp": "엔딩 4 — 시공 반전 와이프 전: 흑백 수묵 폐허",
    "assets/cine/r41_end_seoul_day.webp": "엔딩 4 — 시공 반전 와이프 후: 2026 서울 한강(낮 · 수묵 채색)",
    "assets/cine/r41_end_korea_port.webp": "감사 5 — 새벽 항만 항공샷(높은 문화의 힘)",
    "assets/cine/r41_end_seoul_night.webp": "감사 6 — 남산에서 수묵 서울 야경을 바라보는 뒷모습",
    "assets/cine/r41_end_kimgu_smile.webp": "감사 7 — 환하게 웃으시는 수묵 백범 김구 단독 풀프레임",
}
HERO = {"assets/hero/st09_kimjwajin_atk1.webp": "atk1", "assets/hero/st09_kimjwajin_point.webp": "point"}
EXPECT = sorted(list(CINE) + list(HERO))


def unzip(path, want):
    if not os.path.isfile(path):
        sys.exit("원본이 없다: " + path)
    tmp = tempfile.mkdtemp(prefix="end8_")
    with zipfile.ZipFile(path) as z:
        for i in z.infolist():
            n = i.filename.replace("\\", "/")
            if i.is_dir() or ".." in n or n.startswith("/"):
                continue
            if n == MAN_NAME or n in want:
                dst = os.path.join(tmp, n.replace("/", os.sep))
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                with open(dst, "wb") as f:
                    f.write(z.read(i))
    return tmp


def navy(b):
    """코트 색 판독: 불투명 화소 가운데 남색(b > r · b ≥ g · 어두움) / 황색 / 녹색 비율(몸통 띠 y 150 ~ 400)"""
    from PIL import Image
    import numpy as np
    a = np.asarray(Image.open(io.BytesIO(b)).convert("RGBA")).astype(int)[150:400]
    m = a[..., 3] > 200
    r, g, bl = a[..., 0][m], a[..., 1][m], a[..., 2][m]
    n = max(1, int(m.sum()))
    lum = (r + g + bl) / 3
    nv = ((bl > r + 8) & (bl >= g) & (lum < 120)).sum()
    ye = ((r > bl + 40) & (g > bl + 25) & (lum > 90)).sum()
    gr = ((g > r + 12) & (g > bl + 8)).sum()
    return {"navy": round(nv / n, 3), "yellow": round(ye / n, 3), "green": round(gr / n, 3), "px": n}


def spec_cine(b):
    from PIL import Image
    im = Image.open(io.BytesIO(b))
    amin = im.getchannel("A").getextrema()[0] if "A" in im.getbands() else 255
    return im.format, im.mode, list(im.size), amin


def check(srcs):
    from PIL import Image
    probs, items, man = [], [], AP.load_manifest()["files"]
    for src, pack_name, want in srcs:
        U = json.loads(AP.rbytes(os.path.join(src, MAN_NAME)).decode("utf-8"))
        F = {e.get("path"): e for e in U.get("files") or []}
        if U.get("pack") != pack_name or not set(want) <= set(F):
            probs.append("묶음 표 %s: pack %r · 빠진 항목 %s" % (pack_name, U.get("pack"), sorted(set(want) - set(F))))
        for rel in want:
            e = F.get(rel)
            p = os.path.join(src, rel.replace("/", os.sep))
            if not e or not os.path.isfile(p):
                probs.append("없음: " + rel)
                continue
            b = AP.rbytes(p)
            r = {"rel": rel, "sha": AP.sha(b), "bytes": len(b), "pack": pack_name, "replace": rel in man}
            if r["sha"] != e.get("sha256"):
                probs.append("sha256 다름: " + rel)
            if len(b) != e.get("bytes"):
                probs.append("bytes %d ≠ 표 %s: %s" % (len(b), e.get("bytes"), rel))
            fmt, mode, size, amin = spec_cine(b)
            r["format"], r["mode"], r["size"], r["alphaMin"] = fmt, mode, size, amin
            if fmt != "WEBP":
                probs.append("WebP 아님: " + rel)
            if size != [e.get("w"), e.get("h")]:
                probs.append("해상도 %s ≠ 표 %sx%s: %s" % (size, e.get("w"), e.get("h"), rel))
            if rel in CINE:
                if size != [1920, 1080] or amin < 250 or e.get("alpha"):
                    probs.append("엔딩 원화 규격(1920×1080 불투명) 아님 %s · 최소 알파 %d · 표 alpha %r: %s" % (size, amin, e.get("alpha"), rel))
            else:
                A = Image.open(io.BytesIO(b)).convert("RGBA").getchannel("A")
                box = A.point(lambda v: 255 if v > 24 else 0).getbbox()
                r["box"] = box
                if size != [512, 512] or amin > 8 or not box:
                    probs.append("영웅 그림 크기 / 투명 / 빈 그림: " + rel)
                else:
                    if abs(box[3] - 1 - e.get("bottomOpaqueY", 469)) > 3:
                        probs.append("아래 끝 y %d ≠ 표 %s: %s" % (box[3] - 1, e.get("bottomOpaqueY"), rel))
                    if abs(box[3] - 470) > 3 or e.get("groundY") != 470:
                        probs.append("접지선: 발끝 %d · 표 %s ≠ 470: %s" % (box[3], e.get("groundY"), rel))
                r["coat"] = navy(b)
                if not r["replace"]:
                    probs.append("교체 대상(R40 원화)이 MANIFEST 에 없음: " + rel)
            items.append((r, b, e))
    return items, probs


def allow_note():
    """commit() 이 다시 쓴 guard_allow41 에 김좌진 R40 리터치 3장(idle = P5-E · atk1 / point = P5-H 오너 승인)을 밝혀 둔다(여러 번 돌려도 같다)"""
    p = os.path.join(HERE, "guard_allow41.json")
    A = json.loads(AP.rbytes(p).decode("utf-8"))
    A["note"] = A["note"].replace(" — R40 원화는 건드리지 않는다)", ")")
    tag = " · [P5-H 오너 승인] 김좌진 R40 원화 리터치 3장(idle = R41-Final-Art-30 · atk1 / point = R41-Ending-8 — 남색 코트 통일 · 접지선 470)은 retouched 로 통과시킨다."
    if tag not in A["note"]:
        A["note"] += tag
    A["manifest"]["why"] = A["manifest"]["why"].split(" / P5-H:")[0] + " / P5-H: 김좌진 atk1 · point(R41-Ending-8)를 retouched 에 더함(R40 원화 리터치 18장)"
    assert all(k in A["manifest"]["retouched"] for k in HERO)
    AP.wjson(p, A)


def install(dry):
    tc, th = unzip(ZIP_CINE, list(CINE)), unzip(ZIP_HERO, list(HERO))
    try:
        items, probs = check([(tc, PACK_CINE, sorted(CINE)), (th, PACK_HERO, sorted(HERO))])
        m, pack = AP.load_manifest(), AP.load_pack()
        old = AP.r40_files()
        for r, b, e in items:
            prev = pack["files"].get(r["rel"]) or {}
            if r["rel"] in CINE and r["replace"] and prev.get("patch") != NAME:
                probs.append("새 원화 자리에 다른 묶음의 파일이 있다: " + r["rel"])
            if r["rel"] in HERO and r["rel"] not in old:
                probs.append("리터치 대상이 R40 원화가 아니다: " + r["rel"])
        sc, sh = AP.sha(AP.rbytes(ZIP_CINE)), AP.sha(AP.rbytes(ZIP_HERO))
        print("엔딩 아트 %s — %d장 · 엔딩 원화 8 = %s(%s…) · 김좌진 2 = %s(%s…)" % (NAME, len(items), os.path.basename(ZIP_CINE), sc[:12], os.path.basename(ZIP_HERO), sh[:12]))
        for r, b, e in items:
            prev = pack["files"].get(r["rel"]) or {}
            st = "같음" if prev.get("sha256") == r["sha"] else ("덮어씀" if prev.get("patch") == NAME else ("교체" if r["replace"] else "추가"))
            extra = " · 발끝 %d · 남색 %.0f%%" % (r["box"][3], r["coat"]["navy"] * 100) if "coat" in r else ""
            print("  %-4s %-46s %dx%d %s 최소알파 %d%s" % (st, r["rel"], r["size"][0], r["size"][1], r["mode"], r["alphaMin"], extra))
        for p in probs:
            print("  ✗ " + p)
        if probs:
            sys.exit("문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
        if dry:
            print("(--dry: 아무것도 쓰지 않았다)")
            return
        for r, b, e in items:
            rel = r["rel"]
            dst = os.path.join(ROOT, rel.replace("/", os.sep))
            prev_m, prev_p = m["files"].get(rel) or {}, pack["files"].get(rel) or {}
            if rel in CINE:
                meta = {"category": "cine", "purpose": CINE[rel], "size": "1920x1080", "facing": "scene", "bytes": r["bytes"], "kind": "cine", "style": "shinsi-dark-sumie-graphic-novel", "src": PACK_CINE}
            else:
                meta = {"category": "hero", "purpose": "ST.9 김좌진 %s — 남색 코트 통일(idle · walk · shoot 와 같은 의상)" % HERO[rel], "size": "512x512",
                        "groundY": 470, "bottomOpaqueY": e.get("bottomOpaqueY", 469), "bytes": r["bytes"], "kind": "hero", "alpha": True}
                for k in ("pose", "tone", "facing"):
                    if prev_m.get(k) is not None:
                        meta[k] = prev_m[k]
                meta["replaces"] = prev_m.get("replaces") if prev_m.get("r41") == NAME else (prev_m.get("r41") or prev_m.get("r40"))
            meta["r41"] = NAME
            ent = {"sha256": r["sha"], "bytes": r["bytes"], "size": meta["size"], "patch": NAME}
            if prev_p.get("patch") == NAME:  # 이미 이 묶음으로 들어갔다: 옛 was / retouch 를 잇는다(v1 엔딩 원화는 커밋된 적이 없어 was 없음)
                for k in ("was", "retouch"):
                    if prev_p.get(k):
                        ent[k] = prev_p[k]
            elif os.path.isfile(dst):
                prev = AP.rbytes(dst)
                ent["was"] = {"sha256": AP.sha(prev), "bytes": len(prev), "pack": prev_m.get("r41") or prev_m.get("r40") or AP.PACK_NAME}
                if rel in old:
                    ent["retouch"] = {"was": AP.sha(prev), "wasBytes": len(prev)}
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            AP.wbytes(dst, b)
            m["files"][rel] = meta
            pack["files"][rel] = ent
        rec = {"name": NAME, "files": len(items), "replaced": len(HERO), "added": len(CINE),
               "source": "%s(엔딩 원화 8 · 수묵 그래픽노블 v2) + %s(김좌진 2)" % (os.path.basename(ZIP_CINE), os.path.basename(ZIP_HERO)), "sha256": sc, "sha256Hero": sh}
        pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") != NAME] + [rec]
        AP.commit(m, pack)
        m = AP.load_manifest()
        R = m["r41"]
        R["ending"] = {"name": NAME, "files": len(items), "replaced": len(HERO), "added": len(CINE), "cine": PACK_CINE, "retouch": sorted(HERO)}
        R["note"] = R["note"] + " · 최종 아트 R41-Final-Art-30 30장(교체 1 · 추가 29) · 대체되어 지운 원화 1장 · 엔딩 아트 %s %d장(새 엔딩 원화 %d = v2 수묵 그래픽노블 · 김좌진 R40 리터치 %d)" % (NAME, len(items), len(CINE), len(HERO))
        AP.save_manifest(m)
        allow_note()
        print("이관 %d장 → MANIFEST files %d · pack41 %d · 리터치 %d" % (len(items), len(m["files"]), len(pack["files"]), R.get("retouched")))
        print("원본 zip 2개는 저장소 루트에 그대로 둔다(커밋하지 않음)")
    finally:
        shutil.rmtree(tc, ignore_errors=True)
        shutil.rmtree(th, ignore_errors=True)


def verify():
    pack = AP.load_pack()["files"]
    M = AP.load_manifest()
    man = M["files"]
    res = {"name": NAME, "cine": PACK_CINE, "files": 0, "diskOk": 0, "manifestOk": 0, "cineSpecOk": 0, "retouch": 0, "bad": [], "coat": {}, "list": {}}
    for rel in EXPECT:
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
        if (man.get(rel) or {}).get("r41") == NAME and (man.get(rel) or {}).get("bytes") == e["bytes"]:
            res["manifestOk"] += 1
        else:
            res["bad"].append("MANIFEST 표식 / bytes " + rel)
        if rel in CINE and b is not None:
            fmt, mode, size, amin = spec_cine(b)
            if fmt == "WEBP" and size == [1920, 1080] and amin >= 250 and not e.get("was") and man[rel].get("size") == "1920x1080" and not man[rel].get("alpha"):
                res["cineSpecOk"] += 1
            else:
                res["bad"].append("엔딩 원화 규격 %s %s %d: %s" % (fmt, size, amin, rel))
        if rel in HERO:
            if e.get("retouch") and e["retouch"]["was"] != e["sha256"]:
                res["retouch"] += 1
            res["coat"][HERO[rel]] = navy(b) if b else None
        res["list"][rel] = {"sha256": e.get("sha256"), "bytes": e.get("bytes"), "was": (e.get("was") or {}).get("sha256")}
    for k in ("idle", "walk", "shoot"):
        res["coat"][k] = navy(AP.rbytes(os.path.join(ROOT, "assets", "hero", "st09_kimjwajin_%s.webp" % k)))
    for k in ("atk1", "point"):
        res["coat"]["r40_" + k] = navy(AP.rbytes(os.path.join(AP.R40, "assets", "hero", "st09_kimjwajin_%s.webp" % k)))
    if res["files"] != 10 or res["retouch"] != 2 or res["cineSpecOk"] != 8:
        res["bad"].append("장수 %d ≠ 10 / 리터치 %d ≠ 2 / 엔딩 규격 %d ≠ 8" % (res["files"], res["retouch"], res["cineSpecOk"]))
    res["art"] = sum(1 for k in pack if not k.startswith("assets/bgm/"))
    res["pack"] = len(pack)
    res["manifestFiles"] = len(man)
    os.makedirs(os.path.join(HERE, "evidence"), exist_ok=True)
    AP.wjson(os.path.join(HERE, "evidence", "end8_verify.json"), res)
    print("엔딩 %s %d장(원화 %s) — 디스크 %d · MANIFEST %d · 원화 규격 %d/8 · 리터치 %d · 아트 총 %d · pack41 %d · MANIFEST %d%s" % (NAME, res["files"], PACK_CINE, res["diskOk"], res["manifestOk"], res["cineSpecOk"], res["retouch"], res["art"], res["pack"], len(man), "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for k, v in res["coat"].items():
        print("  코트 %-10s 남색 %5.1f%% · 황 %5.1f%% · 녹 %5.1f%%" % (k, v["navy"] * 100, v["yellow"] * 100, v["green"] * 100))
    for x in res["bad"]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--verify" in a:
        sys.exit(verify())
    if "--allow-note" in a:
        sys.exit(allow_note())
    install("--dry" in a)
