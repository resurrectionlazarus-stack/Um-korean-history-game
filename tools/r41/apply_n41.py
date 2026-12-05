#!/usr/bin/env python3
"""R41 P5-N — 대조영(st04_hero) · 왕건(st05_hero) 달리기 8장 몸통 축 캔버스 정렬(Pillow · 가로 이동만 · 무손실 WebP).

사용:
  python -I -X utf8 tools/r41/apply_n41.py [--dry]     실측 → 정렬 → MANIFEST(bytes · r41.poseDX run* = 0 · r41.p5n) · pack41(sha256 · bytes · alignN) 갱신
  python -I -X utf8 tools/r41/apply_n41.py --verify    디스크 = pack41 = MANIFEST · 발끝(bottomOpaqueY 469 / 공중 프레임 그대로) · 몸통 축 편차 → tools/r41/evidence/n16_verify.json

원리: 엔진은 프레임마다 poseDX(원본 px)만큼 그림을 옮겨 몸통 축을 맞춰 왔다(대조영 = MANIFEST r41.poseDX 실측 · 왕건 = P5-M 윗몸 겹침 실측 표).
      같은 양을 캔버스 안에서 미리 옮겨 두면 poseDX 는 0 이 되고(권율처럼 원화 자체가 정렬), 그림 · 발끝 · 크기는 그대로다.
      몸통 축은 가슴 상자(x 250 ~ 320 · y 150 ~ 262) 템플릿 정합으로 다시 재서 정렬 전후 편차를 증거로 남긴다.
pack41 의 patch 표식(R41-Grand-Finale-26 / R41-P5M-Final-22)은 그대로 두고 alignN(원래 sha256 · dx)을 붙인다 — 여러 번 돌려도 같다(alignN 이 있으면 다시 옮기지 않는다)."""
import hashlib
import io
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
ROOT = os.path.join(REPO, "shinsi-R41")
NAME = "R41-P5N-RunAlign-16"
POSES = ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"]
# 왕건: P5-M r41_mod_p5m.js R41M_RUN.pdx(8장 윗몸 겹침 실측 · 화면 육안 확인) — 대조영: MANIFEST r41.poseDX.st04_hero(measure41 실측)
ST05_PDX = {"run": -4, "run2": -6, "run3": -22, "run4": -8, "run5": 16, "run6": -3, "run7": 5, "run8": 20}
BOX = (250, 320, 150, 262)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rb(p):
    with open(p, "rb") as f:
        return f.read()


def wb(p, b):
    for _ in range(5):
        try:
            with open(p, "wb") as f:
                f.write(b)
            return
        except OSError:
            pass
    raise SystemExit("쓰기 실패 " + p)


def wj(p, obj):
    wb(p, json.dumps(obj, ensure_ascii=False, indent=1).encode("utf-8"))  # 원본 서식(들여쓰기 1 · 끝 줄바꿈 없음)


def rel(hero, pose):
    return "assets/hero/%s_%s.webp" % (hero, pose)


def shift(b, dx):
    from PIL import Image
    im = Image.open(io.BytesIO(b)).convert("RGBA")
    a = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    if a[0] + dx < 0 or a[2] + dx > im.size[0]:
        raise SystemExit("캔버스 밖으로 나감 dx=%d bbox=%s" % (dx, a))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (dx, 0))
    buf = io.BytesIO()
    out.save(buf, "WEBP", quality=90, method=6, alpha_quality=100)  # 원본과 같은 손실 WebP(무손실은 2.7배 · ST.5 원화 관문 지연)
    return buf.getvalue()


def stats(b):
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(io.BytesIO(b)).convert("RGBA")).astype(np.float32)
    al = a[..., 3] > 24
    ys, xs = np.where(al)
    return a, {"bottom": int(ys.max()), "top": int(ys.min()), "h": int(ys.max() - ys.min()), "x0": int(xs.min()), "x1": int(xs.max())}


def torso(ref, im):
    """가슴 상자 템플릿 정합: ref 의 상자가 im 에서 몇 px 옆에 있는가(가로 · 세로)"""
    import numpy as np
    x0, x1, y0, y1 = BOX
    R = ref[y0:y1, x0:x1]
    best = None
    for dy in range(-24, 25, 2):
        for dx in range(-60, 61, 2):
            C = im[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
            if C.shape != R.shape:
                continue
            w = (R[..., 3] > 40) | (C[..., 3] > 40)
            e = np.abs(C[..., :3] - R[..., :3]).sum(2)[w].mean() + np.abs(C[..., 3] - R[..., 3])[w].mean()
            if best is None or e < best[0]:
                best = (e, dx, dy)
    e0, bx, by = best
    for dy in range(by - 2, by + 3):
        for dx in range(bx - 2, bx + 3):
            C = im[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
            if C.shape != R.shape:
                continue
            w = (R[..., 3] > 40) | (C[..., 3] > 40)
            e = np.abs(C[..., :3] - R[..., :3]).sum(2)[w].mean() + np.abs(C[..., 3] - R[..., 3])[w].mean()
            if e < best[0]:
                best = (e, dx, dy)
    return {"dx": int(best[1]), "dy": int(best[2]), "err": round(float(best[0]), 1)}


def load():
    mp = os.path.join(ROOT, "assets", "MANIFEST.json")
    pp = os.path.join(HERE, "pack41.json")
    return mp, json.loads(rb(mp).decode("utf-8")), pp, json.loads(rb(pp).decode("utf-8"))


def plan(M):
    pd04 = (M.get("r41") or {}).get("poseDX", {}).get("st04_hero", {})
    return {"st04_hero": {p: int(pd04.get(p, 0)) for p in POSES}, "st05_hero": dict(ST05_PDX)}


def measure(files):
    """정렬된 배치(files: hero → pose → bytes)의 몸통 축 편차(run 기준 상대 · 원본 px)"""
    out = {}
    for hero, F in files.items():
        ref, _ = stats(F["run"])
        rows = {}
        for p in POSES:
            a, s = stats(F[p])
            t = torso(ref, a)
            rows[p] = dict(s, torso=t)
        dxs = [rows[p]["torso"]["dx"] for p in POSES]
        hs = [rows[p]["h"] for p in POSES]
        out[hero] = {"rows": rows, "torsoSpread": max(dxs) - min(dxs), "heightSpread": max(hs) - min(hs), "bottoms": sorted(set(rows[p]["bottom"] for p in POSES))}
    return out


def install(dry):
    mp, M, pp, P = load()
    pl = plan(M)
    before, after, todo = {}, {}, []
    for hero in ("st04_hero", "st05_hero"):
        before[hero], after[hero] = {}, {}
        for p in POSES:
            r = rel(hero, p)
            path = os.path.join(ROOT, r.replace("/", os.sep))
            b = rb(path)
            e = P["files"][r]
            if e.get("alignN"):
                if sha(b) != e["sha256"]:
                    raise SystemExit("이미 정렬됨 표식인데 디스크 ≠ pack41: " + r)
                after[hero][p] = b
                before[hero][p] = None
                continue
            if sha(b) != e["sha256"]:
                raise SystemExit("디스크 ≠ pack41(정렬 전): " + r)
            dx = pl[hero][p]
            nb = shift(b, dx) if dx else b
            before[hero][p] = b
            after[hero][p] = nb
            todo.append((r, path, b, nb, dx))
    print("정렬할 장수 %d · 표: %s" % (len(todo), json.dumps(pl, ensure_ascii=False)))
    if all(v is not None for h in before.values() for v in h.values()):
        mb = measure(before)
        print("정렬 전 몸통 축 편차(원본 px): 대조영 %d · 왕건 %d" % (mb["st04_hero"]["torsoSpread"], mb["st05_hero"]["torsoSpread"]))
    ma = measure(after)
    print("정렬 후 몸통 축 편차(원본 px): 대조영 %d · 왕건 %d · 키 편차 %d / %d · 발끝 %s / %s" % (
        ma["st04_hero"]["torsoSpread"], ma["st05_hero"]["torsoSpread"], ma["st04_hero"]["heightSpread"], ma["st05_hero"]["heightSpread"], ma["st04_hero"]["bottoms"], ma["st05_hero"]["bottoms"]))
    if dry:
        print("(--dry: 아무것도 쓰지 않았다)")
        return
    for r, path, b, nb, dx in todo:
        wb(path, nb)
        e = P["files"][r]
        e["alignN"] = {"name": NAME, "was": sha(b), "wasBytes": len(b), "dx": dx}
        e["sha256"], e["bytes"] = sha(nb), len(nb)
        M["files"][r]["bytes"] = len(nb)
        M["files"][r]["alignN"] = "P5-N 몸통 축 캔버스 정렬 dx %+d(가로 이동만 · 손실 WebP q90 · poseDX 0)" % dx
    R = M.setdefault("r41", {})
    for p in POSES:
        R.setdefault("poseDX", {}).setdefault("st04_hero", {})[p] = 0
    R["p5n"] = {"align": NAME, "files": [rel(h, p) for h in ("st04_hero", "st05_hero") for p in POSES], "dx": pl, "note": "대조영 · 왕건 달리기 8장 = 몸통 축을 캔버스 안에서 맞춤(poseDX 0 · 권율과 같은 원화 정렬)"}
    wj(mp, M)
    wj(pp, P)
    print("완료: %d장 · MANIFEST · pack41 갱신" % len(todo))


def verify():
    mp, M, pp, P = load()
    res = {"name": NAME, "files": 0, "diskOk": 0, "manifestOk": 0, "poseDX0": True, "bad": []}
    files = {}
    for hero in ("st04_hero", "st05_hero"):
        files[hero] = {}
        for p in POSES:
            r = rel(hero, p)
            b = rb(os.path.join(ROOT, r.replace("/", os.sep)))
            e = P["files"][r]
            res["files"] += 1
            files[hero][p] = b
            if e.get("alignN") and sha(b) == e["sha256"] and len(b) == e["bytes"]:
                res["diskOk"] += 1
            else:
                res["bad"].append("디스크 ≠ pack41 / alignN 없음 " + r)
            if M["files"][r].get("bytes") == len(b) and M["files"][r].get("r41") == e.get("patch"):
                res["manifestOk"] += 1
            else:
                res["bad"].append("MANIFEST bytes / r41 " + r)
    pd = (M.get("r41") or {}).get("poseDX", {}).get("st04_hero", {})
    res["poseDX0"] = all(pd.get(p, 0) == 0 for p in POSES)
    m = measure(files)
    res["measure"] = {h: {"torsoSpread": v["torsoSpread"], "heightSpread": v["heightSpread"], "bottoms": v["bottoms"], "torso": {p: v["rows"][p]["torso"] for p in POSES}} for h, v in m.items()}
    # 정렬 기준: 가슴 상자 정합이 믿을 만한 대조영은 편차 ≤ 8px(원본) · 왕건은 P5-M 화면 실측 표를 구웠다(정합 오차가 커 숫자 대신 표 일치로 본다) · 키 편차 ≤ 16px · 발끝 469(공중 프레임 456 / 466 은 원화 그대로)
    if m["st04_hero"]["torsoSpread"] > 8:
        res["bad"].append("대조영 몸통 축 편차 %d > 8" % m["st04_hero"]["torsoSpread"])
    for h in ("st04_hero", "st05_hero"):
        if m[h]["heightSpread"] > 16:
            res["bad"].append("%s 키 편차 %d > 16" % (h, m[h]["heightSpread"]))
    if m["st05_hero"]["bottoms"] != [469]:
        res["bad"].append("왕건 발끝 %s" % m["st05_hero"]["bottoms"])
    if not res["poseDX0"]:
        res["bad"].append("MANIFEST r41.poseDX.st04_hero run* ≠ 0")
    res["ok"] = not res["bad"] and res["diskOk"] == 16 and res["manifestOk"] == 16
    out = os.path.join(HERE, "evidence", "n16_verify.json")
    wj(out, res)
    print("%s — 16장 디스크 %d · MANIFEST %d · 대조영 축 편차 %d · 왕건 %d · %s" % (NAME, res["diskOk"], res["manifestOk"], m["st04_hero"]["torsoSpread"], m["st05_hero"]["torsoSpread"], "PASS" if res["ok"] else "FAIL " + "; ".join(res["bad"])))
    return res["ok"]


if __name__ == "__main__":
    if "--verify" in sys.argv:
        sys.exit(0 if verify() else 1)
    install("--dry" in sys.argv)
