#!/usr/bin/env python3
"""R41 P5-O — 골드마스터 영웅 원화 통합(hero_fixed 280 → FINAL_36 → GAIT_24 순서 덮어쓰기) · 잔존 파편 14장 소거 · 김원봉 run / run5 키 보정 · WebP 재최적화.

사용:
  python -I -X utf8 tools/r41/apply_o41.py [--dry]     원본 3개(%USERPROFILE%\\Downloads) 검증 → 이관 → MANIFEST · pack41 갱신
  (그다음) measure41.py shinsi-R41 → apply_pack41.py --derive → apply_o41.py --post(대조영 run* poseDX 0 재고정 · 김원봉 muz41 확인)
  python -I -X utf8 tools/r41/apply_o41.py --verify    디스크 = pack41 = MANIFEST · 파편 0 · 김원봉 키 / 발끝 / 몸통 · 용량 → tools/r41/evidence/o_verify.json

원칙
- zip 안의 hero/* 만 읽는다(미리보기 preview_*.jpg 는 읽지 않는다 · 원본 zip 은 저장소에 넣지 않는다).
- hero_fixed(280)는 기존 원화를 무손실로 다시 구운 것 — 픽셀이 지금 원화와 같으면(알파 차 8 이하 · 색 평균 차 1.5 미만) 지금 바이트를 그대로 둔다.
  바뀐 그림(작은 먹 티끌 정리 · 달리기 재정렬)은 Pillow WebP quality 86 · method 6 · 알파 무손실로 다시 굽는다. PNG 는 PNG 그대로(원본 바이트).
- FINAL_36 · GAIT_24 는 미술팀 납품 바이트 그대로(김원봉 run / run5 만 보정 후 q86).
- 파편 14장: 알파 > 0 의 8-연결 덩어리 중 가장 큰 것(본체)만 남기고, 떨어진 덩어리 가운데 긴 변 35px 이상을 투명으로.
- 김원봉 run(×1.11) · run5(×1.04): 비율 유지 확대(프리멀티 알파 LANCZOS) · 발끝(알파 > 24) 469 · 몸통 가운데 = run2 ~ run4 평균(가슴 상자 정합) · 가장자리 2px 여백(잘림 0).
- 김원봉 새 원화는 권총이 그림에 그려져 있다 → 분리 총기 리그는 숨기고(rig41 null) 자세마다 그림 총구(muz41)를 MANIFEST 에 적는다.
- pack41: 바뀐 파일 = patch R41-P5O-HeroGM · was(바로 앞 sha256 · 뿌리 묶음) · prev(앞 항목 통째) · R40 원화 자리는 retouch(R40 sha256)."""
import hashlib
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

ROOT, REPO, R40 = AP.ROOT, AP.REPO, AP.R40
NAME = "R41-P5O-HeroGM"
DL = os.path.join(os.path.expanduser("~"), "Downloads")
ZIPS = [("hero_fixed.zip", 280), ("SHINSI_R41_ART_HERO_FINAL_36.zip", 36), ("SHINSI_R41_ART_HERO_GAIT_24.zip", 24)]
FRAG = ["st05_hero_atk2.webp", "st08_hero_atk2.webp", "st08_yangheonsu_atk2.webp", "st09_hero_idle.webp", "st09_hero_atk2.webp", "st09_hero_hit.webp",
        "st09_hero_run2.webp", "st09_hero_run3.webp", "st09_hero_run4.webp", "st09_hero_run6.webp", "st09_hero_run7.webp", "st09_hero_run8.webp",
        "st10_hongbeomdo_atk1.webp", "st10_hongbeomdo_atk2.webp"]
FRAG_MIN = 35
KWB = "st11_kimwonbong_"
KWB_SCALE = {"run": 1.11, "run5": 1.04}
KWB_BOX = (200, 300, 130, 250)  # run3 가슴 상자(x0, x1, y0, y1)
KWB_TORSO = 245                 # run2 ~ run4 몸통 가운데 평균(오너 실측) — 정합 기준
Q = dict(quality=86, method=6, alpha_quality=100)
# 김원봉 그림 총구(원본 512 px · [앞 총, 뒤 총]) — 확대 판독 + 총 방향 끝 화소 보정(scratch muz.py)
MUZ41 = {
    "idle": [[434, 307], [254, 342]], "atk_prep": [[409, 83], [425, 307]], "atk1": [[492, 92], [265, 345]], "atk2": [[452, 86], [426, 308]],
    "atk3": [[466, 116], [473, 135]], "atk4_heavy": [[478, 111], [440, 307]], "atk5_fin": [[464, 117], [441, 131]], "air_atk": [[464, 232], [415, 264]],
    "ult_cast": [[463, 68], [84, 33]], "hit": [[452, 223], [403, 250]], "slide": [[475, 210], [408, 230]], "crossfire": [[471, 90], [77, 207]],
}
DIR41 = {"ult_cast": [1, -1], "crossfire": [1, -1]}
# 분리 총기 'm' 리그(달리기 = 총을 허리띠 앞에 가로로 멘다 · MANIFEST gx / gy): GAIT_24 새 달리기 16장 = 허리띠 / 허리끈 가운데 16px 격자 판독
GRIP_NEW = {
    "st08_yangheonsu": {"run": [232, 241], "run2": [231, 233], "run3": [260, 221], "run4": [240, 224], "run5": [226, 246], "run6": [235, 233], "run7": [244, 215], "run8": [228, 231]},
    "st09_eojaeyeon": {"run": [235, 250], "run2": [232, 245], "run3": [244, 236], "run4": [230, 228], "run5": [238, 240], "run6": [236, 246], "run7": [243, 233], "run8": [225, 228]},
}
# hero_fixed 가 통째로 옮긴 달리기(알파 마스크 XOR 정합 · 잔차 ≤ 1.4% = 순수 이동) — 쥔 자리도 같은 양만큼 옮긴다
#  홍범도 = MANIFEST gx / gy · 대사냥꾼 / 해모수 / 척준경 = R40 코드 리그(R27_HUNTER_FRAMES · R26_HM_FRAMES · R26_CJG_FRAMES — r41_mod_p5o.js 가 실행 때 더한다)
RUN_SHIFT = {
    "st10_hongbeomdo": {"run": [-6, 0], "run2": [-2, 0], "run3": [-4, -2], "run4": [-6, 8], "run5": [-4, 0], "run6": [-2, 0], "run7": [-3, -2], "run8": [-5, 8]},
    "era1_hunter": {"run": [5, 0], "run2": [-1, 0], "run3": [-16, 0], "run4": [-7, 0], "run5": [1, 0], "run6": [-3, 0], "run7": [-4, 0], "run8": [-6, 0]},
    "era2_hero": {"run": [4, 0], "run2": [-1, 0], "run3": [-6, 0], "run4": [1, 0], "run5": [4, 0], "run6": [1, 0], "run7": [-4, 0], "run8": [-1, 0]},
    "era4_hero": {"run": [2, 0], "run2": [-2, 0], "run3": [-13, 0], "run4": [0, 0], "run5": [1, 0], "run6": [3, 0], "run7": [-3, 0], "run8": [0, 0]},
}
EV = os.path.join(HERE, "evidence")


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rgba(b):
    from PIL import Image
    return Image.open(io.BytesIO(b)).convert("RGBA")


def enc(im, fmt):
    buf = io.BytesIO()
    if fmt == "webp":
        im.save(buf, "WEBP", **Q)
    else:
        im.save(buf, "PNG", optimize=True)
    return buf.getvalue()


def same_pixels(b1, b2):
    import numpy as np
    A = np.asarray(rgba(b1)).astype(np.int16)
    B = np.asarray(rgba(b2)).astype(np.int16)
    if A.shape != B.shape:
        return False
    da = np.abs(A[..., 3] - B[..., 3])
    vis = (A[..., 3] > 32) & (B[..., 3] > 32)
    rm = float(np.abs(A[..., :3] - B[..., :3]).max(-1)[vis].mean()) if vis.any() else 0.0
    return int((da > 8).sum()) == 0 and rm < 1.5


def bottom(im, t=24):
    return im.getchannel("A").point(lambda v: 255 if v > t else 0).getbbox()


def defrag(im):
    """본체(가장 큰 8-연결 덩어리)만 남기고 떨어진 덩어리 중 긴 변 ≥ FRAG_MIN 을 투명으로"""
    import numpy as np
    from PIL import Image
    from scipy import ndimage
    a = np.asarray(im).copy()
    m = a[..., 3] > 0
    lab, k = ndimage.label(m, structure=np.ones((3, 3)))
    sizes = ndimage.sum(m, lab, range(1, k + 1))
    main = int(np.argmax(sizes)) + 1
    objs = ndimage.find_objects(lab)
    drop = []
    for i in range(1, k + 1):
        if i == main:
            continue
        sl = objs[i - 1]
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if max(h, w) >= FRAG_MIN:
            a[lab == i, 3] = 0
            drop.append([int(sl[1].start), int(sl[0].start), int(sl[1].stop), int(sl[0].stop), int(sizes[i - 1])])
    return Image.fromarray(a), drop


def _match(ref, im):
    import numpy as np
    x0, x1, y0, y1 = KWB_BOX
    R = ref[y0:y1, x0:x1]

    def err(dx, dy):
        if y0 + dy < 0 or x0 + dx < 0 or y1 + dy > 512 or x1 + dx > 512:
            return None
        C = im[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
        w = (R[..., 3] > 40) | (C[..., 3] > 40)
        return np.abs(C[..., :3] - R[..., :3]).sum(2)[w].mean() + np.abs(C[..., 3] - R[..., 3])[w].mean()
    best = None
    for dy in range(-40, 41, 2):
        for dx in range(-80, 81, 2):
            e = err(dx, dy)
            if e is not None and (best is None or e < best[0]):
                best = (e, dx, dy)
    _, bx, by = best
    for dy in range(by - 2, by + 3):
        for dx in range(bx - 2, bx + 3):
            e = err(dx, dy)
            if e is not None and e < best[0]:
                best = (e, dx, dy)
    return best[1]


def kwb_fix(files):
    """files: 이름 → 바이트(김원봉 8장). run / run5 를 키 보정 · 발끝 469 · 몸통 정렬한 PIL 이미지와 기록을 돌려준다"""
    import numpy as np
    from PIL import Image
    arr = lambda im: np.asarray(im).astype(np.float32)
    ref = arr(rgba(files[KWB + "run3.webp"]))
    tdx = {p: _match(ref, arr(rgba(files[KWB + p + ".webp"]))) for p in ("run2", "run3", "run4")}
    target = sum(tdx.values()) / 3.0  # run3 기준 상대값(= 몸통 245 선)
    out, rec = {}, {}
    for p, s in KWB_SCALE.items():
        im = rgba(files[KWB + p + ".webp"])
        bb = im.getchannel("A").getbbox()
        crop = im.crop(bb).convert("RGBa")
        sc = crop.resize((round(crop.size[0] * s), round(crop.size[1] * s)), Image.LANCZOS).convert("RGBA")
        sb = bottom(sc)
        y = 469 - (sb[3] - 1)
        x = round((bb[0] + bb[2]) / 2 - sc.size[0] / 2)
        c = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        c.paste(sc, (x, y))
        dx = _match(ref, arr(c))
        x2 = max(2, min(x - round(dx - target), 510 - sc.size[0]))
        f = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        f.paste(sc, (x2, y))
        fb = bottom(f)
        rec[p] = {"scale": s, "h0": bottom(im)[3] - bottom(im)[1], "h": fb[3] - fb[1], "bottomOpaqueY": fb[3] - 1, "bbox": list(f.getchannel("A").getbbox()),
                  "torsoX": round(KWB_TORSO + _match(ref, arr(f)) - target, 1), "dx": x2 - x}
        out[KWB + p + ".webp"] = f
    rec["torsoRef"] = {"run2_4": KWB_TORSO, "rel": tdx}
    return out, rec


def read_zip(path, want):
    z = zipfile.ZipFile(path)
    F = {}
    for n in z.namelist():
        if n.endswith("/"):
            continue
        if not n.startswith("hero/") or "/" in n[5:]:
            continue  # 미리보기 · 그 밖의 파일은 읽지 않는다
        F[n[5:]] = z.read(n)
    if len(F) != want:
        raise SystemExit("%s: hero/* %d개(기대 %d)" % (os.path.basename(path), len(F), want))
    return F, sha(open(path, "rb").read())


def install(dry):
    hero = os.path.join(ROOT, "assets", "hero")
    cur = {n: AP.rbytes(os.path.join(hero, n)) for n in os.listdir(hero)}
    src, zsha = [], {}
    for zn, want in ZIPS:
        F, h = read_zip(os.path.join(DL, zn), want)
        bad = [n for n in F if n not in cur]
        if bad:
            raise SystemExit("%s: 새 이름(지금 원화에 없음) %s" % (zn, bad[:5]))
        src.append((zn, F))
        zsha[zn] = h
    # 1 → 2 → 3 덮어쓰기: 이름 → (원본 zip, 바이트)
    stage = {}
    for zn, F in src:
        for n, b in F.items():
            stage[n] = (zn, b)
    out, log = {}, {"keep": [], "z1": [], "z2": [], "z3": [], "frag": {}, "kwb": None}
    z1 = ZIPS[0][0]
    for n, (zn, b) in sorted(stage.items()):
        ext = n.rsplit(".", 1)[1]
        if zn == z1 and n not in FRAG:
            if same_pixels(cur[n], b):
                log["keep"].append(n)
                continue
            out[n] = b if ext == "png" else enc(rgba(b), "webp")
            log["z1"].append(n)
        elif zn == z1:
            im, drop = defrag(rgba(b))
            out[n] = enc(im, "webp")
            log["frag"][n] = drop
        else:
            out[n] = b
            log["z2" if zn == ZIPS[1][0] else "z3"].append(n)
    missing = [n for n in FRAG if n not in log["frag"]]
    if missing:
        raise SystemExit("파편 소거 대상이 hero_fixed 차례가 아님: %s" % missing)
    kf, krec = kwb_fix({KWB + p + ".webp": stage[KWB + p + ".webp"][1] for p in ("run", "run2", "run3", "run4", "run5")})
    for n, im in kf.items():
        out[n] = enc(im, "webp")
    log["kwb"] = krec
    changed = {n: b for n, b in out.items() if b != cur[n]}
    tot0 = sum(len(b) for b in cur.values())
    tot1 = tot0 + sum(len(b) - len(cur[n]) for n, b in changed.items())
    print("이관: hero %d장 중 바뀜 %d(hero_fixed %d · 파편 %d · FINAL_36 %d · GAIT_24 %d) · 픽셀 같음 → 그대로 %d" % (len(cur), len(changed), len(log["z1"]), len(log["frag"]), len(log["z2"]), len(log["z3"]), len(log["keep"])))
    print("김원봉:", json.dumps(krec, ensure_ascii=False))
    print("용량 assets/hero: %.2f MB → %.2f MB" % (tot0 / 1048576, tot1 / 1048576))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    m, pack = AP.load_manifest(), AP.load_pack()
    r40man = AP.r40_files()
    for n, b in sorted(changed.items()):
        k = "assets/hero/" + n
        AP.wbytes(os.path.join(hero, n), b)
        prev = pack["files"].get(k)
        if prev:
            root = (prev.get("was") or {}).get("pack") or prev.get("patch") or AP.PACK_NAME
            ret = prev.get("retouch")
        else:
            root = "R40-Final-Master-220"
            rp = os.path.join(R40, "assets", "hero", n)
            if k not in r40man or not os.path.isfile(rp):
                raise SystemExit("pack41 에도 R40 에도 없는 원화: " + k)
            rb40 = AP.rbytes(rp)
            if rb40 != cur[n]:
                raise SystemExit("R41 원화 ≠ R40(pack41 밖인데): " + k)
            ret = {"was": sha(rb40), "wasBytes": len(rb40)}
        zn = next((z for z, F in src[::-1] if n in F), z1)
        e = {"sha256": sha(b), "bytes": len(b), "size": "512x512", "patch": NAME, "was": {"sha256": sha(cur[n]), "bytes": len(cur[n]), "pack": root},
             "src": zn + ("" if n not in log["frag"] and n not in kf else " + P5-O " + ("파편 소거" if n in log["frag"] else "키 보정"))}
        if ret:
            e["retouch"] = ret
        if prev:
            e["prev"] = prev
        pack["files"][k] = e
        me = m["files"][k]
        me["bytes"] = len(b)
        me["r41"] = NAME
        me.pop("alignN", None)
        bb = bottom(rgba(b))
        if bb and "bottomOpaqueY" in me:
            me["bottomOpaqueY"] = bb[3] - 1
    # 김원봉: 그림 총(분리 총기 리그 숨김) · 자세별 그림 총구
    for p, mz in MUZ41.items():
        me = m["files"]["assets/hero/%s%s.webp" % (KWB, p)]
        me["muz41"] = mz
        me["dir41"] = DIR41.get(p, [1, 1])
        me["weaponless"] = False
        me["gunDrawn"] = True
    pack["patches"] = [p for p in pack.get("patches") or [] if p.get("name") != NAME] + [{
        "name": NAME, "files": len(changed), "replaced": len(changed), "added": 0, "order": [z for z, _ in ZIPS], "sha256": zsha,
        "keptSamePixels": len(log["keep"]), "frag": {n: v for n, v in log["frag"].items()}, "kwb": krec, "webp": Q,
        "note": "hero_fixed 280 → FINAL_36 → GAIT_24 덮어쓰기 · 파편 14장 소거 · 김원봉 run / run5 키 보정 · 바뀐 WebP q86 m6 · PNG 그대로"}]
    pack["files"] = dict(sorted(pack["files"].items()))
    AP.wjson(AP.PACK, pack)
    AP.save_manifest(m)
    os.makedirs(EV, exist_ok=True)
    AP.wjson(os.path.join(EV, "o_install.json"), {"name": NAME, "changed": sorted(changed), "log": log, "bytesBefore": tot0, "bytesAfter": tot1})
    print("완료: %d장 · MANIFEST · pack41 갱신 → 다음: measure41.py shinsi-R41 → apply_pack41.py --derive → apply_o41.py --post" % len(changed))


def grip():
    """--derive 앞: 분리 총기 'm' 리그가 읽는 MANIFEST gx / gy 를 새 그림에 맞춘다(여러 번 돌려도 같다 — gxP5O 에 옛 값)"""
    m = AP.load_manifest()
    F = m["files"]
    n = 0
    for h, T in GRIP_NEW.items():
        for p, (x, y) in T.items():
            e = F["assets/hero/%s_%s.webp" % (h, p)]
            e.setdefault("gxP5O", [e["gx"], e["gy"]])
            e["gx"], e["gy"] = x, y
            n += 1
    for p, (dx, dy) in RUN_SHIFT["st10_hongbeomdo"].items():
        e = F["assets/hero/st10_hongbeomdo_%s.webp" % p]
        e.setdefault("gxP5O", [e["gx"], e["gy"]])
        e["gx"], e["gy"] = e["gxP5O"][0] + dx, e["gxP5O"][1] + dy
        n += 1
    AP.save_manifest(m)
    print("grip: MANIFEST gx / gy %d장(양헌수 · 어재연 새 달리기 판독 16 · 홍범도 이동 8)" % n)


def post():
    """--derive 뒤: P5-N 규칙(대조영 run* poseDX 0 — 엔진도 0 으로 둔다) 재고정 · guard 목록 재작성"""
    m, pack = AP.load_manifest(), AP.load_pack()
    R = m["r41"]
    for p in ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"]:
        R["poseDX"].setdefault("st04_hero", {})[p] = 0
    # MANIFEST r41Was = 이 자리의 앞 표식(옛 장부를 세는 QA 용 · R40 원화 자리는 null)
    for k, e in pack["files"].items():
        if e.get("patch") == NAME:
            pv = e.get("prev")
            m["files"][k]["r41Was"] = (pv.get("patch") or AP.PACK_NAME) if pv else None
    R["p5o"] = {"name": NAME, "files": sum(1 for e in pack["files"].values() if e.get("patch") == NAME), "kwbGunDrawn": sorted(MUZ41), "note": "골드마스터 영웅 원화 통합 — 김원봉 권총은 그림에 그려짐(분리 총기 숨김 · muz41)"}
    AP.commit(m, pack)
    print("post: st04 run* poseDX 0 · r41.p5o · commit(guard_allow41) 완료 — poseDX st11_kimwonbong =", R["poseDX"].get("st11_kimwonbong"))


def verify():
    import numpy as np
    from scipy import ndimage
    m, pack = AP.load_manifest(), AP.load_pack()
    res = {"name": NAME, "files": 0, "diskOk": 0, "manifestOk": 0, "bad": []}
    for k, e in pack["files"].items():
        if e.get("patch") != NAME:
            continue
        res["files"] += 1
        b = AP.rbytes(os.path.join(ROOT, k.replace("/", os.sep)))
        if sha(b) == e["sha256"] and len(b) == e["bytes"]:
            res["diskOk"] += 1
        else:
            res["bad"].append("디스크 ≠ pack41 " + k)
        if m["files"].get(k, {}).get("bytes") == len(b) and m["files"][k].get("r41") == NAME:
            res["manifestOk"] += 1
        else:
            res["bad"].append("MANIFEST " + k)
        if not k.endswith(".png") and b[8:12] != b"WEBP":
            res["bad"].append("WebP 아님 " + k)
        if k.endswith(".png") and b[:4] != b"\x89PNG":
            res["bad"].append("PNG 아님 " + k)
    hero = os.path.join(ROOT, "assets", "hero")
    fr = {}
    for n in FRAG:
        a = np.asarray(rgba(AP.rbytes(os.path.join(hero, n))))[..., 3] > 0
        lab, k = ndimage.label(a, structure=np.ones((3, 3)))
        objs = ndimage.find_objects(lab)
        sizes = ndimage.sum(a, lab, range(1, k + 1))
        main = int(np.argmax(sizes))
        big = [i for i, sl in enumerate(objs) if i != main and max(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) >= FRAG_MIN]
        fr[n] = len(big)
        if big:
            res["bad"].append("파편 남음 %s %d" % (n, len(big)))
    res["fragLeft"] = fr
    kw = {}
    for p in ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"]:
        im = rgba(AP.rbytes(os.path.join(hero, KWB + p + ".webp")))
        bb, b0 = bottom(im), im.getchannel("A").getbbox()
        kw[p] = {"h": bb[3] - bb[1], "bottomOpaqueY": bb[3] - 1, "bbox": list(b0)}
    res["kwbRun"] = kw
    for p in KWB_SCALE:
        if not (405 <= kw[p]["h"] <= 412) or kw[p]["bottomOpaqueY"] != 469 or kw[p]["bbox"][0] < 1 or kw[p]["bbox"][2] > 511:
            res["bad"].append("김원봉 %s 키 / 발끝 / 잘림 %s" % (p, kw[p]))
    G = (m["r41"].get("gun") or {}).get("st11_kimwonbong", {})
    hid = [p for p, v in (G.get("frames") or {}).items() if v is None]
    res["kwbRigHidden"] = len(hid)
    if len(hid) != len(G.get("frames") or {}):
        res["bad"].append("김원봉 분리 총기 리그가 남은 자세 %s" % [p for p in G.get("frames", {}) if p not in hid])
    for p in MUZ41:
        if m["files"]["assets/hero/%s%s.webp" % (KWB, p)].get("muz41") != MUZ41[p]:
            res["bad"].append("muz41 " + p)
    if any(v for p, v in m["r41"]["poseDX"]["st04_hero"].items() if p.startswith("run")):
        res["bad"].append("st04 run poseDX ≠ 0")
    tot = sum(os.path.getsize(os.path.join(hero, n)) for n in os.listdir(hero))
    res["heroBytes"] = tot
    res["heroMB"] = round(tot / 1048576, 2)
    res["heroFiles"] = len(os.listdir(hero))
    if tot > 21.99 * 1048576:  # 오너 목표 = 31.6MB → 18 ~ 21MB대 이하(q86 m6 지정값 그대로 구운 결과가 그보다 가벼우면 그대로 둔다)
        res["bad"].append("assets/hero 용량 %.2f MB(21MB대 초과)" % (tot / 1048576))
    res["ok"] = not res["bad"] and res["files"] > 0 and res["diskOk"] == res["files"] == res["manifestOk"]
    os.makedirs(EV, exist_ok=True)
    AP.wjson(os.path.join(EV, "o_verify.json"), res)
    print("%s — %d장 디스크 %d · MANIFEST %d · 파편 남음 %d · 김원봉 run %d / run5 %d px · hero %.2f MB · %s" % (
        NAME, res["files"], res["diskOk"], res["manifestOk"], sum(fr.values()), kw["run"]["h"], kw["run5"]["h"], tot / 1048576, "PASS" if res["ok"] else "FAIL " + "; ".join(res["bad"][:6])))
    return res["ok"]


if __name__ == "__main__":
    if "--verify" in sys.argv:
        sys.exit(0 if verify() else 1)
    if "--post" in sys.argv:
        post()
    elif "--grip" in sys.argv:
        grip()
    else:
        install("--dry" in sys.argv)
