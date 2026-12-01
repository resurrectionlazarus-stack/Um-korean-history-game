#!/usr/bin/env python3
"""R41 총기 리그 미리 보기 — 무기 없는 몸 원화에 분리 총기를 리그 표(tools/r41/rig41.json)대로 겹쳐 그린 점검 시트를 만든다.
게임의 그리기(drawR41Gun)와 같은 규칙: 쥔 자리(grip)를 축으로 배율 → 회전(+ = 총구 아래) · 총구가 뒤를 보면(cos < 0) 위아래 뒤집기 · layer 1 = 몸 뒤.

사용: python -I -X utf8 tools/r41/rig_preview41.py <에셋 루트(…/assets 를 품은 폴더)> <메타 json> <출력 폴더> [tier] [영웅 …]
  메타 json = MANIFEST_R41_ULTIMATE.json 또는 shinsi-R41/assets/MANIFEST.json (files[경로].gx / gy / grip 을 읽는다)"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
root, meta_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
tier = sys.argv[4] if len(sys.argv) > 4 else "1"
only = sys.argv[5:]
RIG = json.load(open(os.path.join(HERE, "rig41.json"), encoding="utf-8"))
META = json.load(open(meta_path, encoding="utf-8"))["files"]
os.makedirs(out, exist_ok=True)
ORDER = ["idle", "run", "run2", "run3", "run4", "run5", "run6", "run7", "run8", "atk1", "atk2", "hit", "atk_prep", "atk3", "atk4_heavy", "atk5_fin", "air_atk", "ult_cast"]
TW = int(os.environ.get("TW", "300"))


def load(rel):
    return Image.open(os.path.join(root, rel.replace("/", os.sep))).convert("RGBA")


def single(img, rects):
    """쌍권총 원화에서 한 자루만(rects = [x, y, w, h] 들의 합집합)"""
    if not rects:
        return img
    o = Image.new("RGBA", img.size, (0, 0, 0, 0))
    for x, y, w, h in rects:
        o.alpha_composite(img.crop((x, y, x + w, y + h)), (x, y))
    return o


def place(W, grip, sc, x, y, ang):
    big = Image.new("RGBA", (1400, 1400), (0, 0, 0, 0))
    w2 = W.resize((max(1, round(W.width * sc)), max(1, round(W.height * sc))), Image.BICUBIC)
    if math.cos(math.radians(ang)) < 0:
        w2 = w2.transpose(Image.FLIP_TOP_BOTTOM)
        gy = (W.height - grip[1]) * sc
    else:
        gy = grip[1] * sc
    big.alpha_composite(w2, (700 - round(grip[0] * sc), 700 - round(gy)))
    big = big.rotate(-ang, resample=Image.BICUBIC, center=(700, 700))
    layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    ox, oy = 700 - round(x), 700 - round(y)
    layer.alpha_composite(big.crop((ox, oy, ox + 512, oy + 512)))
    return layer


for hero, H in RIG["heroes"].items():
    if only and hero not in only:
        continue
    files = H.get("files", hero)
    WP = RIG["weapons"][H["weapon"]]
    wrel = "assets/weapon/%s_t%s.webp" % (H["weapon"], tier)
    W = load(wrel)
    grip = META[wrel].get("grip") or [70, 60]
    W1 = single(W, (WP.get("single") or {}).get(tier))
    muz = WP["muzzle"][tier]
    cells = []
    for p in ORDER:
        rel = "assets/hero/%s_%s.webp" % (files, p)
        body = load(rel)
        e = META[rel]
        F = H["frames"].get(p)
        bg = Image.new("RGBA", (512, 512), (86, 92, 104, 255))
        label = p
        if F is None:
            bg.alpha_composite(body)
            label += " (hidden)"
        else:
            if F[0] == "m":
                x, y, ang, layer = e["gx"], e["gy"], F[1], F[2]
                label += " M"
            else:
                x, y, ang, layer = F[0], F[1], F[2], F[3]
            L = [place(W1, grip, WP["scale"], x, y, ang)]
            if len(F) >= 7 and tier != "1":
                L.append(place(W1, grip, WP["scale"], F[4], F[5], F[6]))
            if layer:
                for l in L:
                    bg.alpha_composite(l)
                bg.alpha_composite(body)
            else:
                bg.alpha_composite(body)
                for l in L:
                    bg.alpha_composite(l)
            d = ImageDraw.Draw(bg)
            # 총구(발사 원점)
            a = math.radians(ang)
            fy = -1 if math.cos(a) < 0 else 1
            mx, my = (muz[0] - grip[0]) * WP["scale"], (muz[1] - grip[1]) * WP["scale"] * fy
            tx, ty = x + mx * math.cos(a) - my * math.sin(a), y + mx * math.sin(a) + my * math.cos(a)
            d.ellipse([tx - 5, ty - 5, tx + 5, ty + 5], outline=(255, 230, 0, 255), width=2)
            label += " a%s%s" % (ang, " B" if layer else "")
        d = ImageDraw.Draw(bg)
        d.line([0, 470, 511, 470], fill=(255, 255, 0, 70), width=1)
        t = bg.resize((TW, TW), Image.BICUBIC)
        d2 = ImageDraw.Draw(t)
        d2.rectangle([0, 0, TW - 1, 13], fill=(0, 0, 0, 170))
        d2.text((3, 1), label, fill=(255, 255, 255, 255))
        cells.append(t)
    cols = 6
    rows = (len(cells) + cols - 1) // cols
    S = Image.new("RGB", (cols * (TW + 4) + 4, rows * (TW + 4) + 4), (20, 22, 28))
    for i, c in enumerate(cells):
        S.paste(c.convert("RGB"), (4 + (i % cols) * (TW + 4), 4 + (i // cols) * (TW + 4)))
    fp = os.path.join(out, "rig_%s_t%s.png" % (hero, tier))
    S.save(fp)
    print(fp, S.size)
