#!/usr/bin/env python3
"""R40 최종 아트팩 시인성 실측 — 배경 11장의 보행 띠 밝기와, 그 위에 서는 주인공 · 병종 · 검기의 명도 대비.

사용: python -I tools/r40/final/visibility.py <build_root(shinsi-R40)> [--write]
 게임 화면(960x540) 기준으로 배경을 반으로 줄이고, 캐릭터를 실제 배율로 보행 띠(화면 y348~488 = 원화 y696~976) 12곳에 세워
 몸 안쪽 평균 밝기 ↔ 둘레 배경 밝기 차(dL)와 '윤곽이 배경과 18 미만으로만 다른 비율(약한 윤곽)'을 잰다.
 배경별 정책(POLICY: 딤 · 주인공 빛 테두리 · 병종 빛 테두리)을 적용했을 때의 수치를 기본 딤 0.14 와 나란히 찍는다.
 --write 면 tools/r40/final/bg_tune.json 에 배경별 { dim, rim, mobRim, 실측값 } 을 쓴다 — 패치가 이 표를 게임에 넣는다.
 (테두리 = 엔진 glowOf 와 같은 번진 흰 실루엣을 몸 뒤에 가산 합성 · 약한 윤곽 = 윤곽 픽셀 가운데 둘레 배경과 밝기 차 18 미만인 비율)"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

build = sys.argv[1]
A = os.path.join(build, "assets")
DIM_RGB = np.array([6, 9, 18], np.float32)
PLATES = {
    "st04_bg_balhae": dict(hero="st04_hero", mobs=["boss/st04_boss_khitan_idle", "mob/era3_tang_inf_idle"], slash=None),
    "st05_bg_gongsan": dict(hero="st05_hero", mobs=["mob/st05_hubaekje_inf_idle", "mob/st05_hubaekje_cav_idle"], slash="r40_slash_wanggeon"),
    "st05_bg_ilicheon": dict(hero="st05_hero", mobs=["mob/st05_hubaekje_inf_idle", "mob/st05_hubaekje_cav_idle"], slash="r40_slash_wanggeon"),
    "st07_bg_dongnae": dict(hero="era5_hero", mobs=["mob/era5_samurai_demon_idle", "mob/era5_gunner_demon_idle", "mob/st07_ronin_idle", "mob/st07_yari_idle"], slash="r40_slash_gwonyul"),
    "st07_bg_haengju": dict(hero="era5_hero", mobs=["mob/era5_samurai_demon_idle", "mob/st07_yari_idle", "mob/st07_uibyeong_a_idle"], slash="r40_slash_gwonyul"),
    "st07_bg_namhansanseong": dict(hero="era5_hero", mobs=["mob/st07_qing_archer_idle", "mob/st07_qing_axe_idle", "mob/st07_qing_saber_idle"], slash="r40_slash_gwonyul"),
    "st08_bg_hwangryongchon": dict(hero="st08_hero", mobs=["mob/st08_gwangun_gunner_idle", "mob/st08_jp_infantry_idle", "mob/st08_nongmin_a_idle"], slash="r40_slash_jeonbongjun"),
    "st08_bg_ugeumchi": dict(hero="st08_hero", mobs=["mob/st08_gwangun_gunner_idle", "mob/st08_jp_infantry_idle", "mob/st08_nongmin_b_idle"], slash="r40_slash_jeonbongjun"),
    "st09_bg_bongodong": dict(hero="st09_hero", mobs=["mob/era6_jp_bayonet_idle", "boss/st09_boss_gando_idle"], slash=None),
    "st09_bg_cheongsanri": dict(hero="st09_hero", mobs=["mob/era6_jp_bayonet_idle", "boss/st09_boss_gando_idle"], slash=None),
    "st09_bg_gando": dict(hero="st09_hero", mobs=["mob/era6_jp_bayonet_idle", "boss/st09_boss_gando_idle"], slash=None),
}


def lum(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def find(rel):
    for ext in ("webp", "png"):
        p = os.path.join(A, rel + "." + ext)
        if os.path.exists(p):
            return p
    raise SystemExit("없음: " + rel)


def sprite(rel, scale):
    im = Image.open(find(rel)).convert("RGBA")
    w, h = im.size
    return np.asarray(im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)).astype(np.float32)


def contrast(plate, spr, scale, ground, anchor, rim=0.0):
    out = []
    sh, sw = spr.shape[:2]
    m = spr[..., 3] >= 128
    glow = ndi.gaussian_filter(m.astype(np.float32), 2.6) * 232.0 * rim if rim > 0 else None
    ring = m & ~ndi.binary_erosion(m, iterations=2)
    inner = ndi.binary_erosion(m, iterations=3)
    outer = ndi.binary_dilation(m, iterations=4) & ~ndi.binary_dilation(m, iterations=1)
    Ls = lum(spr[..., :3])
    for fy in (352, 418, 486):
        for fx in (170, 370, 570, 770):
            x0 = int(round(fx - anchor * scale))
            y0 = int(round(fy - ground * scale))
            x0 = max(0, min(960 - sw, x0))
            y0 = max(0, min(540 - sh, y0))
            Lb = lum(plate[y0:y0 + sh, x0:x0 + sw])
            if glow is not None:
                Lb = np.clip(Lb + glow, 0, 255)
            bg = float(Lb[outer].mean())
            loc = ndi.uniform_filter(Lb, size=7)
            out.append((abs(float(Ls[inner].mean()) - bg), float((np.abs(Ls[ring] - loc[ring]) < 18).mean())))
    arr = np.array(out)
    return float(arr[:, 0].mean()), float(arr[:, 1].mean())


def slash_vis(plate, spr):
    sh, sw = spr.shape[:2]
    al = spr[..., 3:4] / 255.0
    msk = al[..., 0] >= 0.12
    n, a2, k = [], [], []
    for fy in (300, 370, 440):
        for fx in (200, 480, 760):
            y0, x0 = fy - sh // 2, fx - sw // 2
            bgp = plate[y0:y0 + sh, x0:x0 + sw]
            normal = bgp * (1 - al) + spr[..., :3] * al
            add = np.clip(bgp + spr[..., :3] * al, 0, 255)
            # 게임이 쓰는 3겹: 어두운 밑선(먹색 55%) → 원화 → 가산 심지 60%
            under = bgp * (1 - al * 0.55) + np.array([8, 10, 20], np.float32) * (al * 0.55)
            tri = under * (1 - al) + spr[..., :3] * al
            tri = np.clip(tri + spr[..., :3] * al * 0.6, 0, 255)
            n.append(float(np.abs(lum(normal) - lum(bgp))[msk].mean()))
            a2.append(float(np.abs(lum(add) - lum(bgp))[msk].mean()))
            k.append(float(np.abs(lum(tri) - lum(bgp))[msk].mean()))
    return float(np.mean(n)), float(np.mean(a2)), float(np.mean(k))


# 배경별 정책 [딤, 주인공 테두리, 병종 테두리] — 밝은 셀 화풍 3장은 딤을 올려 눈부심을 누르고, 어두운 5장은 딤을 낮추고 빛 테두리로 윤곽을 세운다
POLICY = {"balhae": (0.08, 0.34, 0.0), "gongsan": (0.14, 0.0, 0.0), "ilicheon": (0.08, 0.2, 0.0), "dongnae": (0.22, 0.0, 0.0), "haengju": (0.18, 0.0, 0.0), "namhansanseong": (0.2, 0.0, 0.0),
          "hwangryongchon": (0.14, 0.0, 0.0), "ugeumchi": (0.14, 0.0, 0.0), "bongodong": (0.12, 0.46, 0.26), "cheongsanri": (0.12, 0.5, 0.3), "gando": (0.08, 0.42, 0.22)}
HERO_SPEC = {"st04_hero": (0.295, 274), "st05_hero": (0.295, 266), "st08_hero": (0.295, 278), "st09_hero": (0.283, 248), "era5_hero": (0.29, 228)}
tune = {}
for name, P in PLATES.items():
    raw = np.asarray(Image.open(os.path.join(A, "bg", name + ".webp")).convert("RGB").resize((960, 540), Image.LANCZOS)).astype(np.float32)
    Lraw = float(lum(raw[348:489]).mean())
    hs, ha = HERO_SPEC[P["hero"]]
    hero = sprite("hero/" + P["hero"] + "_idle", hs)
    mobs = [(m, sprite(m, 0.33 if m.startswith("boss/") else 0.3), 600 if m.startswith("boss/") else 470) for m in P["mobs"]]
    sl = sprite("fx/" + P["slash"], 0.3) if P["slash"] else None
    rows = []
    for d in (0.04, 0.08, 0.11, 0.14, 0.17, 0.2, 0.23, 0.26, 0.3):
        plate = raw * (1 - d) + DIM_RGB * d
        Lb = float(lum(plate[348:489]).mean())
        hd, hw = contrast(plate, hero, hs, 470, ha)
        md = [contrast(plate, s, 0.33 if g == 600 else 0.3, g, 384 if g == 600 else 256) for (_, s, g) in mobs]
        sv = slash_vis(plate, sl) if sl is not None else (0, 0, 0)
        rows.append(dict(d=d, L=Lb, hero=hd, heroWeak=hw, mob=min(x[0] for x in md), mobWeak=max(x[1] for x in md), slashN=sv[0], slashA=sv[1], slash3=sv[2]))
    base = next(r for r in rows if abs(r["d"] - 0.14) < 1e-6)
    key = name.split("_bg_")[1]
    d, rim, mrim = POLICY[key]
    plate = raw * (1 - d) + DIM_RGB * d
    Lb = float(lum(plate[348:489]).mean())
    hd, hw = contrast(plate, hero, hs, 470, ha)
    hd2, hw2 = contrast(plate, hero, hs, 470, ha, rim)
    md = [contrast(plate, s2, 0.33 if g == 600 else 0.3, g, 384 if g == 600 else 256) for (_, s2, g) in mobs]
    md2 = [contrast(plate, s2, 0.33 if g == 600 else 0.3, g, 384 if g == 600 else 256, mrim) for (_, s2, g) in mobs]
    sv = slash_vis(plate, sl) if sl is not None else (0, 0, 0)
    tune[key] = {"dim": d, "rim": rim, "mobRim": mrim, "rawL": round(Lraw, 1), "L": round(Lb, 1), "hero_dL": round(hd, 1), "hero_weak": round(hw, 3), "hero_weak_rim": round(hw2, 3), "hero_edge_dL_rim": round(hd2, 1), "mob_dL_min": round(min(x[0] for x in md), 1), "mob_weak_max": round(max(x[1] for x in md), 3), "mob_weak_max_rim": round(max(x[1] for x in md2), 3), "slash_dL": [round(v, 1) for v in sv],
                 "base14": {"L": round(base["L"], 1), "hero_dL": round(base["hero"], 1), "hero_weak": round(base["heroWeak"], 3), "mob_dL_min": round(base["mob"], 1), "mob_weak_max": round(base["mobWeak"], 3)}}
    print("%-24s 원본 L %5.1f | 기본 딤 0.14: L %5.1f 주인공 dL %5.1f 약한윤곽 %2.0f%% 병종 dL %4.1f 약한윤곽 %2.0f%% | 적용 딤 %.2f: L %5.1f 주인공 dL %5.1f 약한윤곽 %2.0f%% → 테두리 %.2f 뒤 %2.0f%% · 병종 dL %4.1f 약한윤곽 %2.0f%% → 테두리 %.2f 뒤 %2.0f%% · 검기 dL 일반 %4.1f 가산 %4.1f 3겹 %4.1f" % (
        key, Lraw, base["L"], base["hero"], base["heroWeak"] * 100, base["mob"], base["mobWeak"] * 100, d, Lb, hd, hw * 100, rim, hw2 * 100, min(x[0] for x in md), max(x[1] for x in md) * 100, mrim, max(x[1] for x in md2) * 100, sv[0], sv[1], sv[2]))
if "--write" in sys.argv:
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bg_tune.json")
    json.dump(tune, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote", out)
