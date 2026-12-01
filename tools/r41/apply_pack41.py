#!/usr/bin/env python3
"""R41 에셋 투입 도구 — R41 이 새로 넣는 파일(BGM 2곡 · 미술팀 R41 아트팩 예약 원화)을 shinsi-R41/assets 에 넣고
MANIFEST.json · tools/r41/pack41.json(목록 + sha256) · tools/r41/guard_allow41.json(guard38 승인 목록)을 함께 맞춘다.

게임은 예약 원화를 'MANIFEST 에 있을 때만' 읽는다(없으면 폴백 그림 · 요청 0건). 그래서 원화는 이 도구로 넣기만 하면 켜진다 — index.html 을 다시 만들 필요가 없다.

사용:
  python -I -X utf8 tools/r41/apply_pack41.py --list                       예약 경로 점검표(있음 / 없음 · 켜지는 묶음)
  python -I -X utf8 tools/r41/apply_pack41.py --bgm                        합성한 BGM 2곡 등록(shinsi-R41/assets/bgm 에 mp3 가 있어야 한다)
  python -I -X utf8 tools/r41/apply_pack41.py --art <폴더 또는 .zip> [--dry]  아트팩 투입(이름이 예약 표에 있는 파일만 · 규격 검사 · --dry = 검사만)

규격(R40 최종 아트팩과 같음): 주인공 · 조연 · 병종 512×512(발끝 y = 470) · 보스 / 중간보스 768×640(발끝 y = 600) · 배경 / 컷신 1920×1080 · 전부 WebP · 캐릭터는 투명 바탕 · 오른쪽을 본다.
zip 은 믿지 않는 자료로 다룬다: 풀지 않고 읽으며, 예약 표에 있는 파일 이름만 받는다(경로는 무시)."""
import hashlib
import io
import json
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
ROOT = os.path.join(REPO, "shinsi-R41")
MAN = os.path.join(ROOT, "assets", "MANIFEST.json")
PACK = os.path.join(HERE, "pack41.json")
ALLOW = os.path.join(HERE, "guard_allow41.json")
META_BGM = os.path.join(HERE, "bgm", "bgm_meta41.json")

RUN7 = ["run2", "run3", "run4", "run5", "run6", "run7", "run8"]
POSU = (["idle", "run", "atk2", "hit"], RUN7 + ["slide", "throw", "jumpshot"])
SSANG = (["idle", "run", "atk2", "hit"], RUN7 + ["pistol", "dual", "bomb", "spin", "step"])


def reserved():
    """예약 표: [dict(path, group, label, kind, pose, size, groundY, tone, need)] — need = 그 묶음이 켜지려면 꼭 있어야 하는 장"""
    L = []

    def add(path, group, label, kind, pose, size, need, groundY=None, tone=None, src=None):
        # src = 미술팀이 보내는 파일 이름(넣는 이름과 다를 때만)
        L.append(dict(path=path, group=group, label=label, kind=kind, pose=pose, size=size, need=need, groundY=groundY, tone=tone, src=src or os.path.basename(path)))

    for name, n, label in [("samgukyusa", 2, "ST.2 오프닝 《삼국유사》"), ("daeyaseong", 2, "ST.3 오프닝 642 대야성 · 고타소"), ("balhae_found", 1, "ST.4 오프닝 발해 건국"),
                           ("seohui", 2, "ST.6 오프닝 서희의 담판"), ("imjin_despair", 3, "ST.7 1막 뒤 절망 3컷(파천 · 방화 · 만행)"), ("yisunsin", 3, "ST.7 엔딩 이순신 3컷")]:
        for i in range(1, n + 1):
            add("assets/cine/r41_%s_%02d.webp" % (name, i), "cine:" + name, label, "cine", "%02d" % i, "1920x1080", False)
    for f, label in [("st05_bg_gochang", "ST.5 2막 고창 배경"), ("st07_bg_pyongyang", "ST.7 2막 평양성 배경"), ("st08_bg_jeongjok", "ST.8 2부 병인양요(정족산성) 배경"), ("st08_bg_gwangseongbo", "ST.8 2부 신미양요(광성보) 배경")]:
        add("assets/bg/%s.webp" % f, "bg:" + f, label, "bg", f.split("_bg_")[1], "1920x1080", True)
    for p in ["idle", "slash", "hit", "walk"]:
        add("assets/boss/st05_mid_aesul_%s.webp" % p, "aesul", "ST.5 2막 후백제 장수 애술", "boss", p, "768x640", p != "walk", 600, "boss_dark")
    for p in ["idle", "walk", "atk", "fall"]:
        add("assets/mob/st07_ming_ally_%s.webp" % p, "ming", "ST.7 2막 명 원군(아군)", "mob", p, "512x512", True, 470, "low_sat_dark_12pct")
    for ab in "ab":
        for p in ["run2", "atk"]:
            add("assets/mob/st08_nongmin_%s_%s.webp" % (ab, p), "nongmin_" + ab, "ST.9 우금치 농민군 %s 새 자세" % ab.upper(), "mob", p, "512x512", False, 470, "low_sat_dark_12pct")
    for prefix, label, (need, opt) in [("st08_yangheonsu", "ST.8 2부 포수 양헌수", POSU), ("st09_eojaeyeon", "ST.8 2부 포수 어재연", POSU), ("st10_hongbeomdo", "ST.10 포수 홍범도", POSU), ("st11_kimwonbong", "ST.11 쌍권총 김원봉", SSANG)]:
        for p in need + opt:
            if prefix == "st09_eojaeyeon" and p == "idle":
                # R40 조연 어재연의 idle 과 이름이 같다 → 주인공용은 _h_idle 로 넣는다(R40 아트팩 값 보존). 보내는 이름은 그대로 st09_eojaeyeon_idle.webp
                add("assets/hero/st09_eojaeyeon_h_idle.webp", "hero:" + prefix, label, "hero", p, "512x512", True, 470, "hero_vivid", src="st09_eojaeyeon_idle.webp")
                continue
            add("assets/hero/%s_%s.webp" % (prefix, p), "hero:" + prefix, label, "hero", p, "512x512", p in need, 470, "hero_vivid")
    return L


def sha(b):
    return hashlib.sha256(b).hexdigest()


def load_manifest():
    return json.loads(open(MAN, "rb").read().decode("utf-8"))


def save_manifest(m):
    # 원본과 같은 모양: indent 1 · CRLF · 끝 줄바꿈 없음
    open(MAN, "wb").write(json.dumps(m, ensure_ascii=False, indent=1).replace("\n", "\r\n").encode("utf-8"))


def load_pack():
    return json.load(open(PACK, encoding="utf-8")) if os.path.exists(PACK) else {"pack": "R41", "count": 0, "files": {}}


def commit(m, pack, why):
    pack["count"] = len(pack["files"])
    pack["files"] = dict(sorted(pack["files"].items()))
    json.dump(pack, open(PACK, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    n_bgm = sum(1 for k in pack["files"] if k.startswith("assets/bgm/"))
    m["r41"] = {"note": "R41 AAA — 스테이지 전용 BGM + 미술팀 R41 아트팩(예약 원화). 목록 = tools/r41/pack41.json", "pack": pack["pack"], "bgm": n_bgm, "art": len(pack["files"]) - n_bgm, "totalFiles": len(m["files"])}
    save_manifest(m)
    allow = {
        "note": "R41 마스터 오더로 명시 승인된 추가만 통과시킨다: PHASE 4 의 스테이지 전용 BGM 2곡 + 미술팀 R41 아트팩의 예약 원화(tools/r41/apply_pack41.py 가 넣은 것). 그 밖의 보존 구간 · 에셋 · 상수는 shinsi-R40 과 그대로 비교한다.",
        "manifest": {"removed": [], "pack": "tools/r41/pack41.json", "why": why},
    }
    json.dump(allow, open(ALLOW, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)


def do_bgm():
    meta = json.load(open(META_BGM, encoding="utf-8"))
    m, pack = load_manifest(), load_pack()
    for f, T in meta.items():
        rel = "assets/bgm/%s.mp3" % f
        p = os.path.join(ROOT, rel.replace("/", os.sep))
        if not os.path.exists(p):
            sys.exit("없음: " + rel + " — 먼저 tools/r41/bgm/bgm_r41.py 로 굽는다")
        b = open(p, "rb").read()
        m["files"][rel] = {"format": "mp3_32000hz_mono", "bytes": len(b), "kind": "bgm", "loop": "scheduled (sections in index.html R35_BGM)", "r41": "synth (tools/r41/bgm/bgm_r41.py)", "durationSec": T["dur"], "title": T["title"], "stage": T["stage"]}
        pack["files"][rel] = {"sha256": sha(b), "bytes": len(b)}
        print("BGM  %s  %dKB  「%s」 스테이지(내부 id) %d" % (rel, len(b) // 1024, T["title"], T["stage"]))
    commit(m, pack, "PHASE 4: 스테이지 전용 BGM(st05_wanggeon · st09_bluebird) + R41 아트팩 예약 원화")
    print("MANIFEST files %d · pack41 %d" % (len(m["files"]), len(pack["files"])))


def read_source(src):
    """폴더 또는 zip → {파일 이름(소문자): bytes}. zip 은 풀지 않는다."""
    out = {}
    if os.path.isdir(src):
        for d, _, fs in os.walk(src):
            for f in fs:
                out.setdefault(f.lower(), open(os.path.join(d, f), "rb").read())
    else:
        with zipfile.ZipFile(src) as z:
            for info in z.infolist():
                if info.is_dir() or info.file_size > 30 * 1024 * 1024:
                    continue
                out.setdefault(os.path.basename(info.filename).lower(), z.read(info))
    return out


def inspect(b, R):
    """규격 검사 → (meta, 문제 목록)"""
    from PIL import Image
    probs = []
    im = Image.open(io.BytesIO(b))
    if im.format != "WEBP":
        probs.append("WebP 아님(%s)" % im.format)
    size = "%dx%d" % im.size
    if size != R["size"]:
        probs.append("크기 %s ≠ %s" % (size, R["size"]))
    meta = {"size": size, "bytes": len(b), "kind": R["kind"], "pose": R["pose"]}
    if R["kind"] in ("hero", "mob", "boss"):
        rgba = im.convert("RGBA")
        a = rgba.getchannel("A")
        if a.getextrema()[0] > 8:
            probs.append("투명 바탕이 아님")
        box = a.point(lambda v: 255 if v > 24 else 0).getbbox()
        bottom = box[3] - 1 if box else None
        meta.update({"alpha": True, "groundY": R["groundY"], "bottomOpaqueY": bottom, "facing": "right", "tone": R["tone"]})
        if bottom is None:
            probs.append("빈 그림")
        elif abs(bottom - (R["groundY"] - 1)) > 6:
            probs.append("발끝 y %d ≠ %d(±6)" % (bottom, R["groundY"] - 1))
    if R["kind"] == "bg":
        meta["horizonY"] = 670
    meta["r41"] = "R41-Art-All-In-One"
    return meta, probs


def do_list(present=None):
    m = load_manifest()
    files = m["files"] if present is None else present
    L = reserved()
    groups = {}
    for R in L:
        groups.setdefault(R["group"], []).append(R)
    have = 0
    print("예약 경로 %d장 — ● 있음 · ○ 없음 · [필수] = 그 묶음이 켜지려면 꼭 있어야 하는 장" % len(L))
    for g, rows in groups.items():
        need = [R for R in rows if R["need"]]
        ok_need = all(R["path"] in files for R in need)
        n_have = sum(1 for R in rows if R["path"] in files)
        have += n_have
        on = (ok_need and n_have > 0) if need else n_have > 0
        print("\n[%s] %s — %d/%d · %s" % (g, rows[0]["label"], n_have, len(rows), "켜짐" if on else "폴백(코드 그림 · 임시 원화)"))
        for R in rows:
            print("   %s %s%s%s" % ("●" if R["path"] in files else "○", R["path"], "  [필수]" if R["need"] else "", "  ← 보내는 이름 " + R["src"] if R["src"] != os.path.basename(R["path"]) else ""))
    print("\n합계 %d/%d" % (have, len(L)))
    return have


def do_art(src, dry):
    table = {R["src"].lower(): R for R in reserved()}
    table.update({os.path.basename(R["path"]).lower(): R for R in reserved() if os.path.basename(R["path"]).lower() not in table})
    got = read_source(src)
    m, pack = load_manifest(), load_pack()
    ok, bad, unknown = [], [], sorted(k for k in got if k not in table and k.lower().endswith((".webp", ".png", ".jpg", ".jpeg")))
    for name, R in table.items():
        if name not in got:
            continue
        b = got[name]
        meta, probs = inspect(b, R)
        if probs:
            bad.append((R["path"], probs))
            continue
        ok.append((R, b, meta))
    print("받은 파일 %d · 예약 표와 이름이 맞는 것 %d · 규격 통과 %d · 규격 문제 %d · 표에 없는 그림 %d" % (len(got), len(ok) + len(bad), len(ok), len(bad), len(unknown)))
    for p, probs in bad:
        print("  ✗ %s — %s" % (p, " · ".join(probs)))
    for u in unknown[:30]:
        print("  ? 예약 표에 없는 이름: %s" % u)
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
    else:
        for R, b, meta in ok:
            dst = os.path.join(ROOT, R["path"].replace("/", os.sep))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, "wb").write(b)
            m["files"][R["path"]] = meta
            pack["files"][R["path"]] = {"sha256": sha(b), "bytes": len(b), "size": meta["size"]}
        commit(m, pack, "PHASE 4: 스테이지 전용 BGM(st05_wanggeon · st09_bluebird) + R41 아트팩 예약 원화")
        print("넣음 %d장 → MANIFEST files %d · pack41 %d" % (len(ok), len(m["files"]), len(pack["files"])))
    print()
    do_list(None if not dry else dict(m["files"], **{R["path"]: 1 for R, _, _ in ok}))
    return 1 if bad else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--bgm" in a:
        do_bgm()
    elif "--art" in a:
        sys.exit(do_art(a[a.index("--art") + 1], "--dry" in a))
    else:
        do_list()
