#!/usr/bin/env python3
"""R41 P5-M — 본편 마감 원화 22장(R41-P5M-Final-22) 이관 · 송상현 3포즈 중심 정렬(B1) · 마감 효과음 22개 목록 등록.

사용:
  python -I -X utf8 tools/r41/apply_m41.py [--src <SHINSI_R41_P5M_FINAL_22.zip>] [--dry]   검증 → 이관 → 정렬 → MANIFEST · pack41 · guard_allow41 갱신
  python -I -X utf8 tools/r41/apply_m41.py --verify                                        디스크 = pack41 = MANIFEST · 규격 · 송상현 축 · ✦ 검사 → tools/r41/evidence/m22_verify.json

원본(기본 = %USERPROFILE%\\Downloads\\SHINSI_R41_P5M_FINAL_22.zip · 저장소에 넣지 않는다 · 표에 있는 항목만 메모리로 읽는다)
검증: 묶음 표(MANIFEST_R41_P5M.json) = 기대 목록 22 · sha256 · bytes · WebP · 해상도 · 알파(투명 ≤ 8 / 불투명 ≥ 250) · 아래 끝 = bottomOpaqueY(±0) ·
      왕건 달리기 8장 = 모두 469 · 반주기 짝(run k ↔ k + 4) 접지 발 위치 일치 · 엔딩 2컷 = 1920×1080 불투명 + 우측 하단 ✦ 고대비 검사
B1 송상현: 그림은 그대로 두고 캔버스 안에서 가로로만 옮긴다 — 두 발 밑창 가운데(두 장화 덩어리의 맨 아래 6줄 평균 x)의 중점 = 228 · 맨 아래 불투명 줄 = 469 · 무손실 WebP
효과음: build_sfx41.py 가 구운 MP3(evidence/sfx41_log.json) + 키 표 sfx_manifest.json → MANIFEST(kind sfx) · pack41(sfx 표식 · 아트 장수 밖) · guard_allow41.sfx
st05_hero_run*(R40 원화 자리)는 pack41 에 retouch(옛 R40 sha256)를 남겨 commit() 이 guard_allow41 의 retouched 로 올린다. 여러 번 돌려도 같다."""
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
spec2 = importlib.util.spec_from_file_location("apply_k41", os.path.join(HERE, "apply_k41.py"))
AK = importlib.util.module_from_spec(spec2)
spec2.loader.exec_module(AK)

ROOT, REPO = AP.ROOT, AP.REPO
NAME = "R41-P5M-Final-22"
ALIGN = "R41-P5M-B1-Align-3"
SFXN = "R41-P5M-SFX-22"
ZIP_DEF = os.path.join(os.path.expanduser("~"), "Downloads", "SHINSI_R41_P5M_FINAL_22.zip")
MAN_NAME = "MANIFEST_R41_P5M.json"
WANT = {
    "assets/hero/st05_hero_run.webp": "왕건 달리기 8프레임 재작화 1 — 접지(앞발)",
    "assets/hero/st05_hero_run2.webp": "왕건 달리기 2 — 디딤",
    "assets/hero/st05_hero_run3.webp": "왕건 달리기 3 — 밀기",
    "assets/hero/st05_hero_run4.webp": "왕건 달리기 4 — 밀기 끝",
    "assets/hero/st05_hero_run5.webp": "왕건 달리기 5 — 접지(반대발)",
    "assets/hero/st05_hero_run6.webp": "왕건 달리기 6 — 디딤",
    "assets/hero/st05_hero_run7.webp": "왕건 달리기 7 — 밀기",
    "assets/hero/st05_hero_run8.webp": "왕건 달리기 8 — 밀기 끝",
    "assets/fx/r41_snipe_ysg_draw1.webp": "이성계 저격 활 당김 1 — 시위에 화살 걸기",
    "assets/fx/r41_snipe_ysg_draw2.webp": "이성계 저격 활 당김 2 — 반쯤 당김",
    "assets/fx/r41_snipe_ysg_draw3.webp": "이성계 저격 활 당김 3 — 만작(귀 뒤까지)",
    "assets/fx/r41_arrow_ysg.webp": "이성계 화살 스프라이트(256×64 · 오른쪽 · 화살대 y 32 · 철촉 · 꿩 깃 · 우는살)",
    "assets/fx/r41_arrow_ysg_trail.webp": "이성계 화살 잔상(512×64 · 먹빛 → 금빛 · 가산 합성)",
    "assets/mob/st08_mg_nest_idle.webp": "우금치(1894) 일본군 개틀링 포 진지 — 대기",
    "assets/mob/st08_mg_nest_walk.webp": "우금치(1894) 개틀링 포 진지 — 총열 회전 준비",
    "assets/mob/st08_mg_nest_atk.webp": "우금치(1894) 개틀링 포 진지 — 연사(총구 불꽃은 엔진)",
    "assets/ui/r41_seal_in.webp": "성물 현현 붉은 印 도장(256×256)",
    "assets/ui/r41_badge_shi.webp": "역사 해설 [史] 낙관(64×64)",
    "assets/ui/r41_heart_ruby.webp": "캡슐 루비 하트(64×64 · 빈 하트는 엔진이 회색 처리)",
    "assets/ui/r41_band_brush.webp": "'적장 OOO!' 붓 띠 바탕(1600×200)",
    "assets/cine/r41_end_semicon_2026.webp": "최종 엔딩 — 폐허 위에 세운 기술 · K-반도체(2026)",
    "assets/cine/r41_end_kpop_2026.webp": "최종 엔딩 — 우리의 노래가 세계의 함성으로(2026)",
}
SONG = ["assets/npc/st07_songsanghyeon_idle.webp", "assets/npc/st07_songsanghyeon_rally.webp", "assets/npc/st07_songsanghyeon_defend.webp"]
SONG_X, SONG_Y = 228, 469
RUN = ["assets/hero/st05_hero_run%s.webp" % ("" if i == 1 else i) for i in range(1, 9)]
CAT_KIND = {"cine": "cine", "hero": "hero", "fx": "fx", "ui": "ui", "mob": "mob", "npc": "npc"}


def zread(path):
    if not os.path.isfile(path):
        sys.exit("원본이 없다: " + path)
    out = {}
    with zipfile.ZipFile(path) as z:
        for i in z.infolist():
            n = i.filename.replace("\\", "/")
            if i.is_dir() or ".." in n or n.startswith("/"):
                continue
            if n == MAN_NAME or n in WANT:
                out[n] = z.read(i)
    return out


def feet(b, y0=400, min_px=120):
    """밑창 덩어리: (가운데 x · 맨 아래 y · 픽셀 수) — 알파 > 24 · y0 아래 연결 성분"""
    import numpy as np
    from PIL import Image
    from scipy import ndimage
    A = np.array(Image.open(io.BytesIO(b)).convert("RGBA"))[:, :, 3] > 24
    lab, n = ndimage.label(A[y0:])
    out = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(xs) < min_px:
            continue
        bot = int(ys.max()) + y0
        sole = xs[ys + y0 >= bot - 5]
        out.append({"x": round(float(sole.mean()), 1), "bot": bot, "n": int(len(xs))})
    return sorted(out, key=lambda c: c["x"])


def star_scan(b):
    """엔딩 원화 우측 하단 ✦ 자국 검사: 밝기 − 41px 중앙값(국소 대비)의 최댓값 · 위치 — 생성기 표식 자리(1700 ~ 1800 · 880 ~ 990)와 우측 하단 400×260 전체"""
    import numpy as np
    from PIL import Image
    from scipy import ndimage
    im = Image.open(io.BytesIO(b)).convert("L")
    L = np.asarray(im, dtype=np.float32)
    res = {}
    for nm, (x0, y0, x1, y1) in {"mark": (1690, 860, 1810, 1000), "corner": (1520, 820, 1920, 1080)}.items():
        R = L[y0:y1, x0:x1]
        C = R - ndimage.median_filter(R, size=41)
        j = int(np.argmax(C))
        yy, xx = divmod(j, C.shape[1])
        res[nm] = {"maxContrast": round(float(C.max()), 1), "at": [x0 + xx, y0 + yy], "p99": round(float(np.percentile(C, 99.9)), 1), "meanLum": round(float(R.mean()), 1)}
    res["star"] = res["mark"]["maxContrast"] >= 90 and res["mark"]["maxContrast"] - res["corner"]["p99"] >= 40
    return res


def check(src):
    Z = zread(src)
    probs, items = [], []
    if MAN_NAME not in Z:
        return [], ["묶음 표 없음: " + MAN_NAME]
    U = json.loads(Z[MAN_NAME].decode("utf-8"))
    F = {e.get("path"): e for e in U.get("files") or []}
    if U.get("pack") != NAME or U.get("count") != 22 or set(F) != set(WANT):
        probs.append("묶음 표: pack %r · count %r · 표에만 %s · 기대에만 %s" % (U.get("pack"), U.get("count"), sorted(set(F) - set(WANT)), sorted(set(WANT) - set(F))))
    man = AP.load_manifest()["files"]
    for rel, purpose in WANT.items():
        e, b = F.get(rel), Z.get(rel)
        if not e or b is None:
            probs.append("없음: " + rel)
            continue
        r = {"rel": rel, "sha": AP.sha(b), "bytes": len(b), "purpose": purpose, "replace": rel in man}
        r.update(AK.probe(b))
        if r["sha"] != e.get("sha256"):
            probs.append("sha256 다름: " + rel)
        if len(b) != e.get("bytes"):
            probs.append("bytes %d ≠ 표 %s: %s" % (len(b), e.get("bytes"), rel))
        if r["format"] != "WEBP":
            probs.append("WebP 아님(%s): %s" % (r["format"], rel))
        if r["size"] != list(e.get("size") or []):
            probs.append("해상도 %s ≠ 표 %s: %s" % (r["size"], e.get("size"), rel))
        if bool(e.get("alpha")) != r["alpha"]:
            probs.append("알파 %s ≠ 표 %s(최소 알파 %d): %s" % (r["alpha"], e.get("alpha"), r["alphaMin"], rel))
        if r["alpha"] and r["alphaMin"] > 8:
            probs.append("투명 배경 아님(최소 알파 %d): %s" % (r["alphaMin"], rel))
        if not r["alpha"] and r["alphaMin"] < 250:
            probs.append("불투명 그림에 구멍(최소 알파 %d): %s" % (r["alphaMin"], rel))
        if e.get("bottomOpaqueY") is not None and r["box"] and r["box"][3] - 1 != e["bottomOpaqueY"]:
            probs.append("아래 끝 y %d ≠ 표 %s: %s" % (r["box"][3] - 1, e["bottomOpaqueY"], rel))
        r["meta"] = {k: e.get(k) for k in ("groundY", "bottomOpaqueY", "tone") if e.get(k) is not None}
        if rel.startswith("assets/cine/"):
            r["star"] = star_scan(b)
        if rel in RUN:
            r["feet"] = feet(b)
        items.append((r, b))
    # 왕건 8장: 모두 469 · 반주기 짝(k ↔ k + 4)의 접지 발(밑창이 469 인 덩어리) 위치가 ±48px 안
    R = {r["rel"]: r for r, _ in items}
    if all(k in R for k in RUN):
        for k in RUN:
            if R[k]["box"][3] - 1 != 469:
                probs.append("왕건 달리기 접지선 %d ≠ 469: %s" % (R[k]["box"][3] - 1, k))
        for i in range(4):
            a = [f["x"] for f in R[RUN[i]]["feet"] if f["bot"] >= 466]
            b2 = [f["x"] for f in R[RUN[i + 4]]["feet"] if f["bot"] >= 466]
            if not a or not b2 or min(abs(x - y) for x in a for y in b2) > 48:
                probs.append("반주기 짝 접지 발이 다르다: run%d %s ↔ run%d %s" % (i + 1, a, i + 5, b2))
    for r, _ in items:
        if r.get("star") and r["star"]["star"]:
            probs.append("✦ 자국 의심(국소 대비 %.0f @ %s): %s" % (r["star"]["mark"]["maxContrast"], r["star"]["mark"]["at"], r["rel"]))
    if len(items) != 22:
        probs.append("이관 장수 %d ≠ 22" % len(items))
    return items, probs


def song_align(b):
    """송상현 한 장: 두 장화 밑창 가운데의 중점 → SONG_X · 맨 아래 불투명 줄 → SONG_Y (그림 그대로 · 무손실 WebP)"""
    from PIL import Image
    im = Image.open(io.BytesIO(b)).convert("RGBA")
    ft = sorted(feet(b, 425, 150), key=lambda c: -c["n"])[:2]
    if len(ft) != 2:
        raise SystemExit("송상현 장화 덩어리 2개를 못 찾음: %s" % ft)
    mid = (ft[0]["x"] + ft[1]["x"]) / 2
    bot = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()[3] - 1
    dx, dy = int(round(SONG_X - mid)), SONG_Y - bot
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (dx, dy))
    buf = io.BytesIO()
    out.save(buf, "WEBP", lossless=True, quality=100, method=6)
    nb = buf.getvalue()
    ft2 = sorted(feet(nb, 425, 150), key=lambda c: -c["n"])[:2]
    mid2 = (ft2[0]["x"] + ft2[1]["x"]) / 2
    bot2 = Image.open(io.BytesIO(nb)).getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()[3] - 1
    return nb, {"feetBefore": [f["x"] for f in sorted(ft, key=lambda c: c["x"])], "midBefore": round(mid, 1), "bottomBefore": bot, "dx": dx, "dy": dy, "midAfter": round(mid2, 1), "bottomAfter": bot2}


def sfx_items():
    log = json.loads(AP.rbytes(os.path.join(HERE, "evidence", "sfx41_log.json")).decode("utf-8"))
    out = []
    for r in log["files"]:
        p = os.path.join(ROOT, "assets", "sfx", r["file"])
        b = AP.rbytes(p)
        if len(b) != r["bytes"]:
            sys.exit("효과음 bytes ≠ 굽기 기록: " + r["file"])
        base = r["file"][:-4]
        base = base[:-3] if base[-3] == "_" and base[-2:].isdigit() else base
        out.append(("assets/sfx/" + r["file"], b, r, log["role"][base]))
    return out


def install(src, dry):
    items, probs = check(src)
    m, pack = AP.load_manifest(), AP.load_pack()
    old = AP.r40_files()
    print("%s — %d장" % (NAME, len(items)))
    for r, b in items:
        prev = (pack["files"].get(r["rel"]) or {}).get("sha256")
        dst = os.path.join(ROOT, r["rel"].replace("/", os.sep))
        if prev is None and os.path.isfile(dst):
            prev = AP.sha(AP.rbytes(dst))
        st = "같음" if prev == r["sha"] else ("교체" if r["replace"] else "추가")
        extra = " · 발끝 %d" % (r["box"][3] - 1) if r["alpha"] and r["box"] else ""
        if r.get("star"):
            extra += " · ✦ 대비 %.0f(구석 p99.9 %.0f)" % (r["star"]["mark"]["maxContrast"], r["star"]["corner"]["p99"])
        print("  %-4s %-44s %dx%d %s 최소알파 %d%s" % (st, r["rel"], r["size"][0], r["size"][1], r["mode"], r["alphaMin"], extra))
    for p in probs:
        print("  ✗ " + p)
    if probs:
        sys.exit("문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
    # B1 송상현 정렬(지금 디스크 = 그랜드 피날레 원본이거나 이미 정렬된 것 — 정렬된 것은 다시 옮기지 않는다)
    song = []
    for rel in SONG:
        pe = pack["files"].get(rel) or {}
        src_b = AP.rbytes(os.path.join(ROOT, rel.replace("/", os.sep)))
        if pe.get("patch") == ALIGN:  # 이미 정렬됨: 원본(was)은 그대로 · 결과만 다시 확인
            nb, info = src_b, {"already": True}
            ft = sorted(feet(nb, 425, 150), key=lambda c: -c["n"])[:2]
            info["midAfter"] = round((ft[0]["x"] + ft[1]["x"]) / 2, 1)
        else:
            nb, info = song_align(src_b)
        song.append((rel, nb, info))
        print("  정렬 %-44s %s" % (rel, info))
    sfx = sfx_items()
    print("  효과음 %d개 + sfx_manifest.json" % len(sfx))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for r, b in items:
        rel = r["rel"]
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        prev_m, prev_p = m["files"].get(rel) or {}, pack["files"].get(rel) or {}
        cat = rel.split("/")[1]
        meta = dict(prev_m) if prev_m else {"category": cat, "facing": "scene" if cat == "cine" else "right", "kind": CAT_KIND.get(cat, cat)}
        meta.update({"category": cat, "purpose": r["purpose"], "size": "%dx%d" % tuple(r["size"]), "bytes": r["bytes"], "kind": meta.get("kind") or CAT_KIND.get(cat, cat)})
        if r["alpha"]:
            meta["alpha"] = True
            for k in ("groundY", "bottomOpaqueY", "tone"):
                if k in r["meta"]:
                    meta[k] = r["meta"][k]
        else:
            meta.pop("alpha", None)
        if cat == "cine":
            meta["style"] = "shinsi-dark-sumie-graphic-novel"
        meta["src"] = NAME
        if prev_m.get("r41") != NAME:
            rp = prev_m.get("r41") or prev_m.get("r40") if prev_m else None
            if rp:
                meta["replaces"] = rp
        meta["r41"] = NAME
        ent = {"sha256": r["sha"], "bytes": r["bytes"], "size": meta["size"], "patch": NAME}
        if prev_p.get("patch") == NAME:
            for k in ("was", "retouch"):
                if prev_p.get(k):
                    ent[k] = prev_p[k]
        elif os.path.isfile(dst):
            pb = AP.rbytes(dst)
            ent["was"] = {"sha256": AP.sha(pb), "bytes": len(pb), "pack": prev_p.get("patch") or prev_m.get("r41") or prev_m.get("r40") or AP.PACK_NAME}
        if rel in old:
            ob = AP.rbytes(os.path.join(AP.R40, rel.replace("/", os.sep)))
            ent["retouch"] = {"was": AP.sha(ob), "wasBytes": len(ob)}
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        AP.wbytes(dst, b)
        m["files"][rel] = meta
        pack["files"][rel] = ent
    for rel, nb, info in song:
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        prev_p = pack["files"].get(rel) or {}
        meta = m["files"][rel]
        meta.update({"bytes": len(nb), "anchorX": SONG_X, "bottomOpaqueY": SONG_Y, "groundY": 470, "r41": ALIGN, "align": "B1 — 두 발 밑창 가운데 x %d · 맨 아래 불투명 줄 %d(그림 그대로 · 가로 이동만 · 무손실 WebP)" % (SONG_X, SONG_Y)})
        meta.setdefault("replaces", "R41-Grand-Finale-26")
        ent = {"sha256": AP.sha(nb), "bytes": len(nb), "size": prev_p.get("size") or "512x512", "patch": ALIGN}
        if prev_p.get("patch") == ALIGN:
            ent["was"] = prev_p["was"]
            ent["align"] = prev_p.get("align")
        else:
            pb = AP.rbytes(dst)
            ent["was"] = {"sha256": AP.sha(pb), "bytes": len(pb), "pack": prev_p.get("patch") or "R41-Grand-Finale-26"}
            ent["align"] = {"dx": info["dx"], "dy": info["dy"], "midBefore": info["midBefore"], "midAfter": info["midAfter"]}
        AP.wbytes(dst, nb)
        pack["files"][rel] = ent
    for rel, b, r, use in sfx:
        m["files"][rel] = {"bytes": len(b), "kind": "sfx", "format": "mp3 44.1kHz %s %dkbps" % ("stereo" if r["stereo"] else "mono", r["kbps"]), "dur": r["after_s"], "rms": r["rms_db"], "peak": r["peak_db"],
                           "src": r["src"], "use": use, "r41": SFXN}
        pack["files"][rel] = {"sha256": AP.sha(b), "bytes": len(b), "sfx": SFXN}
    tb = AP.rbytes(os.path.join(ROOT, "assets", "sfx", "sfx_manifest.json"))
    m["files"]["assets/sfx/sfx_manifest.json"]["bytes"] = len(tb)
    m["files"]["assets/sfx/sfx_manifest.json"]["r41"] = SFXN + " — 새 키 14 병합(옛 키 37 · 파일 64 그대로)"
    pack["files"]["assets/sfx/sfx_manifest.json"] = {"sha256": AP.sha(tb), "bytes": len(tb), "sfx": SFXN, "table": True}
    zs = AP.sha(AP.rbytes(src))
    rec = {"name": NAME, "files": 22, "replaced": sum(1 for r, _ in items if r["replace"]), "added": sum(1 for r, _ in items if not r["replace"]), "source": os.path.basename(src), "sha256": zs,
           "retouch": sorted(r["rel"] for r, _ in items if r["rel"] in old)}
    rec2 = {"name": ALIGN, "files": 3, "replaced": 3, "added": 0, "source": "tools/r41/apply_m41.py song_align (Pillow · 가로 이동만)", "anchorX": SONG_X, "bottomOpaqueY": SONG_Y}
    pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") not in (NAME, ALIGN)] + [rec, rec2]
    AP.commit(m, pack)
    m = AP.load_manifest()
    R = m["r41"]
    R["p5m"] = {"art": NAME, "files": 22, "replaced": rec["replaced"], "added": rec["added"], "retouch": rec["retouch"], "align": {"name": ALIGN, "files": SONG, "anchorX": SONG_X, "bottomOpaqueY": SONG_Y},
                "sfx": {"name": SFXN, "mp3": len(sfx), "tool": "tools/r41/build_sfx41.py", "table": "assets/sfx/sfx_manifest.json"}}
    tail = " · P5-M %s 22장(교체 %d · 새 %d — 왕건 달리기 8 R40 리터치 · 이성계 활 3 + 화살 2 · 우금치 진지 3 · 수묵 UI 4 · 2026 엔딩 2) + 송상현 정렬 3 + 효과음 MP3 %d" % (NAME, rec["replaced"], rec["added"], len(sfx))
    R["note"] = R["note"].split(" · P5-M ")[0] + tail
    AP.save_manifest(m)
    allow_note()
    print("이관 22장 + 정렬 3 + 효과음 %d → MANIFEST files %d · pack41 %d · 아트 %d · 리터치 %d" % (len(sfx), len(m["files"]), len(pack["files"]), R.get("art"), R.get("retouched")))


def allow_note():
    AK.allow_note()
    p = os.path.join(HERE, "guard_allow41.json")
    A = json.loads(AP.rbytes(p).decode("utf-8"))
    tag = " · [P5-M 오너 승인] R41-P5M-Final-22: 왕건 달리기 8장(R40 원화 · 8프레임 재작화) 리터치와 이성계 활 당김 3 · 화살 2 · 우금치 개틀링 진지 3 · 수묵 UI 4 · 2026 엔딩 2 추가 · 송상현 3포즈 중심 정렬(R41-P5M-B1-Align-3) · 마감 효과음 MP3 22 + sfx_manifest.json 키 병합을 통과시킨다."
    if tag not in A["note"]:
        A["note"] += tag
    A["manifest"]["why"] = A["manifest"]["why"].split(" / P5-M:")[0] + " / P5-M: 왕건 달리기 8장(R41-P5M-Final-22)을 retouched 에 더함(R40 원화 리터치 29장) · 효과음 키 표 sfx_manifest.json 은 pack41 sha256 으로 통과"
    for k in RUN:
        assert k in A["manifest"]["retouched"], k
    assert "sfx" in A and "sfx_manifest.json" in A["sfx"]["changed"]
    AP.wjson(p, A)


def verify():
    pack = AP.load_pack()["files"]
    M = AP.load_manifest()
    man = M["files"]
    res = {"name": NAME, "files": 0, "diskOk": 0, "manifestOk": 0, "specOk": 0, "retouch": 0, "song": {}, "sfx": 0, "star": {}, "run": {}, "bad": []}
    for rel in WANT:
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
            pr = AK.probe(b)
            if pr["format"] == "WEBP" and "%dx%d" % tuple(pr["size"]) == me.get("size") and pr["alpha"] == bool(me.get("alpha")) and (not pr["alpha"] or pr["box"][3] - 1 == me.get("bottomOpaqueY")):
                res["specOk"] += 1
            else:
                res["bad"].append("규격 %s %s: %s" % (pr["format"], pr["size"], rel))
            if rel.startswith("assets/cine/"):
                res["star"][rel] = star_scan(b)
            if rel in RUN:
                res["run"][rel.split("/")[-1]] = {"bottomOpaqueY": pr["box"][3] - 1, "feet": feet(b)}
        if e.get("retouch"):
            res["retouch"] += 1
    for rel in SONG:
        e = pack.get(rel) or {}
        b = AP.rbytes(os.path.join(ROOT, rel.replace("/", os.sep)))
        ft = sorted(feet(b, 425, 150), key=lambda c: -c["n"])[:2]
        mid = (ft[0]["x"] + ft[1]["x"]) / 2
        from PIL import Image
        bot = Image.open(io.BytesIO(b)).getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()[3] - 1
        ok = e.get("patch") == ALIGN and AP.sha(b) == e.get("sha256") and abs(mid - SONG_X) <= 1 and bot == SONG_Y and (man.get(rel) or {}).get("bytes") == len(b)
        res["song"][rel.split("/")[-1]] = {"mid": round(mid, 1), "bottom": bot, "feet": sorted(f["x"] for f in ft), "ok": ok, "align": e.get("align")}
        if not ok:
            res["bad"].append("송상현 정렬 " + rel)
    for k, e in pack.items():
        if k.startswith("assets/sfx/"):
            b = AP.rbytes(os.path.join(ROOT, k.replace("/", os.sep)))
            if AP.sha(b) == e["sha256"] and (man.get(k) or {}).get("bytes") == len(b):
                res["sfx"] += 1
            else:
                res["bad"].append("효과음 ≠ pack41 " + k)
    if any(v["star"] for v in res["star"].values()):
        res["bad"].append("✦ 자국 의심")
    if res["files"] != 22 or res["specOk"] != 22 or res["retouch"] != 8 or res["sfx"] != 23:
        res["bad"].append("장수 %d ≠ 22 / 규격 %d ≠ 22 / 리터치 %d ≠ 8 / 효과음 %d ≠ 23" % (res["files"], res["specOk"], res["retouch"], res["sfx"]))
    R = M.get("r41") or {}
    res.update({"art": R.get("art"), "pack": len(pack), "manifestFiles": len(man), "retouchedTotal": R.get("retouched"), "patch": R.get("patch"), "sfxSummary": R.get("sfx")})
    os.makedirs(os.path.join(HERE, "evidence"), exist_ok=True)
    AP.wjson(os.path.join(HERE, "evidence", "m22_verify.json"), res)
    print("%s %d장 — 디스크 %d · MANIFEST %d · 규격 %d/22 · R40 리터치 %d · 송상현 %s · 효과음 %d · ✦ %s · 아트 총 %s · pack41 %d · MANIFEST %d%s" % (
        NAME, res["files"], res["diskOk"], res["manifestOk"], res["specOk"], res["retouch"], {k: v["mid"] for k, v in res["song"].items()}, res["sfx"],
        {k.split("/")[-1]: v["mark"]["maxContrast"] for k, v in res["star"].items()}, res["art"], res["pack"], len(man), "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for x in res["bad"]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--verify" in a:
        sys.exit(verify())
    install(a[a.index("--src") + 1] if "--src" in a else ZIP_DEF, "--dry" in a)
