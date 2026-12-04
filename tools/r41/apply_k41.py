#!/usr/bin/env python3
"""R41 P5-K — 첨부 3개 ZIP 의 고유 에셋 26장 이관 도구(R41-Grand-Finale-26).

사용:
  python -I -X utf8 tools/r41/apply_k41.py [--src <폴더>] [--dry]   검증 → 이관 → MANIFEST · pack41 · guard_allow41 갱신
  python -I -X utf8 tools/r41/apply_k41.py --verify                 디스크 = pack41 = MANIFEST(25장) · thumb.jpg · 규격 → tools/r41/evidence/k26_verify.json
  python -I -X utf8 tools/r41/apply_k41.py --allow-note             guard_allow41 설명(P5-H + P5-K 오너 승인)만 다시 쓴다(apply_pack41 --derive 뒤)

원본(기본 = %USERPROFILE%\\Downloads · 저장소에 넣지 않는다 · 임시 폴더에 zipfile 로 표에 있는 항목만 푼다)
 · SHINSI_R41_FINAL_POLISH.zip(MANIFEST_R41_POLISH.json)  → 4장만: 궁예 승려 민머리 컷씬 3 · 김좌진 atk1(남색 코트 · 모자)
     — 이 묶음의 st04_hero_run5 ~ 8 은 무시한다(GRAND_FINALE 의 8프레임 풀세트가 우선 · run6 은 두 묶음의 그림이 다르다)
 · SHINSI_R41_GRAND_FINALE.zip(MANIFEST_R41_GRAND_FINALE.json) → 20장 전부: 대조영 달리기 8 · 척준경 투구 제거 2 · 김원봉 틴트 제거 2 ·
     우금치 개틀링 유닛 3 · 동래성 송상현 NPC 3(assets/npc/ 새 분류) · 2026 최종 엔딩 2
 · SHINSI_R41_MISC_2.zip(MANIFEST_R41_MISC_2.json) → 2장 전부: thumb.jpg(저장소 shinsi-R41/thumb.jpg 덮어쓰기 · MANIFEST 밖) · legend6_seal.webp
검증: 표 = 기대 목록 · sha256 · bytes · 형식(WebP / JPEG) · 해상도 · 알파(투명 그림은 최소 알파 ≤ 8, 불투명 그림은 ≥ 250) · 스프라이트의 아래 끝(bottomOpaqueY ±3)
R40 원화 자리(궁예 3 · 김좌진 atk1 · 대조영 달리기 8)는 pack41 에 retouch(옛 R40 sha256)를 남겨 commit() 이 guard_allow41 의 retouched 로 올린다.
여러 번 돌려도 같다(이미 이 묶음으로 들어간 파일은 옛 was / retouch 를 잇는다).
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
spec2 = importlib.util.spec_from_file_location("apply_end41", os.path.join(HERE, "apply_end41.py"))
AE = importlib.util.module_from_spec(spec2)
spec2.loader.exec_module(AE)

ROOT, REPO = AP.ROOT, AP.REPO
NAME = "R41-Grand-Finale-26"
SRC_DEF = os.path.join(os.path.expanduser("~"), "Downloads")
PACKS = [  # (zip, 묶음 표, pack 이름, 가져올 항목 → 용도)
    ("SHINSI_R41_FINAL_POLISH.zip", "MANIFEST_R41_POLISH.json", "R41-Final-Polish", {
        "assets/cine/r40_gungye_01.webp": "궁예 컷씬 1 — 승려 민머리 고증(미륵불을 자처한 궁예)",
        "assets/cine/r40_gungye_02.webp": "궁예 컷씬 2 — 승려 민머리 고증(관심법 · 폭정)",
        "assets/cine/r40_gungye_03.webp": "궁예 컷씬 3 — 승려 민머리 고증(쫓겨난 궁예)",
        "assets/hero/st09_kimjwajin_atk1.webp": "ST.9 김좌진 atk1 — 남색 코트 · 남색 모자 통일(idle · walk · shoot 와 같은 의상)",
    }),
    ("SHINSI_R41_GRAND_FINALE.zip", "MANIFEST_R41_GRAND_FINALE.json", "R41-Grand-Finale", {
        "assets/hero/st04_hero_run.webp": "대조영 달리기 8프레임 풀세트 1 — 접지(왼발)",
        "assets/hero/st04_hero_run2.webp": "대조영 달리기 8프레임 풀세트 2 — 디딤",
        "assets/hero/st04_hero_run3.webp": "대조영 달리기 8프레임 풀세트 3 — 밀기",
        "assets/hero/st04_hero_run4.webp": "대조영 달리기 8프레임 풀세트 4 — 체공",
        "assets/hero/st04_hero_run5.webp": "대조영 달리기 8프레임 풀세트 5 — 접지(오른발)",
        "assets/hero/st04_hero_run6.webp": "대조영 달리기 8프레임 풀세트 6 — 디딤",
        "assets/hero/st04_hero_run7.webp": "대조영 달리기 8프레임 풀세트 7 — 밀기",
        "assets/hero/st04_hero_run8.webp": "대조영 달리기 8프레임 풀세트 8 — 체공",
        "assets/fx/r41_cutin_cheok.webp": "척준경 필살 컷인 — 투구 벗은 얼굴 · 푸른 도깨비불 안광",
        "assets/hero/era4_hero_ult_cast.webp": "척준경 필살 시전(ult_cast) — 투구 벗은 산발 · 푸른 도깨비불",
        "assets/fx/r41_cutin_kimwonbong.webp": "김원봉 필살 컷인 — 녹색 틴트 제거 · 무광 건메탈 권총",
        "assets/ui/hud_item_pistol.webp": "HUD 투척 권총 아이콘 — 무광 건메탈 + 호두나무 손잡이",
        "assets/mob/st08_mob_gatling_idle.webp": "우금치(1894) 개틀링 사수 유닛 — 대기",
        "assets/mob/st08_mob_gatling_fire.webp": "우금치(1894) 개틀링 사수 유닛 — 사격",
        "assets/mob/st08_mob_gatling_hit.webp": "우금치(1894) 개틀링 사수 유닛 — 피격",
        "assets/npc/st07_songsanghyeon_idle.webp": "동래성(1592) 부사 송상현 — 대기",
        "assets/npc/st07_songsanghyeon_rally.webp": "동래성(1592) 부사 송상현 — 독려(전사이 가도난)",
        "assets/npc/st07_songsanghyeon_defend.webp": "동래성(1592) 부사 송상현 — 방어",
        "assets/cine/r41_end_guardians_2026.webp": "최종 엔딩 — 다음 세대를 향한 다짐(2026 · 수호자들과 서울)",
        "assets/cine/r41_end_taegeuk_2026.webp": "최종 엔딩 — 태극기 피날레(2026)",
    }),
    ("SHINSI_R41_MISC_2.zip", "MANIFEST_R41_MISC_2.json", "R41-Misc-2", {
        "thumb.jpg": "공유 썸네일(1200 × 630)",
        "assets/relic/legend6_seal.webp": "전설 성물 6 — 대한민국 임시 정부 국새(깨진 붓 한 획 그림 교체 · P5-J 의 PNG 우회 해제)",
    }),
]
IGNORED = ["SHINSI_R41_FINAL_POLISH.zip:assets/hero/st04_hero_run%d.webp" % i for i in (5, 6, 7, 8)]
CAT_KIND = {"cine": "cine", "hero": "hero", "fx": "fx", "ui": "ui", "mob": "mob", "npc": "npc", "relic": "relic"}


def unzip(path, want, man_name):
    if not os.path.isfile(path):
        sys.exit("원본이 없다: " + path)
    tmp = tempfile.mkdtemp(prefix="k26_")
    with zipfile.ZipFile(path) as z:
        for i in z.infolist():
            n = i.filename.replace("\\", "/")
            if i.is_dir() or ".." in n or n.startswith("/"):
                continue
            if n == man_name or n in want:
                dst = os.path.join(tmp, n.replace("/", os.sep))
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                with open(dst, "wb") as f:
                    f.write(z.read(i))
    return tmp


def probe(b):
    from PIL import Image
    im = Image.open(io.BytesIO(b))
    has_a = "A" in im.getbands() or im.mode in ("RGBA", "LA", "PA")
    A = im.convert("RGBA").getchannel("A")
    amin = A.getextrema()[0]
    box = A.point(lambda v: 255 if v > 24 else 0).getbbox()
    return {"format": im.format, "mode": im.mode, "size": list(im.size), "alphaMin": amin, "alpha": bool(has_a and amin < 250), "box": list(box) if box else None}


def check(src):
    probs, items = [], []
    man = AP.load_manifest()["files"]
    seen = {}
    for zname, mname, pname, want in PACKS:
        zp = os.path.join(src, zname)
        tmp = unzip(zp, list(want), mname)
        try:
            U = json.loads(AP.rbytes(os.path.join(tmp, mname)).decode("utf-8"))
            F = {e.get("path"): e for e in U.get("files") or []}
            if U.get("pack") != pname or not set(want) <= set(F):
                probs.append("묶음 표 %s: pack %r · 빠진 항목 %s" % (zname, U.get("pack"), sorted(set(want) - set(F))))
            for rel, purpose in want.items():
                e = F.get(rel)
                p = os.path.join(tmp, rel.replace("/", os.sep))
                if not e or not os.path.isfile(p):
                    probs.append("없음: %s:%s" % (zname, rel))
                    continue
                b = AP.rbytes(p)
                r = {"rel": rel, "sha": AP.sha(b), "bytes": len(b), "zip": zname, "pack": pname, "purpose": purpose, "replace": rel in man or rel == "thumb.jpg"}
                r.update(probe(b))
                if r["sha"] != e.get("sha256"):
                    probs.append("sha256 다름: " + rel)
                if len(b) != e.get("bytes"):
                    probs.append("bytes %d ≠ 표 %s: %s" % (len(b), e.get("bytes"), rel))
                want_fmt = "JPEG" if rel.endswith(".jpg") else "WEBP"
                if r["format"] != want_fmt:
                    probs.append("%s 아님(%s): %s" % (want_fmt, r["format"], rel))
                if r["size"] != [e.get("w"), e.get("h")]:
                    probs.append("해상도 %s ≠ 표 %sx%s: %s" % (r["size"], e.get("w"), e.get("h"), rel))
                if bool(e.get("alpha")) != r["alpha"]:
                    probs.append("알파 %s ≠ 표 %s(최소 알파 %d): %s" % (r["alpha"], e.get("alpha"), r["alphaMin"], rel))
                if e.get("bottomOpaqueY") is not None and r["box"] and abs(r["box"][3] - 1 - e["bottomOpaqueY"]) > 3:
                    probs.append("아래 끝 y %d ≠ 표 %s: %s" % (r["box"][3] - 1, e["bottomOpaqueY"], rel))
                if rel in seen:
                    probs.append("두 묶음이 같은 경로를 보낸다: " + rel)
                seen[rel] = zname
                r["meta"] = {k: e.get(k) for k in ("groundY", "bottomOpaqueY", "note") if e.get(k) is not None}
                items.append((r, b))
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    if len(items) != 26:
        probs.append("이관 장수 %d ≠ 26" % len(items))
    return items, probs


def allow_note():
    """commit() 이 다시 쓴 guard_allow41 에 P5-H(김좌진) · P5-K(궁예 · 대조영 · 김좌진 atk1 재교체) 오너 승인을 밝힌다(여러 번 돌려도 같다)"""
    AE.allow_note()
    p = os.path.join(HERE, "guard_allow41.json")
    A = json.loads(AP.rbytes(p).decode("utf-8"))
    tag = " · [P5-K 오너 승인] R41-Grand-Finale-26: 궁예 컷씬 3장(R40 원화 · 승려 민머리 고증) · 김좌진 atk1(남색 모자 · 코트) · 대조영 달리기 8장(8프레임 풀세트) 리터치와 척준경 ult_cast(새 자세) · 개틀링 유닛 3 · 송상현 NPC 3(assets/npc) · 2026 엔딩 2 · HUD 권총 추가를 통과시킨다."
    if tag not in A["note"]:
        A["note"] += tag
    A["manifest"]["why"] = A["manifest"]["why"].split(" / P5-K:")[0] + " / P5-K: 궁예 컷씬 3장(R41-Grand-Finale-26)을 retouched 에 더함(R40 원화 리터치 21장) · 대조영 달리기 8장 · 김좌진 atk1 은 같은 묶음으로 다시 교체"
    for k in ("assets/cine/r40_gungye_01.webp", "assets/cine/r40_gungye_02.webp", "assets/cine/r40_gungye_03.webp"):
        assert k in A["manifest"]["retouched"], k
    AP.wjson(p, A)


def install(src, dry):
    items, probs = check(src)
    m, pack = AP.load_manifest(), AP.load_pack()
    old = AP.r40_files()
    print("고유 에셋 %s — %d장(무시: %s)" % (NAME, len(items), ", ".join(x.split(":")[1].split("/")[-1] for x in IGNORED)))
    for r, b in items:
        prev = (pack["files"].get(r["rel"]) or {}).get("sha256")
        if r["rel"] == "thumb.jpg":
            tp = os.path.join(ROOT, "thumb.jpg")
            prev = AP.sha(AP.rbytes(tp)) if os.path.isfile(tp) else None
        elif prev is None and os.path.isfile(os.path.join(ROOT, r["rel"].replace("/", os.sep))):
            prev = AP.sha(AP.rbytes(os.path.join(ROOT, r["rel"].replace("/", os.sep))))
        st = "같음" if prev == r["sha"] else ("교체" if r["replace"] else "추가")
        box = " · 발끝 %d" % r["box"][3] if r["alpha"] and r["box"] else ""
        print("  %-4s %-44s %-18s %dx%d %s 최소알파 %d%s" % (st, r["rel"], r["zip"].replace("SHINSI_R41_", "")[:16], r["size"][0], r["size"][1], r["mode"], r["alphaMin"], box))
    for p in probs:
        print("  ✗ " + p)
    if probs:
        sys.exit("문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for r, b in items:
        rel = r["rel"]
        if rel == "thumb.jpg":
            AP.wbytes(os.path.join(ROOT, "thumb.jpg"), b)
            continue
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        prev_m, prev_p = m["files"].get(rel) or {}, pack["files"].get(rel) or {}
        cat = rel.split("/")[1]
        meta = dict(prev_m) if prev_m else {"category": cat, "facing": "scene" if cat == "cine" else "right", "kind": CAT_KIND.get(cat, cat)}
        meta.update({"category": cat, "purpose": r["purpose"], "size": "%dx%d" % tuple(r["size"]), "bytes": r["bytes"], "kind": meta.get("kind") or CAT_KIND.get(cat, cat)})
        if r["alpha"]:
            meta["alpha"] = True
            for k in ("groundY", "bottomOpaqueY"):
                if k in r["meta"]:
                    meta[k] = r["meta"][k]
        else:
            meta.pop("alpha", None)
        if cat == "cine":
            meta["style"] = "shinsi-dark-sumie-graphic-novel"
        meta["src"] = r["pack"]
        if prev_m.get("r41") != NAME:
            meta["replaces"] = prev_m.get("r41") or prev_m.get("r40") if prev_m else None
        if meta.get("replaces") is None:
            meta.pop("replaces", None)
        meta["r41"] = NAME
        ent = {"sha256": r["sha"], "bytes": r["bytes"], "size": meta["size"], "patch": NAME}
        if prev_p.get("patch") == NAME:  # 이미 이 묶음으로 들어갔다: 옛 was / retouch 를 잇는다
            for k in ("was", "retouch"):
                if prev_p.get(k):
                    ent[k] = prev_p[k]
        elif os.path.isfile(dst):
            pb = AP.rbytes(dst)
            ent["was"] = {"sha256": AP.sha(pb), "bytes": len(pb), "pack": prev_p.get("patch") or prev_m.get("r41") or prev_m.get("r40") or AP.PACK_NAME}
        if rel in old:  # R40 원화 자리: 옛 R40 sha256(언제나 shinsi-R40 의 원본)
            ob = AP.rbytes(os.path.join(AP.R40, rel.replace("/", os.sep)))
            ent["retouch"] = {"was": AP.sha(ob), "wasBytes": len(ob)}
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        AP.wbytes(dst, b)
        m["files"][rel] = meta
        pack["files"][rel] = ent
    zs = {z: AP.sha(AP.rbytes(os.path.join(src, z))) for z, _, _, _ in PACKS}
    thumb = [r for r, _ in items if r["rel"] == "thumb.jpg"][0]
    rec = {"name": NAME, "files": 25, "replaced": sum(1 for r, _ in items if r["rel"] != "thumb.jpg" and r["replace"]), "added": sum(1 for r, _ in items if r["rel"] != "thumb.jpg" and not r["replace"]),
           "source": " + ".join("%s(%d)" % (z, len(w)) for z, _, _, w in PACKS), "sha256": zs, "ignored": IGNORED, "thumb": {"sha256": thumb["sha"], "bytes": thumb["bytes"], "size": "%dx%d" % tuple(thumb["size"])}}
    pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") != NAME] + [rec]
    AP.commit(m, pack)
    m = AP.load_manifest()
    R = m["r41"]
    R["grandFinale"] = {"name": NAME, "files": 25, "replaced": rec["replaced"], "added": rec["added"], "thumb": True, "npc": 3, "retouch": sorted(r["rel"] for r, _ in items if r["rel"] in old)}
    tail = " · P5-K %s 25장(교체 %d · 새 %d — 궁예 컷씬 R40 리터치 3 · 대조영 달리기 8 · 척준경 ult_cast · 개틀링 유닛 3 · 송상현 NPC 3 · 2026 엔딩 2) + thumb.jpg" % (NAME, rec["replaced"], rec["added"])
    R["note"] = R["note"].split(" · P5-K ")[0] + tail
    AP.save_manifest(m)
    allow_note()
    print("이관 25장 + thumb.jpg → MANIFEST files %d · pack41 %d · 아트 %d · 리터치 %d" % (len(m["files"]), len(pack["files"]), R.get("art"), R.get("retouched")))


def verify():
    pack = AP.load_pack()["files"]
    M = AP.load_manifest()
    man = M["files"]
    want = [rel for _, _, _, w in PACKS for rel in w if rel != "thumb.jpg"]
    res = {"name": NAME, "files": 0, "diskOk": 0, "manifestOk": 0, "specOk": 0, "retouch": 0, "npc": 0, "bad": [], "list": {}}
    from PIL import Image
    for rel in want:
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
            if pr["format"] == "WEBP" and "%dx%d" % tuple(pr["size"]) == me.get("size") and pr["alpha"] == bool(me.get("alpha")):
                res["specOk"] += 1
            else:
                res["bad"].append("규격 %s %s: %s" % (pr["format"], pr["size"], rel))
        if e.get("retouch"):
            res["retouch"] += 1
        if rel.startswith("assets/npc/"):
            res["npc"] += 1
        res["list"][rel] = {"sha256": e.get("sha256"), "bytes": e.get("bytes"), "was": (e.get("was") or {}).get("sha256"), "retouch": bool(e.get("retouch"))}
    th = os.path.join(ROOT, "thumb.jpg")
    rec = [p for p in AP.load_pack().get("patches") or [] if p.get("name") == NAME]
    tb = AP.rbytes(th) if os.path.isfile(th) else b""
    res["thumb"] = bool(rec and tb and AP.sha(tb) == rec[0]["thumb"]["sha256"] and Image.open(io.BytesIO(tb)).size == (1200, 630))
    if not res["thumb"]:
        res["bad"].append("thumb.jpg ≠ 묶음 기록")
    if res["files"] != 25 or res["retouch"] != 12 or res["specOk"] != 25 or res["npc"] != 3:
        res["bad"].append("장수 %d ≠ 25 / 리터치 %d ≠ 12 / 규격 %d ≠ 25 / npc %d ≠ 3" % (res["files"], res["retouch"], res["specOk"], res["npc"]))
    res["art"] = sum(1 for k in pack if not k.startswith("assets/bgm/"))
    res["pack"] = len(pack)
    res["manifestFiles"] = len(man)
    res["retouchedTotal"] = (M.get("r41") or {}).get("retouched")
    os.makedirs(os.path.join(HERE, "evidence"), exist_ok=True)
    AP.wjson(os.path.join(HERE, "evidence", "k26_verify.json"), res)
    print("%s %d장 + thumb — 디스크 %d · MANIFEST %d · 규격 %d/25 · R40 리터치 %d · npc %d · thumb %s · 아트 총 %d · pack41 %d · MANIFEST %d%s" % (NAME, res["files"], res["diskOk"], res["manifestOk"], res["specOk"], res["retouch"], res["npc"], res["thumb"], res["art"], res["pack"], len(man), "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for x in res["bad"]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--verify" in a:
        sys.exit(verify())
    if "--allow-note" in a:
        sys.exit(allow_note())
    install(a[a.index("--src") + 1] if "--src" in a else SRC_DEF, "--dry" in a)
