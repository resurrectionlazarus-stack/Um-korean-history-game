#!/usr/bin/env python3
"""R41 에셋 이관 도구 — 미술팀 R41 마스터 아트 289장 + 풀트랙 BGM 10곡(+ PHASE 4 합성 2곡)을 shinsi-R41/assets 에 넣고
MANIFEST.json · tools/r41/pack41.json(목록 + sha256) · tools/r41/guard_allow41.json(guard38 승인 목록)을 함께 맞춘다.

사용:
  python -I -X utf8 tools/r41/apply_pack41.py --install <_incoming_r41 폴더> [--dry]   아트 289장(assets/<분류>/<이름>.webp 1:1) + 메타데이터 병합
  python -I -X utf8 tools/r41/apply_pack41.py --bgm <신시 bgm.zip 또는 폴더> [--dry]   풀트랙 10곡(영문 이름으로) + P4 합성 2곡 등록
  python -I -X utf8 tools/r41/apply_pack41.py --derive                               실측 · 리그(measure41.json · rig41.json)를 MANIFEST r41 에 다시 싣는다
  python -I -X utf8 tools/r41/apply_pack41.py --verify [<_incoming_r41>] [<bgm.zip>]  디스크 sha256 = pack41.json (= 원본) 검증 → tools/r41/evidence/pack41_verify.json
  python -I -X utf8 tools/r41/apply_pack41.py --patch <패치 zip | zip 이 든 폴더 | 풀어 둔 폴더> [--dry]   패치 묶음(MANIFEST_R41_PATCH*.json + assets/…)을 얹는다: R41 원화 교체 + 새 파일
  python -I -X utf8 tools/r41/apply_pack41.py --verify-patch <패치 원본>              디스크 = pack41.json = 패치 원본(sha256) → tools/r41/evidence/patch24_verify.json
  python -I -X utf8 tools/r41/apply_pack41.py --list                                 분류별 개수

원칙
 · 묶음의 경로 · 바이트를 그대로 넣는다(289장 = 새 파일 274 + R40 원화를 덮어쓰는 리터치 15). 리터치 15장은 guard_allow41.json 의 manifest.retouched 에 적는다.
 · 패치(R41-Patch-24: 24장)는 R41 이 들여온 원화만 바꾸거나 새 파일을 더한다 — R40 원화(승인 목록 밖)를 덮어쓰는 패치는 받지 않는다.
   바뀐 파일은 pack41.json 에 patch(묶음 이름) · was(옛 sha256 · bytes · 옛 묶음)를 남기고, MANIFEST files[경로].r41 = 그 바이트가 온 묶음 이름으로 적는다.
 · MANIFEST_R41_ULTIMATE.json 의 메타데이터(category · pose · groundY · bottomOpaqueY · facing · tone · gx · gy · weaponless · grip)는 files[경로]에 그대로 싣는다.
 · 게임이 쓰는 파생 수치(poseDX · 파편 지우기 · 총기 리그)는 MANIFEST 의 r41 키에 싣는다 — R40 의 옛 항목 · 옛 최상위 키는 건드리지 않는다(guard38).
 · zip · 폴더는 믿지 않는 자료로 다룬다: 풀지 않고 읽고, 표에 있는 이름만 받는다."""
import hashlib
import io
import json
import os
import re
import struct
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
ROOT = os.path.join(REPO, "shinsi-R41")
R40 = os.path.join(REPO, "shinsi-R40")
MAN = os.path.join(ROOT, "assets", "MANIFEST.json")
PACK = os.path.join(HERE, "pack41.json")
ALLOW = os.path.join(HERE, "guard_allow41.json")
META_BGM = os.path.join(HERE, "bgm", "bgm_meta41.json")
PACK_NAME = "R41-Ultimate-289"
CATS = {"bg": 9, "boss": 13, "cine": 13, "fx": 31, "hero": 112, "mob": 30, "prop": 13, "relic": 42, "ui": 14, "weapon": 12}
# 패치 묶음이 쓸 수 있는 경로(분류 폴더 · 소문자 이름 · webp) — 이 모양이 아닌 항목은 읽지 않는다
PATCH_PATH = re.compile(r"^assets/(%s)/[a-z0-9_]+\.webp$" % "|".join(sorted(CATS)))
PATCH_MAN = re.compile(r"^MANIFEST_R41_PATCH[A-Za-z0-9_]*\.json$")
# 풀트랙 BGM: (zip 안의 이름, 넣는 이름, 내부 스테이지 id 들, 곡 번호(R35_BGM 키), 곡 이름)
#  화면 8번(호란 → 양요)은 내부 11 · 12 두 스테이지가 한 곡을 쓴다. 화면 10 · 11번 = 내부 9 · 10.
FULL_BGM = [
    ("스테이지 1 선사시대.mp3", "st01_prehistoric", [1], 21, "선사시대"),
    ("해모수 스테이지.mp3", "st02_haemosu", [2], 22, "해모수"),
    ("김유신 스테이지.mp3", "st03_silla", [3], 23, "김유신"),
    ("대조영 스테이지.mp3", "st04_balhae", [4], 24, "대조영"),
    ("척준경 스테이지.mp3", "st06_goryeo", [6], 26, "척준경"),
    ("임진왜란 스테이지.mp3", "st07_imjin", [7], 27, "임진왜란"),
    ("병자호란 스테이지.mp3", "st08_horan", [11, 12], 28, "병자호란"),
    ("봉오동, 청산리전투 스테이지.mp3", "st10_independence", [9], 30, "봉오동 · 청산리"),
    ("마지막 스테이지.mp3", "st11_final1945", [10], 31, "마지막 스테이지"),
    ("엔딩.mp3", "shinsi_ending", [], 40, "엔딩"),
]


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rbytes(path):
    with open(path, "rb") as f:
        return f.read()


def wbytes(path, data):
    """쓰기 — 임시 파일에 쓰고 바꿔치기한다. Windows 에서 다른 프로그램이 그 파일을 메모리에 올려 두고 있으면(편집기 · 색인기)
    덮어쓰기 열기("wb")가 OSError 22 로 실패하지만 바꿔치기는 된다. 그래도 안 되면 몇 번 다시 한다."""
    import time
    tmp = path + ".tmp41"
    for i in range(8):
        try:
            with open(tmp, "wb") as f:
                f.write(data)
            os.replace(tmp, path)
            return
        except OSError:
            if i == 7:
                raise
            time.sleep(0.4)


def wjson(path, obj):
    wbytes(path, json.dumps(obj, ensure_ascii=False, indent=1).encode("utf-8"))


def load_manifest():
    return json.loads(rbytes(MAN).decode("utf-8"))


def save_manifest(m):
    # 원본과 같은 모양: indent 1 · CRLF · 끝 줄바꿈 없음
    wbytes(MAN, json.dumps(m, ensure_ascii=False, indent=1).replace("\n", "\r\n").encode("utf-8"))


def load_pack():
    return json.loads(rbytes(PACK).decode("utf-8")) if os.path.exists(PACK) else {"pack": "R41", "count": 0, "files": {}}


def r40_files():
    return json.loads(rbytes(os.path.join(R40, "assets", "MANIFEST.json")).decode("utf-8"))["files"]


def commit(m, pack):
    """pack41.json · MANIFEST r41 요약 · guard_allow41.json 을 지금 상태에 맞춘다"""
    pack["pack"] = PACK_NAME
    pack["files"] = dict(sorted(pack["files"].items()))
    pack["count"] = len(pack["files"])
    wjson(PACK, pack)
    old = r40_files()
    ret = sorted(k for k in pack["files"] if k in old)
    n_bgm = sum(1 for k in pack["files"] if k.startswith("assets/bgm/"))
    # [P5-M] 효과음(assets/sfx/ — 마감 MP3 22 + 키 표 sfx_manifest.json)은 아트 장수 · 리터치 장수에 넣지 않는다(guard38 효과음 승인 목록으로 따로 통과)
    sfx41 = sorted(k for k in pack["files"] if k.startswith("assets/sfx/"))
    ret_art = [k for k in ret if not k.startswith("assets/sfx/")]
    n_art = len(pack["files"]) - n_bgm - len(sfx41)
    # 패치 묶음(R41-Patch-24 …): patch 표식이 있는 파일 · 그 가운데 was 가 있으면 교체, 없으면 새 파일
    pt = [k for k, e in pack["files"].items() if e.get("patch") and not k.startswith("assets/sfx/")]
    pt_rep = [k for k in pt if pack["files"][k].get("was")]
    pt_new = len(pt) - len(pt_rep)
    # [P5-E] 패치가 R40 원화 자리에 넣은 교체(김좌진 idle)는 pack41 에는 새 항목이다 — 마스터 묶음 장수(289)에서 뺀다
    # [P5-K] 패치가 넣은 원화를 다음 패치가 다시 바꾼 자리(was = 앞 패치 · 척준경 컷인 · 김좌진 atk1)도 마스터 묶음 밖이다 — 마스터(R41-Ultimate-289) 원화를 바꾼 자리만 뺀다
    pt_newpack = [k for k in pt if not pack["files"][k].get("was") or not str(pack["files"][k]["was"].get("pack", "")).startswith("R41-Ultimate")]
    base = n_art - len(pt_newpack)  # 마스터 아트 묶음의 장수(289)
    ret_base = [k for k in ret_art if not pack["files"][k].get("patch")]
    pnames = [p["name"] for p in pack.get("patches") or []]
    R = m.get("r41") if isinstance(m.get("r41"), dict) else {}
    note = "R41 AAA — 미술팀 R41 마스터 아트 %d장(새 파일 %d + R40 리터치 %d)" % (base, base - len(ret_base), len(ret_base))
    if pt:
        note += " + 패치 %s %d장(원화 교체 %d + 새 파일 %d) = 아트 %d장" % (" · ".join(pnames), len(pt), len(pt_rep), pt_new, n_art)
    note += " + 풀트랙 BGM 10곡 + PHASE 4 합성 BGM 2곡. 목록 = tools/r41/pack41.json · 파생 수치(poseDX · erase · gun) = tools/r41/measure41.py · rig41.json"
    R.update({"note": note, "pack": PACK_NAME, "bgm": n_bgm, "art": n_art, "artNew": n_art - len(ret_art), "retouched": len(ret_art), "totalFiles": len(m["files"])})
    if sfx41:
        R["sfx"] = {"files": len(sfx41), "mp3": sum(1 for k in sfx41 if k.endswith(".mp3")), "table": "assets/sfx/sfx_manifest.json" in sfx41}
    elif "sfx" in R:
        del R["sfx"]
    if pt:
        R["patch"] = {"name": " · ".join(pnames), "files": len(pt), "replaced": len(pt_rep), "added": pt_new, "base": base}
    elif "patch" in R:
        del R["patch"]
    m["r41"] = R
    save_manifest(m)
    # [P5-O] 권율 원화도 골드마스터에서 리터치될 수 있다 → keep = pack41 에 없는 R40 권율 원화(바이트 동일) · new = pack41 에 있는 권율 원화(sha256 대조 — 새 자세 6 + 리터치)
    hero_old = sorted(os.path.basename(k) for k in old if k.startswith("assets/hero/era5_hero_") and k not in pack["files"])
    hero_new = sorted(os.path.basename(k) for k in pack["files"] if k.startswith("assets/hero/era5_hero_"))
    allow = {
        "note": "R41 PHASE 5 [FINAL CONSOLIDATION ORDER]로 명시 승인된 변경만 통과시킨다: 미술팀 R41 마스터 아트 289장(새 파일 + 아래 retouched 의 R40 원화 리터치 15장) · 풀트랙 BGM 10곡 · PHASE 4 합성 BGM 2곡" + (" · 패치 %s(R41 이 들여온 원화 %d장 교체 + 새 파일 %d장 — R40 원화는 건드리지 않는다)" % (" · ".join(pnames), len(pt_rep), pt_new) if pt else "") + ". 그 밖의 보존 구간 · 에셋 · 상수는 shinsi-R40 과 그대로 비교한다.",
        "manifest": {"removed": [], "retouched": ret, "pack": "tools/r41/pack41.json",
                     "why": "PHASE 5 STEP 1: 289장 + BGM 12곡 병합. retouched = 대조영 달리기 8장 · 보스 하단선 제거 3장(신검 · 우키타 · 용골대) · 개틀링 진지 3장 · 어재연 idle(빈손 포수) — 정식 개선본으로 덮어씀" + (" / P5-C: 패치 %d장(교체 %d · 추가 %d)은 pack41.json 의 patch · was 로 추적" % (len(pt), len(pt_rep), pt_new) if pt else "")},
    }
    if sfx41:  # [P5-M] guard38 ③ 효과음 폴더: 바뀐 파일 = pack41 의 assets/sfx 항목 그대로(새 MP3 + 키 표)
        allow["sfx"] = {"changed": [k.split("/")[-1] for k in sfx41], "pack": "tools/r41/pack41.json",
                        "why": "P5-M 오너 발주(R41_P5M_SFX_ORDER.md): 일레븐랩스 원본 33개 → 마감 MP3 %d개(tools/r41/build_sfx41.py) + sfx_manifest.json 키 병합(옛 키 · 옛 파일 바이트 그대로)" % sum(1 for k in sfx41 if k.endswith(".mp3"))}
    if hero_new:
        allow["heroSprites"] = {"keep": hero_old, "new": hero_new, "pack": "tools/r41/pack41.json", "why": "PHASE 5 STEP 2-3: 권율 새 전투 자세 6장(atk_prep · atk3 · atk4_heavy · atk5_fin · air_atk · ult_cast) 추가" + (" · P5-O 골드마스터 리터치 %d장(pack41 sha256)" % sum(1 for h in hero_new if "assets/hero/" + h in old) if any("assets/hero/" + h in old for h in hero_new) else " — 옛 12장은 바이트 그대로")}
    wjson(ALLOW, allow)
    return ret


# ───────────────────────── 아트 289장 ─────────────────────────
def do_install(src, dry):
    from PIL import Image
    mp = os.path.join(src, "MANIFEST_R41_ULTIMATE.json")
    U = json.load(open(mp, encoding="utf-8"))
    F = U["files"]
    probs = []
    cats = {}
    for rel, e in F.items():
        cats[e["category"]] = cats.get(e["category"], 0) + 1
        parts = rel.split("/")
        if len(parts) != 3 or parts[0] != "assets" or parts[1] != e["category"] or not parts[2].endswith(".webp") or ".." in rel or "\\" in rel:
            probs.append("경로 형식: " + rel)
    if cats != CATS or len(F) != 289 or U.get("totalFiles") != 289:
        probs.append("분류별 개수가 발주와 다름: %s" % cats)
    disk = []
    for d, _, fs in os.walk(os.path.join(src, "assets")):
        for f in fs:
            disk.append(os.path.relpath(os.path.join(d, f), src).replace("\\", "/"))
    if sorted(disk) != sorted(F):
        probs.append("폴더의 파일과 목록이 다름(목록에만 %d · 폴더에만 %d)" % (len(set(F) - set(disk)), len(set(disk) - set(F))))
    m, pack = load_manifest(), load_pack()
    old = r40_files()
    items = []
    for rel, e in F.items():
        p = os.path.join(src, rel.replace("/", os.sep))
        if not os.path.isfile(p):
            probs.append("없음: " + rel)
            continue
        b = open(p, "rb").read()
        im = Image.open(io.BytesIO(b))
        if im.format != "WEBP":
            probs.append("WebP 아님: " + rel)
        if list(im.size) != list(e["size"]):
            probs.append("크기 %s ≠ 목록 %s: %s" % (im.size, e["size"], rel))
        if len(b) != e["bytes"]:
            probs.append("bytes %d ≠ 목록 %d: %s" % (len(b), e["bytes"], rel))
        if e["category"] in ("hero", "mob", "boss"):
            a = im.convert("RGBA").getchannel("A")
            box = a.point(lambda v: 255 if v > 24 else 0).getbbox()
            if a.getextrema()[0] > 8 or not box:
                probs.append("투명 바탕이 아님 / 빈 그림: " + rel)
            elif e.get("bottomOpaqueY") is not None and abs(box[3] - 1 - e["bottomOpaqueY"]) > 3:
                probs.append("발끝 y %d ≠ 목록 %d: %s" % (box[3] - 1, e["bottomOpaqueY"], rel))
        meta = dict(e)
        meta["size"] = "%dx%d" % tuple(e["size"])  # 집 안 표기(문자열)
        meta["kind"] = e["category"]
        if e["category"] not in ("bg", "cine"):
            meta["alpha"] = True
        if e["category"] == "bg" and rel != "assets/bg/title_keyart_r41.webp":
            meta["horizonY"] = 670
        meta["r41"] = PACK_NAME
        items.append((rel, b, meta))
    ret = sorted(rel for rel, _, _ in items if rel in old)
    print("아트 묶음 %s — %d장 · 분류 %s" % (U.get("version"), len(F), " · ".join("%s %d" % (k, cats[k]) for k in sorted(cats))))
    print("  새 파일 %d · R40 원화를 덮어쓰는 리터치 %d" % (len(items) - len(ret), len(ret)))
    for r in ret:
        print("    리터치 " + r)
    for p in probs:
        print("  ✗ " + p)
    if probs:
        sys.exit("규격 문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for rel, b, meta in items:
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        ent = {"sha256": sha(b), "bytes": len(b), "size": meta["size"]}
        if rel in old:
            prev = open(os.path.join(R40, rel.replace("/", os.sep)), "rb").read()
            ent["retouch"] = {"was": sha(prev), "wasBytes": len(prev)}
        wbytes(dst, b)
        m["files"][rel] = meta
        pack["files"][rel] = ent
    commit(m, pack)
    print("넣음 %d장 → MANIFEST files %d · pack41 %d" % (len(items), len(m["files"]), len(pack["files"])))


# ───────────────────────── 패치 묶음(R41-Patch-24 …) ─────────────────────────
def read_patch_source(src):
    """패치 원본 → (메타 dict, {경로: bytes}, 출처 이름, 출처 sha256 | None, 표에 없는 항목들).
    zip 은 풀지 않고 읽는다. 폴더면 그 안의 zip 하나, 또는 풀어 둔 묶음(MANIFEST_R41_PATCH*.json + assets/). 표에 있고 경로 모양이 맞는 항목만 읽는다."""
    if os.path.isdir(src):
        mans = sorted(f for f in os.listdir(src) if PATCH_MAN.match(f))
        if mans:
            U = json.loads(rbytes(os.path.join(src, mans[0])).decode("utf-8"))
            got, disk = {}, []
            for d, _, fs in os.walk(src):
                for f in fs:
                    disk.append(os.path.relpath(os.path.join(d, f), src).replace("\\", "/"))
            for rel in U.get("files") or {}:
                p = os.path.join(src, rel.replace("/", os.sep))
                if PATCH_PATH.match(rel) and os.path.isfile(p) and os.path.getsize(p) <= 8 * 1024 * 1024:
                    got[rel] = rbytes(p)
            return U, got, os.path.basename(os.path.normpath(src)), None, sorted(k for k in disk if k not in (U.get("files") or {}) and k != mans[0])
        zips = sorted(f for f in os.listdir(src) if f.lower().endswith(".zip"))
        if len(zips) != 1:
            sys.exit("패치 폴더에 묶음 표(MANIFEST_R41_PATCH*.json)도, zip 하나도 없다: %s" % src)
        src = os.path.join(src, zips[0])
    with zipfile.ZipFile(src) as z:
        infos = {i.filename: i for i in z.infolist() if not i.is_dir()}
        mans = sorted(n for n in infos if PATCH_MAN.match(n))
        if len(mans) != 1 or infos[mans[0]].file_size > 4 * 1024 * 1024:
            sys.exit("zip 안에 패치 묶음 표(MANIFEST_R41_PATCH*.json)가 하나가 아니다")
        U = json.loads(z.read(mans[0]).decode("utf-8"))
        got = {}
        for rel in U.get("files") or {}:
            if PATCH_PATH.match(rel) and rel in infos and infos[rel].file_size <= 8 * 1024 * 1024:
                got[rel] = z.read(infos[rel])
        extra = sorted(n for n in infos if n not in (U.get("files") or {}) and n != mans[0])
    return U, got, os.path.basename(src), sha(rbytes(src)), extra


def do_patch(src, dry):
    from PIL import Image
    U, got, src_name, src_sha, extra = read_patch_source(src)
    F = U.get("files") or {}
    name = str(U.get("version") or "")
    probs = []
    if not re.match(r"^R41-Patch-[A-Za-z0-9-]+$", name):
        probs.append("묶음 이름(version)이 R41-Patch-… 가 아님: %r" % name)
    if U.get("totalFiles") != len(F) or not F:
        probs.append("totalFiles %s ≠ 표의 항목 %d" % (U.get("totalFiles"), len(F)))
    for x in extra:
        probs.append("표에 없는 항목(받지 않는다): " + x)
    m, pack = load_manifest(), load_pack()
    old = r40_files()
    items = []
    for rel, e in F.items():
        parts = rel.split("/")
        if not PATCH_PATH.match(rel) or parts[1] != e.get("category"):
            probs.append("경로 형식 / 분류: " + rel)
            continue
        b = got.get(rel)
        if b is None:
            probs.append("없음: " + rel)
            continue
        im = Image.open(io.BytesIO(b))
        if im.format != "WEBP":
            probs.append("WebP 아님: " + rel)
        if list(im.size) != list(e["size"]):
            probs.append("크기 %s ≠ 표 %s: %s" % (im.size, e["size"], rel))
        if len(b) != e["bytes"]:
            probs.append("bytes %d ≠ 표 %d: %s" % (len(b), e["bytes"], rel))
        if e["category"] not in ("bg", "cine"):
            a = im.convert("RGBA").getchannel("A")
            box = a.point(lambda v: 255 if v > 24 else 0).getbbox()
            if a.getextrema()[0] > 8 or not box:
                probs.append("투명 바탕이 아님 / 빈 그림: " + rel)
            elif e.get("bottomOpaqueY") is not None and abs(box[3] - 1 - e["bottomOpaqueY"]) > 3:
                probs.append("아래 끝 y %d ≠ 표 %d: %s" % (box[3] - 1, e["bottomOpaqueY"], rel))
            elif e["category"] in ("hero", "mob", "boss") and e.get("groundY") is not None and abs(box[3] - e["groundY"]) > 3:
                probs.append("접지선: 발끝 %d ≠ groundY %d: %s" % (box[3], e["groundY"], rel))
        have = rel in m["files"]
        if have and rel not in pack["files"]:
            probs.append("R41 이 들여온 파일이 아님(R40 원화 · 승인 목록 밖) — 덮어쓰지 않는다: " + rel)
        if rel in old and not (pack["files"].get(rel) or {}).get("retouch"):
            probs.append("R40 원화를 덮어쓰는 패치는 승인 목록에 없다: " + rel)
        meta = dict(e)
        meta["size"] = "%dx%d" % tuple(e["size"])  # 집 안 표기(문자열)
        meta["kind"] = e["category"]
        if e["category"] not in ("bg", "cine"):
            meta["alpha"] = True
        if have and m["files"][rel].get("horizonY") is not None:
            meta["horizonY"] = m["files"][rel]["horizonY"]
        meta["r41"] = name
        if have:
            was_pack = m["files"][rel].get("replaces") if m["files"][rel].get("r41") == name else m["files"][rel].get("r41")
            if was_pack:
                meta["replaces"] = was_pack
        items.append((rel, b, meta, have))
    rep = sorted(rel for rel, _, _, have in items if have)
    new = sorted(rel for rel, _, _, have in items if not have)
    cats = {}
    for rel in F:
        cats[rel.split("/")[1]] = cats.get(rel.split("/")[1], 0) + 1
    print("패치 묶음 %s — %d장(%s) · 출처 %s%s" % (name, len(F), " · ".join("%s %d" % (k, cats[k]) for k in sorted(cats)), src_name, " · sha256 " + src_sha[:16] + "…" if src_sha else ""))
    print("  R41 원화 교체 %d · 새 파일 %d" % (len(rep), len(new)))
    for r in rep:
        print("    교체 " + r)
    for r in new:
        print("    추가 " + r)
    for p in probs:
        print("  ✗ " + p)
    if probs:
        sys.exit("규격 문제 %d건 — 아무것도 쓰지 않았다" % len(probs))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for rel, b, meta, have in items:
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        prev_ent = pack["files"].get(rel) or {}
        ent = {"sha256": sha(b), "bytes": len(b), "size": meta["size"], "patch": name}
        if prev_ent.get("retouch"):
            ent["retouch"] = prev_ent["retouch"]
        if have:
            if prev_ent.get("patch") == name and prev_ent.get("was"):
                ent["was"] = prev_ent["was"]  # 같은 패치를 다시 얹음 — 처음 기록을 지킨다
            else:
                prev = rbytes(dst)
                ent["was"] = {"sha256": sha(prev), "bytes": len(prev), "pack": meta.get("replaces") or PACK_NAME}
        wbytes(dst, b)
        m["files"][rel] = meta
        pack["files"][rel] = ent
    rec = {"name": name, "files": len(items), "replaced": len(rep), "added": len(new), "source": src_name}
    if src_sha:
        rec["sha256"] = src_sha
    pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") != name] + [rec]
    commit(m, pack)
    print("얹음 %d장(교체 %d · 추가 %d) → MANIFEST files %d · pack41 %d" % (len(items), len(rep), len(new), len(m["files"]), len(pack["files"])))
    print("  다음: measure41.py <shinsi-R41> → apply_pack41.py --derive → --verify-patch <패치 원본>")


def do_verify_patch(src):
    """패치로 들어온 파일: 디스크 sha256 = pack41.json = 패치 원본. 겸해서 pack41 전체(아트 + BGM)가 디스크 · MANIFEST 와 맞는지도 다시 본다."""
    U, got, src_name, src_sha, extra = read_patch_source(src)
    name = str(U.get("version") or "")
    P = load_pack()
    pack, M = P["files"], load_manifest()
    m = M["files"]
    res = {"patch": name, "source": src_name, "sourceSha256": src_sha, "files": 0, "replaced": 0, "added": 0, "diskOk": 0, "sourceOk": 0, "manifestOk": 0, "packFiles": len(pack), "packDiskOk": 0, "packManifestOk": 0, "bad": [], "list": {}}
    for rel, e in pack.items():
        p = os.path.join(ROOT, rel.replace("/", os.sep))
        b = rbytes(p) if os.path.isfile(p) else None
        if b is not None and sha(b) == e["sha256"] and len(b) == e["bytes"]:
            res["packDiskOk"] += 1
        else:
            res["bad"].append("디스크 ≠ pack41 " + rel)
        if b is not None and rel in m and m[rel].get("bytes") == len(b):
            res["packManifestOk"] += 1
        else:
            res["bad"].append("MANIFEST 항목 없음 / bytes 다름 " + rel)
        if e.get("patch") != name:
            continue
        res["files"] += 1
        res["replaced" if e.get("was") else "added"] += 1
        if b is not None and sha(b) == e["sha256"]:
            res["diskOk"] += 1
        if got.get(rel) is not None and sha(got[rel]) == e["sha256"]:
            res["sourceOk"] += 1
        else:
            res["bad"].append("패치 원본과 다름 " + rel)
        if (m.get(rel) or {}).get("r41") == name and (m.get(rel) or {}).get("bytes") == e["bytes"]:
            res["manifestOk"] += 1
        else:
            res["bad"].append("MANIFEST r41 표식 / bytes 다름 " + rel)
        res["list"][rel] = {"sha256": e["sha256"], "bytes": e["bytes"], "was": (e.get("was") or {}).get("sha256")}
    for rel in U.get("files") or {}:
        if (pack.get(rel) or {}).get("patch") != name:
            res["bad"].append("패치 표에 있는데 pack41 에 없음 " + rel)
    for x in extra:
        res["bad"].append("패치 원본에 표 밖 항목 " + x)
    if res["files"] != len(U.get("files") or {}) or res["files"] != U.get("totalFiles"):
        res["bad"].append("장수 %d ≠ 패치 표 %s" % (res["files"], U.get("totalFiles")))
    R = M.get("r41") or {}
    res["manifest"] = {"art": R.get("art"), "bgm": R.get("bgm"), "totalFiles": R.get("totalFiles"), "patch": R.get("patch"), "fix": len(R.get("fix") or {}), "erase": len(R.get("erase") or {})}
    ev = os.path.join(HERE, "evidence")
    os.makedirs(ev, exist_ok=True)
    wjson(os.path.join(ev, "patch24_verify.json"), res)
    print("패치 %s %d장(교체 %d · 추가 %d) — 디스크 sha256 일치 %d · 패치 원본 일치 %d · MANIFEST 일치 %d / pack41 전체 %d개: 디스크 %d · MANIFEST %d%s" % (name, res["files"], res["replaced"], res["added"], res["diskOk"], res["sourceOk"], res["manifestOk"], res["packFiles"], res["packDiskOk"], res["packManifestOk"], "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for x in res["bad"][:20]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


# ───────────────────────── BGM ─────────────────────────
MP3_BR = {(1, 3): [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], (2, 3): [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}
MP3_SR = {1: [44100, 48000, 32000], 2: [22050, 24000, 16000], 25: [11025, 12000, 8000]}


def mp3_info(b):
    """첫 프레임 머리말 · Xing/Info 머리말에서 형식 · 길이를 읽는다(ID3v2 꼬리표는 건너뛴다). 꼬리표 글 프레임 이름도 돌려준다."""
    off = 0
    tags = []
    if b[:3] == b"ID3":
        size = (b[6] & 0x7F) << 21 | (b[7] & 0x7F) << 14 | (b[8] & 0x7F) << 7 | (b[9] & 0x7F)
        p, end = 10, 10 + size
        while p + 10 <= end and b[p:p + 4].strip(b"\0"):
            fid = b[p:p + 4].decode("latin-1")
            fsz = struct.unpack(">I", b[p + 4:p + 8])[0] if b[3] == 3 else ((b[p + 4] & 0x7F) << 21 | (b[p + 5] & 0x7F) << 14 | (b[p + 6] & 0x7F) << 7 | (b[p + 7] & 0x7F))
            if fsz <= 0 or p + 10 + fsz > end:
                break
            tags.append((fid, fsz))
            p += 10 + fsz
        off = end
    i = b.find(b"\xff", off)
    while i >= 0 and i + 4 < len(b):
        h = struct.unpack(">I", b[i:i + 4])[0]
        if (h >> 21) == 0x7FF and ((h >> 17) & 3) == 1 and ((h >> 12) & 15) not in (0, 15) and ((h >> 10) & 3) != 3:
            break
        i = b.find(b"\xff", i + 1)
    if i < 0:
        return None
    ver = {3: 1, 2: 2, 0: 25}[(h >> 19) & 3]
    br = MP3_BR[(1 if ver == 1 else 2, 3)][(h >> 12) & 15]
    sr = MP3_SR[ver][(h >> 10) & 3]
    ch = 1 if ((h >> 6) & 3) == 3 else 2
    spf = 1152 if ver == 1 else 576
    side = (17 if ch == 1 else 32) if ver == 1 else (9 if ch == 1 else 17)
    x = i + 4 + side
    frames = None
    vbr = False
    if b[x:x + 4] in (b"Xing", b"Info"):
        vbr = b[x:x + 4] == b"Xing"
        if struct.unpack(">I", b[x + 4:x + 8])[0] & 1:
            frames = struct.unpack(">I", b[x + 8:x + 12])[0]
    dur = frames * spf / sr if frames else (len(b) - i) * 8 / (br * 1000)
    return {"sampleRate": sr, "channels": ch, "kbps": round((len(b) - i) * 8 / dur / 1000) if dur else br, "vbr": vbr, "durationSec": round(dur, 2), "audioOffset": i, "id3": tags}


def read_bgm_source(src):
    """zip(풀지 않음) 또는 폴더 → {파일 이름: bytes}"""
    out = {}
    if os.path.isdir(src):
        for d, _, fs in os.walk(src):
            for f in fs:
                if f.lower().endswith(".zip"):
                    out.update(read_bgm_source(os.path.join(d, f)))
                elif f.lower().endswith(".mp3"):
                    out.setdefault(f, open(os.path.join(d, f), "rb").read())
        return out
    with zipfile.ZipFile(src) as z:
        for info in z.infolist():
            if info.is_dir() or info.file_size > 40 * 1024 * 1024:
                continue
            nm = info.filename
            if not (info.flag_bits & 0x800):
                try:
                    nm = nm.encode("cp437").decode("cp949")
                except Exception:
                    pass
            if nm.lower().endswith(".mp3"):
                out.setdefault(os.path.basename(nm), z.read(info))
    return out


def do_bgm(src, dry):
    got = read_bgm_source(src)
    m, pack = load_manifest(), load_pack()
    names = [r[0] for r in FULL_BGM]
    miss = [n for n in names if n not in got]
    extra = sorted(n for n in got if n not in names)
    print("BGM 원본 %d곡 · 표 %d곡 · 없음 %d · 표에 없는 곡 %d" % (len(got), len(names), len(miss), len(extra)))
    for n in miss:
        print("  ✗ 없음: " + n)
    for n in extra:
        print("  ? 표에 없는 곡(넣지 않음): " + n)
    if miss:
        sys.exit("곡이 모자란다 — 아무것도 쓰지 않았다")
    rows = []
    for name, f, stages, key, title in FULL_BGM:
        b = got[name]
        info = mp3_info(b)
        if not info:
            sys.exit("mp3 프레임을 못 찾음: " + name)
        rel = "assets/bgm/%s.mp3" % f
        print("  %-28s → %-34s %5.2fMB  %d Hz · %d ch · ~%d kbps%s · %.1f초 · 꼬리표 %s" % (name, rel, len(b) / 1e6, info["sampleRate"], info["channels"], info["kbps"], " VBR" if info["vbr"] else "", info["durationSec"], ",".join(t for t, _ in info["id3"]) or "없음"))
        rows.append((rel, b, {"format": "mp3_%dhz_%s_%dkbps" % (info["sampleRate"], "stereo" if info["channels"] == 2 else "mono", info["kbps"]), "bytes": len(b), "kind": "bgm", "loop": "full track (fullLoop — index.html R35_BGM full: true)",
                              "r41": "full track · source 신시 bgm.zip/" + name, "durationSec": info["durationSec"], "title": title, "stage": stages, "bgmKey": key}, name))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for rel, b, meta, name in rows:
        dst = os.path.join(ROOT, rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        wbytes(dst, b)
        m["files"][rel] = meta
        pack["files"][rel] = {"sha256": sha(b), "bytes": len(b), "src": name}
    # PHASE 4 합성 2곡(이미 디스크에 있다)도 같은 목록에 둔다
    if os.path.exists(META_BGM):
        for f, T in json.load(open(META_BGM, encoding="utf-8")).items():
            rel = "assets/bgm/%s.mp3" % f
            b = open(os.path.join(ROOT, rel.replace("/", os.sep)), "rb").read()
            m["files"][rel] = {"format": "mp3_32000hz_mono", "bytes": len(b), "kind": "bgm", "loop": "scheduled (sections in index.html R35_BGM)", "r41": "synth (tools/r41/bgm/bgm_r41.py)", "durationSec": T["dur"], "title": T["title"], "stage": T["stage"]}
            pack["files"][rel] = {"sha256": sha(b), "bytes": len(b)}
    commit(m, pack)
    print("넣음 %d곡 → MANIFEST files %d · pack41 %d" % (len(rows), len(m["files"]), len(pack["files"])))


# ───────────────────────── 파생 수치 ─────────────────────────
def do_derive():
    m, pack = load_manifest(), load_pack()
    F = m["files"]
    R = m.get("r41") if isinstance(m.get("r41"), dict) else {}
    mp = os.path.join(HERE, "measure41.json")
    if os.path.exists(mp):
        M = json.load(open(mp, encoding="utf-8"))
        R["poseDX"] = M["poseDX"]
        R["erase"] = M["erase"]
        R["fix"] = {k: [{"from": f["from"], "src": f["src"], "dst": f["dst"], "under": bool(f.get("under"))} for f in v] for k, v in M["fix"].items()}
        R["spec"] = {k: {"anchorX": v["anchorX"], "topY": v["topY"]} for k, v in M["spec"].items()}
        R["sync"] = {k: {q: v[q] for q in ("cycle", "half", "stance", "amp", "t", "names", "slidePx")} for k, v in M["sync"].items()}
        for k in list(R["erase"]) + list(R["fix"]) + [f["from"] for v in R["fix"].values() for f in v]:
            if k not in F:
                sys.exit("파생 수치가 가리키는 원화가 MANIFEST 에 없음: " + k)
    rig = json.load(open(os.path.join(HERE, "rig41.json"), encoding="utf-8"))
    G = {}
    for actor, H in rig["heroes"].items():
        prefix = H.get("files", actor)
        W = rig["weapons"][H["weapon"]]
        frames, src = {}, {}
        for pose, fr in H["frames"].items():
            e = F.get("assets/hero/%s_%s.webp" % (prefix, pose))
            if e is None:
                sys.exit("리그 자세의 원화가 MANIFEST 에 없음: %s %s" % (actor, pose))
            if fr is None:
                frames[pose] = None
                src[pose] = "hidden"
            elif fr[0] == "m":
                frames[pose] = [e["gx"], e["gy"], fr[1], fr[2]]
                src[pose] = "manifest"
            else:
                frames[pose] = list(fr)
                src[pose] = "hand"
        grips = set(tuple(F["assets/weapon/%s_t%d.webp" % (H["weapon"], t)]["grip"]) for t in (1, 2, 3))
        if len(grips) != 1:
            sys.exit("무기 3등급의 grip 이 서로 다름: " + H["weapon"])
        G[actor] = {"kind": H["kind"], "weapon": H["weapon"], "scale": W["scale"], "grip": list(grips.pop()), "muzzle": W["muzzle"], "single": W.get("single") or {}, "frames": frames, "src": src}
        n_m = sum(1 for v in src.values() if v == "manifest")
        print("총기 리그 %-18s 자세 %d — MANIFEST gx/gy 그대로 %d · 손 실측 %d · 숨김 %d" % (actor, len(frames), n_m, sum(1 for v in src.values() if v == "hand"), sum(1 for v in src.values() if v == "hidden")))
    R["gun"] = G
    m["r41"] = R
    commit(m, pack)
    print("MANIFEST r41: poseDX %d배우 · erase %d장 · fix %d장 · gun %d배우 · sync %s" % (len(R.get("poseDX") or {}), len(R.get("erase") or {}), len(R.get("fix") or {}), len(G), {k: v["slidePx"] for k, v in (R.get("sync") or {}).items()}))


# ───────────────────────── 검증 ─────────────────────────
def do_verify(args):
    pack = load_pack()["files"]
    m = load_manifest()["files"]
    art_src = next((a for a in args if os.path.isdir(a) and os.path.exists(os.path.join(a, "MANIFEST_R41_ULTIMATE.json"))), None)
    bgm_src = next((a for a in args if a.lower().endswith(".zip") or (os.path.isdir(a) and a != art_src)), None)
    bgm = read_bgm_source(bgm_src) if bgm_src else {}
    res = {"pack": PACK_NAME, "files": len(pack), "diskOk": 0, "manifestOk": 0, "sourceChecked": 0, "sourceOk": 0, "bad": []}
    for rel, e in pack.items():
        p = os.path.join(ROOT, rel.replace("/", os.sep))
        if not os.path.isfile(p):
            res["bad"].append("디스크에 없음 " + rel)
            continue
        b = open(p, "rb").read()
        if sha(b) == e["sha256"] and len(b) == e["bytes"]:
            res["diskOk"] += 1
        else:
            res["bad"].append("sha256 다름(디스크 ≠ pack41) " + rel)
        if rel in m and m[rel].get("bytes") == len(b):
            res["manifestOk"] += 1
        else:
            res["bad"].append("MANIFEST 항목 없음 / bytes 다름 " + rel)
        sb = None
        if art_src and not rel.startswith("assets/bgm/"):
            sp = os.path.join(art_src, rel.replace("/", os.sep))
            sb = open(sp, "rb").read() if os.path.isfile(sp) else b""
        elif bgm and e.get("src"):
            sb = bgm.get(e["src"], b"")
        if sb is not None:
            res["sourceChecked"] += 1
            if sha(sb) == e["sha256"]:
                res["sourceOk"] += 1
            else:
                res["bad"].append("원본과 다름 " + rel)
    res["art"] = sum(1 for k in pack if not k.startswith("assets/bgm/"))
    res["bgm"] = len(pack) - res["art"]
    res["retouched"] = sorted(k for k, e in pack.items() if e.get("retouch"))
    ev = os.path.join(HERE, "evidence")
    os.makedirs(ev, exist_ok=True)
    wjson(os.path.join(ev, "pack41_verify.json"), res)
    print("pack41 %d개(아트 %d · BGM %d) — 디스크 sha256 일치 %d · MANIFEST 일치 %d · 원본 대조 %d/%d%s" % (res["files"], res["art"], res["bgm"], res["diskOk"], res["manifestOk"], res["sourceOk"], res["sourceChecked"], "" if not res["bad"] else " · 문제 %d" % len(res["bad"])))
    for x in res["bad"][:20]:
        print("  ✗ " + x)
    return 1 if res["bad"] else 0


def do_list():
    pack = load_pack()["files"]
    by = {}
    for k in pack:
        by[k.split("/")[1]] = by.get(k.split("/")[1], 0) + 1
    print("pack41 %d개 — " % len(pack) + " · ".join("%s %d" % (k, by[k]) for k in sorted(by)))
    print("리터치 %d장: " % sum(1 for e in pack.values() if e.get("retouch")) + ", ".join(os.path.basename(k) for k, e in pack.items() if e.get("retouch")))
    for p in load_pack().get("patches") or []:
        print("패치 %s %d장 — 교체 %d: %s / 추가 %d: %s" % (p["name"], p["files"], p["replaced"], ", ".join(os.path.basename(k)[:-5] for k, e in pack.items() if e.get("patch") == p["name"] and e.get("was")), p["added"], ", ".join(os.path.basename(k)[:-5] for k, e in pack.items() if e.get("patch") == p["name"] and not e.get("was"))))


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--patch" in a:
        do_patch(a[a.index("--patch") + 1], "--dry" in a)
    elif "--verify-patch" in a:
        sys.exit(do_verify_patch(a[a.index("--verify-patch") + 1]))
    elif "--install" in a:
        do_install(a[a.index("--install") + 1], "--dry" in a)
    elif "--bgm" in a:
        do_bgm(a[a.index("--bgm") + 1], "--dry" in a)
    elif "--derive" in a:
        do_derive()
    elif "--verify" in a:
        sys.exit(do_verify([x for x in a if not x.startswith("--")]))
    else:
        do_list()
