#!/usr/bin/env python3
"""R40 최종 아트팩 연결 감사 — 220장이 '코드에서 실제로 읽히는가'를 세 겹으로 본다.

사용: python -I tools/r40/final/asset_audit.py shinsi-R40 [--dynamic <r40artFiles.json>] [--loaded <loaded.json>] [--serverlog <server_log.json> ...]

 ① 정적: 220개 경로마다 index.html 안의 연결 규칙을 찾는다.
    · 배우(주인공 · 보스 · 조연 · 오브젝트): ACTOR_SPEC 에 그 이름이 있고, 그 자세가 poses/extra 에 있으며, R40_STAGE_ART(또는 R40_PROP_FILES)가 그 이름을 가리킨다
    · 병종: R40_STAGE_ART.mobs 가 그 이름을 가리킨다(idle · walk · atk)
    · 배경: R40_STAGE_ART.plates 에 이름이 있고 R40_BG_TUNE · R33_BG_WEATHER 에도 있다
    · 이펙트: R40_COMMON_FX 또는 R40_STAGE_ART.fx 에 있고 R40_FX_VIEW 에 배율이 있다
    · 컷신: c40Art("이름") 으로 R40_CINE 샷(또는 저격 화면)에 연결
    · 권율 달리기: ACTOR_SPEC.era5_hero.extPose 가 webp
 ② 동적(선택): 게임이 스스로 꼽은 목록(__RELIC_DEV.r40artFiles())이 220개 묶음 목록과 정확히 같은가 — 고아 0 · 목록 밖 0
 ③ 404: 코드가 꼽은 경로가 모두 디스크와 MANIFEST 에 있는가 / .png 로 남은 새 원화가 없는가
    --loaded: 브라우저에서 실제로 받은 URL 목록(performance resource timing · 상태 코드 포함)을 주면 220개 모두 200 으로 받았는지도 본다.
 ⑤ 서버 접근 로그(선택 · --serverlog 를 여러 번): tools/r40/final/server_log.py 가 http.server 로그를 요약한 JSON.
    게임 폴더 아래 요청의 4xx/5xx 0 · 220장 모두 200 으로 나갔는지 본다(브라우저 안에서 잰 값과 따로, 서버 쪽 기록).
끝에 RESULT PASS/FAIL."""
import json
import os
import re
import sys

args = sys.argv[1:]
build = args[0]
dyn = args[args.index("--dynamic") + 1] if "--dynamic" in args else None
loaded = args[args.index("--loaded") + 1] if "--loaded" in args else None
slogs = [args[i + 1] for i, a in enumerate(args) if a == "--serverlog"]
here = os.path.dirname(os.path.abspath(__file__))
t = open(os.path.join(build, "index.html"), encoding="utf-8").read()
pack = sorted(json.load(open(os.path.join(here, "pack220.json"), encoding="utf-8"))["files"])
man = json.load(open(os.path.join(build, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
fails = []


def chk(label, ok, info=""):
    if not ok:
        fails.append(label)
    print("%s  %s%s" % ("PASS" if ok else "FAIL", label, (" — " + info) if info else ""))


# ── 코드 표 읽기
def block(start, end):
    i = t.index(start)
    return t[i:t.index(end, i)]


spec = {}
for m in re.finditer(r'\n    ((?:st\d\d|era5)_[a-z0-9_]+): \{ role: "[a-z]+", kind: "[A-Za-z0-9_]+", poses: (\[[^\]]*\]|R40_HERO5)(?:, extra: (\[[^\]]*\]|R40_RUN8))?', t):
    poses = ["idle", "run", "atk1", "atk2", "hit"] if m.group(2) == "R40_HERO5" else re.findall(r'"([a-z0-9_]+)"', m.group(2))
    extra = [] if not m.group(3) else ["run%d" % i for i in range(2, 9)] if m.group(3) == "R40_RUN8" else re.findall(r'"([a-z0-9_]+)"', m.group(3))
    spec[m.group(1)] = poses + extra
stage_art = block("  var R40_STAGE_ART = {", "\n  };")
prop_files = block("  var R40_PROP_FILES = {", "\n  };")
common_fx = re.findall(r'"(r40_[a-z_]+)"', block("  var R40_COMMON_FX = ", ";"))
fx_view = block("  var R40_FX_VIEW = ", ";")
bg_tune = block("  var R40_BG_TUNE = ", ";")
weather = block("  Object.assign(R33_BG_WEATHER, ", ");")
cine_names = set(re.findall(r'c40Art\("([a-z0-9_]+)"\)', t)) | set(re.findall(r'art\("[a-z_]+", \d, "([a-z0-9_]+)"', t))
era5 = re.search(r'\n    era5_hero: \{[^\n]*extPose: \{ run: "webp", run2: "webp", run3: "webp", run4: "webp", run5: "webp", run6: "webp", run7: "webp", run8: "webp" \}', t)

static_bad = []
by_rule = {}
for rel in pack:
    _, cat, fn = rel.split("/")
    base = fn[:-5]
    rule = None
    if cat == "bg":
        nm = base.split("_bg_")[1]
        if ('"%s"' % nm) in stage_art and (nm + ":") in bg_tune and (nm + ":") in weather:
            rule = "구역 배경(plates)"
    elif cat == "cine":
        if base[4:] in cine_names:
            rule = "컷신 샷(c40Art)"
    elif cat == "fx" and base.startswith("r40_"):
        if (base in common_fx or ('"%s"' % base) in stage_art) and (base + ":") in fx_view:
            rule = "이펙트(fx)"
    elif base.startswith("era5_hero_run"):
        if era5:
            rule = "권율 달리기(ACTOR_SPEC.era5_hero)"
    else:
        hit = None
        for name, poses in spec.items():
            if base.startswith(name + "_") and base[len(name) + 1:] in poses:
                hit = name
                break
            # 오브젝트: st08_flag_boguk · st08_gatling_idle/fire1/fire2 처럼 자세별 경로를 직접 적은 것
            if ("assets/%s/%s.webp" % (cat, base)) in prop_files and name in prop_files:
                pm = re.search(r'%s: \{([^}]*)\}' % name, prop_files)
                if pm and ("assets/%s/%s.webp" % (cat, base)) in pm.group(1):
                    hit = name
                    break
        if hit and (('"%s"' % hit) in stage_art or (hit + ":") in prop_files):
            rule = "배우 · 조연 · 오브젝트(ACTOR_SPEC)"
        elif cat == "mob":
            mk = base.rsplit("_", 1)
            if mk[1] in ("idle", "walk", "atk") and ('"%s"' % mk[0]) in stage_art:
                rule = "병종(mobs)"
    if rule:
        by_rule[rule] = by_rule.get(rule, 0) + 1
    else:
        static_bad.append(rel)

print("== ① 정적 연결(코드 표에서 220개 경로가 모두 만들어지는가) ==")
chk("220장 모두 연결 규칙 있음(미참조 0)", not static_bad, " · ".join("%s %d" % kv for kv in sorted(by_rule.items())) + (" · 미참조 " + ", ".join(static_bad[:6]) if static_bad else ""))

print("== ② 동적 목록(게임이 꼽은 목록 = 묶음 목록) ==")
if dyn and os.path.exists(dyn):
    dl = sorted(json.load(open(dyn, encoding="utf-8")))
    orphan = sorted(set(pack) - set(dl))
    extra = sorted(set(dl) - set(pack))
    chk("게임 목록 %d개 = 묶음 220개(고아 0 · 목록 밖 0)" % len(dl), not orphan and not extra and len(dl) == 220, ("고아 " + ", ".join(orphan[:5]) if orphan else "") + (" 목록 밖 " + ", ".join(extra[:5]) if extra else ""))
    refs = dl
else:
    print("SKIP  --dynamic 없음(브라우저에서 __RELIC_DEV.r40artFiles() 를 받아 넘긴다)")
    refs = pack

print("== ③ 죽은 경로(404) · png 잔존 ==")
dead = [f for f in refs if not os.path.exists(os.path.join(build, f))]
noman = [f for f in refs if f not in man]
chk("코드가 꼽은 %d개 경로가 모두 디스크에 있음(404 0)" % len(refs), not dead, ", ".join(dead[:6]))
chk("그 경로가 모두 MANIFEST 에 있음", not noman, ", ".join(noman[:6]))
png_new = [f for f in refs if not f.endswith(".webp")]
png_disk = []
for f in pack:
    alt = os.path.join(build, f[:-5] + ".png")
    if os.path.exists(alt):
        png_disk.append(f[:-5] + ".png")
old_run = [f for f in os.listdir(os.path.join(build, "assets", "hero")) if re.fullmatch(r"era5_hero_run\d?\.png", f)]
chk("새 원화 가운데 .png 0(전부 .webp) · 같은 이름의 .png 잔존 0 · 구 권율 달리기 png 0", not png_new and not png_disk and not old_run, ", ".join((png_new + png_disk + old_run)[:6]))
png_refs = sorted(set(re.findall(r'assets/(?:bg|boss|cine|fx|hero|mob)/(?:st\d\d|r40)_[a-z0-9_]+\.png', t)))
chk("index.html 안에 새 원화를 .png 로 가리키는 문자열 0", not png_refs, ", ".join(png_refs[:4]))

if loaded and os.path.exists(loaded):
    print("== ④ 브라우저 실측(받은 URL · 상태 코드) ==")
    L = json.load(open(loaded, encoding="utf-8"))
    F = L.get("fetch") or {}
    miss = [f for f in pack if not (F.get(f, {}).get("status") == 200 and F.get(f, {}).get("w", 0) > 0)]
    retried = [f for f in pack if F.get(f, {}).get("tries", 1) > 1]
    chk("220장 모두 HTTP 200 + 디코드 성공(naturalWidth > 0) — 캐시 없이 다시 받아 확인", not miss, "%d/220 · 재시도 %d장" % (220 - len(miss), len(retried)) + (" · 실패 " + ", ".join(miss[:6]) if miss else ""))
    wrong = [f for f in pack if f in F and "%dx%d" % (F[f].get("w", 0), F[f].get("h", 0)) != man.get(f, {}).get("size")]
    chk("브라우저가 디코드한 크기 = MANIFEST 크기", not wrong, ", ".join(wrong[:4]))
    bad = sorted(set(L.get("bad") or []) | set(e["path"] for e in L.get("resources", []) if e.get("status", 200) >= 400))
    chk("게임 실행 중 받은 리소스 가운데 4xx/5xx 0", not bad, ", ".join(bad[:6]))
    chk("그린 원화 = 220/220(자세 · 배경 · 이펙트 · 컷신 — 미렌더 0)", L.get("rendered") == 220 and not L.get("missing"), "%s/220" % L.get("rendered") + (" · 미렌더 " + ", ".join(L.get("missing", [])[:6]) if L.get("missing") else "") + " · 상태를 직접 건 자세 %d개" % len(L.get("forced", [])))
    cine = L.get("images") or {}
    zero = [k for k, v in cine.items() if not (v.get("complete") and v.get("w", 0) > 0)]
    need = [f for f in pack if f.startswith("assets/cine/")] + ["assets/boss/st06_boss_ajibaldo_idle.webp", "assets/boss/st06_boss_ajibaldo_unmasked.webp"]
    lack = [f for f in need if f not in cine]
    chk("컷신 28장 + 저격 화면 아지발도 2장 complete && naturalWidth > 0", not zero and not lack, "%d장" % len(cine) + (" · 0폭 " + ", ".join(zero[:4]) if zero else "") + (" · 안 읽힘 " + ", ".join(lack[:4]) if lack else ""))
    lay = L.get("layout") or {}
    badl = ["%s: %s" % (k, ",".join(v.get("bad", [])) or "가로 넘침") for k, v in lay.items() if v.get("bad") or v.get("overflowX")]
    chk("모바일 세로 375x812 · 가로 844x390 — 가로 넘침 0 · 화면 밖 요소 0(%d장면)" % len(lay), len(lay) >= 8 and not badl, " / ".join(badl[:4]) or " · ".join(sorted(lay)))
    chk("콘솔 에러 0", not L.get("errors"), " / ".join((L.get("errors") or [])[:3]))
    P = L.get("pages") or {}
    badp = [k for k, v in P.items() if v.get("errors") or v.get("bad")]
    chk("실측 페이지마다 따로 남긴 기록 — 콘솔 에러 0 · 4xx/5xx 0(%d페이지)" % len(P), len(P) >= 3 and not badp, " / ".join(badp[:3]) or " · ".join("%s[%s]" % (k.split(" (")[0], v.get("resources")) for k, v in sorted(P.items())))

for sp in slogs:
    if not os.path.exists(sp):
        chk("서버 접근 로그 요약 파일", False, sp)
        continue
    if sp == slogs[0]:
        print("== ⑤ 서버 접근 로그(서버 쪽 기록) ==")
    S = json.load(open(sp, encoding="utf-8"))
    nb = S.get("non2xxBuild") or []
    pk = S.get("pack") or {}
    lab = "%s · %s ~ %s" % (S.get("label"), S.get("first"), S.get("last"))
    chk("서버 로그[%s] 게임 폴더 요청 4xx/5xx 0" % lab, not nb, "요청 %d건 · 상태 %s" % (S.get("requests", 0), json.dumps(S.get("byStatus", {}), sort_keys=True)) + (" · " + ", ".join("%s %s" % (e["path"], e["status"]) for e in nb[:4]) if nb else ""))
    chk("서버 로그[%s] 220장 모두 200 으로 나감" % S.get("label"), pk.get("requested200") == 220 and not pk.get("otherStatus") and not pk.get("notRequested"), "%s/220" % pk.get("requested200") + (" · 요청 안 됨 " + ", ".join((pk.get("notRequested") or [])[:4]) if pk.get("notRequested") else ""))
    out = [e for e in (S.get("non2xx") or []) if e not in nb]
    if out:
        print("      참고: 게임 폴더 밖 요청의 4xx — " + ", ".join("%s %s ×%d" % (e["path"], e["status"], e["n"]) for e in out))
print()
print("RESULT", "PASS" if not fails else "FAIL — " + " / ".join(fails))
sys.exit(1 if fails else 0)
