#!/usr/bin/env python3
"""R40 빌드 점검 — ① check39(iOS 핫픽스 표식 19 + R39 Phase 1~3 표식) 회귀 ② R40 Phase 표식 ③ R39 핵심 상수 보존.

사용: python -I tools/r40/check40.py shinsi-R40 [phase]   (phase = 1 · 2 · 3 · 4 · 5~8 = 최종 아트팩 STEP 1~4)
끝에 PASS/FAIL. 하나라도 FAIL이면 종료 코드 1. 문법은 브라우저 V8(new Function)로 따로 확인한다(tools/r39/syntax_browser.js)."""
import os
import re
import subprocess
import sys

root = sys.argv[1]
phase = int(sys.argv[2]) if len(sys.argv) > 2 else 1
here = os.path.dirname(os.path.abspath(__file__))
t = open(os.path.join(root, "index.html"), encoding="utf-8").read()
fails = []


def chk(label, ok, info=""):
    if not ok:
        fails.append(label)
    print(f"{'PASS' if ok else 'FAIL'}  {label}{(' — ' + info) if info else ''}")


print("== ① check39 회귀(iOS 핫픽스 · R39 Phase 1~3) ==")
r = subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(here, "..", "r39", "check39.py"), root, "3"], capture_output=True, text=True, encoding="utf-8")
last = (r.stdout.strip().splitlines() or [""])[-1]
chk("check39 phase 3", r.returncode == 0 and last.startswith("RESULT PASS"), last)

print("== ② R40 Phase 표식 ==")
need = {
    1: [("영구 세이브 키", r'var R40_SAVE_KEY = "shinsi\.save\.v1";'), ("중단 저장 키", r'var R40_RUN_KEY = "shinsi\.run\.v1";'), ("파손 가드(normalize)", r"var r40Normalize = "),
        ("성물 12종", r"var R40_RELICS = \["), ("선후 판별 쌍 ≥ 30", None), ("짝꿍 비교표 ≥ 15", None), ("타이틀 서고 버튼", r'"data-testid": "library-btn"'), ("타이틀 이어하기 버튼", r'"data-testid": "resume-btn"'),
        ("서고 탭 4", r'"data-testid": "lib-tabs"'), ("내보내기/불러오기 칸", r'"data-testid": "save-io"'), ("선후 판별 상태", r'setStateNow\("RUSH_PAIR"\)'), ("보스러시 결과 상태", r'setStateNow\("R40_RESULT"\)'),
        ("스테이지 클리어 기록", r"r40StageClear\(g, R39_CUR_STAGE\)"), ("중단 저장 호출", r"r40Checkpoint\(g, R39_CUR_STAGE\)"), ("예약 시작 적용", r"r40ApplyPending\(g\)"), ("오답 노트 훅 ≥ 4", None), ("연표 봉인 실패 균열", r"r40WrongTimeline\(T\.stage\)"),
        ("서고 스크롤 CSS", r"#root \[data-r40-scroll\]"), ("DEV r40", r"r40rushState: \(\) =>")],
    2: [("성물 효과 엔진", r"var r40Has = "), ("갈림길 데이터", r"var R40_BRANCHES = "), ("갈림길 상태", r'setStateNow\("BRANCH"\)'), ("HUD 성물 칩", r'"data-testid": "relic-chips"')],
    3: [("시네마틱 엔진", r'setStateNow\("CINEMA"\)'), ("10초 저격 미니게임", r'setStateNow\("SNIPE"\)'), ("컷신 대본 5종", r"var R40_CINE = "), ("장태 기믹", r"g\.r40jt = "), ("수자기 컷신", r"sujagi: \{ shots"), ("개틀링 컷신", r"gatling: \{ shots"), ("삼전도 컷신", r"samjeondo: \{ shots"), ("궁예 · 고려 건국 컷신", r"goryeo: \{ shots"), ("아지발도 · 위화도 컷신", r"wihwado: \{ shots"), ("청해진 포격 반사", r"r40ShipHit\(g\)"), ("의병 봉기", r"r40UprisingRise"), ("봉오동 매복 신호", r"r40SignalFire"), ("간도 피란민 호위", r"r40RefugeeStart"), ("스테이지 구역 매핑", r"var R40_ROSTER_MAP = ")],
    4: [("CHANGELOG 생성은 파일로", None)],
    5: [],
    6: [],
    7: [],
    8: [],
}
for ph in range(1, phase + 1):
    for label, pat in need.get(ph, []):
        if pat is None:
            if label.startswith("선후 판별 쌍"):
                m = re.search(r"var R40_PAIRS = \[(.*?)\n  \];", t, re.S)
                c = len(re.findall(r"\n    \[\[", m.group(1))) + 1 if m else 0
                chk(f"P{ph} {label}", c >= 30, f"{c}세트")
            elif label.startswith("짝꿍 비교표"):
                m = re.search(r"var R40_CONFUSE = \[(.*?)\n  \];", t, re.S)
                c = len(re.findall(r"\n    \{ keys:", m.group(1))) if m else 0
                chk(f"P{ph} {label}", c >= 15, f"{c}세트")
            elif label.startswith("오답 노트 훅"):
                c = len(re.findall(r"r40Wrong\(q, \"", t))
                chk(f"P{ph} {label}", c >= 4, f"{c}곳")
            continue
        chk(f"P{ph} {label}", len(re.findall(pat, t)) >= 1)

if phase >= 4:
    print("== ②-4 Phase 4 산출물(발주서 2종 · 변경 요약 · QA 스크립트) ==")
    repo = os.path.join(here, "..", "..")

    def doc(name):
        fp = os.path.join(repo, name)
        return open(fp, encoding="utf-8").read() if os.path.exists(fp) else None

    A = doc("R40_ASSET_ORDER.md")
    chk("P4 R40_ASSET_ORDER.md", A is not None)
    if A:
        ids = re.findall(r'\{ id: "([a-z]+)", n: \d+', t)
        miss = [i for i in ids if ("| `" + i + "` |") not in A]
        chk("P4 성물 아이콘 12종이 발주서에 있음", len(ids) == 12 and not miss, f"{len(ids)}종" + (" · 빠짐 " + ",".join(miss) if miss else ""))
        cines = re.findall(r"(?m)^    ([a-z_]+): [{] shots: [\[]", t)
        missc = [c for c in cines if ("r40_" + c + "_") not in A]
        chk("P4 컷신 9편 원화가 발주서에 있음", len(cines) == 9 and not missc, f"{len(cines)}편" + (" · 빠짐 " + ",".join(missc) if missc else ""))
        chk("P4 규격 표기(512x512 470 · 768x640 600 · 256x256 · 12% 저채도)", all(k in A for k in ["512×512", "groundY 470", "768×640", "groundY 600", "256×256", "low_sat_dark_12pct"]))
        chk("P4 배치 1~4", all(("## 배치 %d" % i) in A for i in (1, 2, 3, 4)))
    X = doc("R40_SFX_ORDER.md")
    chk("P4 R40_SFX_ORDER.md", X is not None)
    if X:
        keys = re.findall(r"^\| [A-E]\d+ \| `(sfx_r40_[a-z0-9_]+)` \|", X, re.M)
        chk("P4 효과음 키 ≥ 30 · 중복 없음", len(keys) >= 30 and len(keys) == len(set(keys)), f"{len(keys)}키")
        chk("P4 효과음 필수 항목(저격 · 삼전도 · 개틀링 · 장태 · 봉오동 나팔 · 수자기 · 균열 봉인)", all(k in X for k in ["sfx_r40_snipe_arrow_release", "sfx_r40_samjeondo_kowtow_thud", "sfx_r40_gatling_burst", "sfx_r40_jangtae_roll_loop", "sfx_r40_bongo_ambush_bugle", "sfx_r40_sujagi_flag_fall", "sfx_r40_crack_seal"]))
    C = doc("R40_CHANGELOG.md")
    chk("P4 R40_CHANGELOG.md Phase 1~4", C is not None and all(("## Phase %d" % i) in C for i in (1, 2, 3, 4)))
    chk("P4 통합 QA 스크립트", os.path.exists(os.path.join(here, "qa40_console.js")))
    if phase == 4:
        chk("P4 컷신 원화 요청 0(art 키를 단 샷 없음)", len(re.findall(r'art: "assets/cine/', t)) == 0)

if phase >= 5:
    print("== ②-5 최종 마스터 아트팩 STEP 1(220장 반영 · MANIFEST 병합 · 권율 새 달리기) ==")
    import json

    repo = os.path.join(here, "..", "..")
    man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
    disk = []
    for d, _, fs in os.walk(os.path.join(root, "assets")):
        for f in fs:
            rel = os.path.relpath(os.path.join(d, f), root).replace("\\", "/")
            if rel != "assets/MANIFEST.json":
                disk.append(rel)
    dead = sorted(k for k in man if k not in set(disk))
    loose = sorted(k for k in disk if k not in man)
    chk("P5 MANIFEST = 디스크(죽은 경로 0 · 목록 밖 파일 0)", not dead and not loose, f"MANIFEST {len(man)} · 디스크 {len(disk)}" + (" · 죽은 경로 " + ", ".join(dead[:3]) if dead else "") + (" · 목록 밖 " + ", ".join(loose[:3]) if loose else ""))
    pack = json.load(open(os.path.join(here, "final", "pack220.json"), encoding="utf-8"))["files"]
    chk("P5 최종 아트팩 220장이 모두 MANIFEST · 디스크에 있음", len(pack) == 220 and all(k in man and k in set(disk) for k in pack), f"{sum(1 for k in pack if k in man)}/220")
    old_run = [k for k in disk if re.search(r"assets/hero/era5_hero_run\d?\.png$", k)]
    chk("P5 구 권율 달리기 PNG 8장 제거", not old_run and not [k for k in man if re.search(r"era5_hero_run\d?\.png$", k)], ", ".join(old_run[:3]))
    chk("P5 권율 달리기 webp 8장 연결(extPose · poseDX)", len(re.findall(r'era5_hero: \{ role: "hero".*extPose: \{ run: "webp".*poseDX: \{ run: -7', t)) == 1)
    r5 = subprocess.run([sys.executable, "-I", "-X", "utf8", "-W", "ignore", os.path.join(here, "final", "audit_pack.py"), root, "--list", os.path.join(here, "final", "pack220.json")], capture_output=True, text=True, encoding="utf-8")
    chk("P5 220장 규격 감사(audit_pack: 크기 · WebP · 알파 · 접지 · 잘림 · 흰 바탕)", r5.returncode == 0, (r5.stdout.strip().splitlines() or [""])[-1])
    tune = os.path.join(here, "final", "bg_tune.json")
    chk("P5 배경 11장 시인성 정책표(bg_tune.json)", os.path.exists(tune) and len(json.load(open(tune, encoding="utf-8"))) == 11)

if phase >= 6:
    print("== ②-6 최종 마스터 아트팩 STEP 2(220장 전량 코드 연결) ==")
    for label, pat in [
        ("스테이지 원화 표", r"var R40_STAGE_ART = \{"), ("스테이지 묶음 로더", r"function loadStageArt\("), ("시대 + 스테이지 한 벌", r"function r40ArtView\("), ("구역 배경 이름 · 기준점", r"var r40PlateAnch = "),
        ("조연 · 오브젝트 깊이 순서", r"const r40PushEnts = "), ("도보 보스 · 5자세 중간보스 자세 함수", r"BOSS_POSE\.r40foot = r40FootBossPose"), ("2페이즈 원화 교체(ST.6 · ST.7)", r"var R40_BOSS_PHASE2 = \{"),
        ("개틀링 진지(idle + fire1/fire2 화염)", r"const drawR40Gatling = "), ("신숭겸 구출", r"const r40SsgStart = "), ("새 병종 11종", r"GATLING: \{ era: 5"), ("4막 보스 전 웨이브", r"var R40_Z4_WAVES = "),
        ("새 컷신 3편(발해 멸망 · 만부교 · 간도 참변)", r"C\.balhae = \{ shots.*\n.*\n.*C\.manbugyo = |C\.gando = \{ shots"), ("저격 화면 원화 + unmasked", r"const r40SnipeDrawArt = "), ("검기 3종 · 등급표", r"var R40_SLASH_TIER = "),
        ("이펙트 풀(고정 40칸)", r"const r40FxRef = useRef\(null\)"), ("주인공 · 병종 빛 테두리", r"const r40HeroRim = "),
    ]:
        chk(f"P6 {label}", len(re.findall(pat, t)) >= 1)
    cine = set(re.findall(r'c40Art\("([a-z0-9_]+)"\)', t)) | set(re.findall(r'art\("[a-z_]+", \d, "([a-z0-9_]+)"', t))
    chk("P6 컷신 원화 28장 연결(27샷 + 저격 배경)", len(cine) == 28, f"{len(cine)}장")
    ev = os.path.join(here, "final", "evidence", "r40artFiles.json")
    cmd = [sys.executable, "-I", "-X", "utf8", os.path.join(here, "final", "asset_audit.py"), root] + (["--dynamic", ev] if os.path.exists(ev) else [])
    r6 = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    line6 = [ln for ln in r6.stdout.splitlines() if "220" in ln and ln.startswith(("PASS", "FAIL"))]
    chk("P6 연결 감사(asset_audit: 미참조 0 · 고아 0 · 404 0 · png 0)", r6.returncode == 0, " / ".join(ln[6:60] for ln in line6[:3]))

if phase >= 7:
    print("== ②-7 최종 마스터 아트팩 STEP 3(플레이테스트 개선 5종) ==")
    m7 = re.search(r"var R39_SEAL = \{ sec: (\d+), warn: (\d+), fast: (\d+), fastScore: (\d+), cards: 4,", t)
    chk("P7 연표 봉인 제한 시간 20초(5초의 4배)", bool(m7) and m7.group(1) == "20" and "var R39_SEAL = { sec: 5," not in t, m7.group(0)[:60] if m7 else "")
    k7 = re.search(r"@keyframes r39seal \{ 0% \{ width: 100%; background-color: #fbbf24; \} 74\.9% \{[^}]*\} (\d+)% \{ background-color: #ef4444; \}", t)
    chk("P7 경고 구간 = 마지막 5초(바 75%부터 붉게 · 남은 시간 숫자 · 초마다 알림음)", bool(m7 and k7) and int(k7.group(1)) == round((1 - int(m7.group(2)) / int(m7.group(1))) * 100) and '"data-testid": "seal-sec"' in t and "const r40SealTickStart = " in t)
    chk("P7 속결 보너스(5초 안 · +3,000 · 칭호 「번개 봉인자」)", bool(m7) and m7.group(3) == "5" and m7.group(4) == "3000" and "const r40SealDone = " in t and "번개 봉인자" in t)
    chk("P7 봉인 타이머가 상수를 따른다(ms = R39_SEAL.sec * 1000 · 표시 = R39_SEAL.sec)", "ms: R39_SEAL.sec * 1000" in t and '"⏳ 시공 순서 봉인 · " + R39_SEAL.sec + "초"' in t)
    chk("P7 냄비 소리 원인 키 cutArmor 재생 0곳 · 파일 매핑 0", len(re.findall(r'sfx\("cutArmor"', t)) == 0 and 'cutArmor: "cut_armor"' not in t and len(re.findall(r'\? "cutArmor"', t)) == 0, f"sfx(\"cutArmor\") {len(re.findall(chr(115) + 'fx' + chr(92) + '(' + chr(34) + 'cutArmor', t))}곳")
    chk("P7 대체음 r40HeavyHit(절단 타격 + 묵직한 퍽) — r33Cleave · r39PreHit", "const r40HeavyHit = " in t and len(re.findall(r"r40HeavyHit\((?:x|target\.x), ", t)) == 2)
    mm = re.search(r"var R39_MODES = \{\s*(?://[^\n]*\n\s*)*([a-z]+): \{", t)
    chk("P7 모드 순서: 스토리(정사) 1순위 · 기본 선택", bool(mm) and mm.group(1) == "jeongsa" and 'var R39_MODE_DEFAULT = "jeongsa";' in t and 'return R39_MODES[m] ? m : "musou"' not in t, mm.group(1) if mm else "")
    chk("P7 임진왜란 · 우금치 웨이브 상향 + 쉴 틈 없는 증원", "var R40_WAVES = { 7: { 0: [6, 7, 7], 1: [7, 8, 8] } };" in t and "R40_Z4_WAVES[8] = [7, 8, 9, 8];" in t and "|| r40Relentless(g)) && g.waves.length && alive <= 2" in t)
    chk("P7 이순신 함대 지원 포격(각성 · 무기 3단계)", "const r40NavalSupport = " in t and "r40OnUlt(g);" in t and "r40OnWeaponAwaken(g, opt.tier)" in t)
    chk("P7 무기 등급별 이펙트(검기 · 타격 섬광 · 총구 불꽃 · 폭발)", "var R40_TIER_FX = {" in t and "R40_SLASH_TIER[3] = { sc: 0.86, n: 3" in t and "const r40TickP7 = " in t)

if phase >= 8:
    print("== ②-8 최종 마스터 아트팩 STEP 4(통합 QA · 증빙 · 보고서) ==")
    ev_dir = os.path.join(here, "final", "evidence")

    def evj(name):
        fp = os.path.join(ev_dir, name)
        return json.load(open(fp, encoding="utf-8")) if os.path.exists(fp) else None

    E = evj("qa_evidence.json")
    chk("P8 브라우저 실측 증빙(qa_evidence.json)", E is not None)
    if E:
        F = E.get("fetch") or {}
        okf = sum(1 for v in F.values() if v.get("status") == 200 and v.get("w", 0) > 0)
        chk("P8 220장 HTTP 200 + naturalWidth > 0(404 0건 · 0폭 0건)", len(F) == 220 and okf == 220, f"{okf}/220")
        chk("P8 그린 원화 220/220 · 미렌더 0(보스 11종 · 병종 · 조연 풀포즈 · 배경 11 · 이펙트 8 · 컷신 28)", E.get("rendered") == 220 and not E.get("missing"), f"{E.get('rendered')}/220 · 상태를 직접 건 자세 {len(E.get('forced', []))}개")
        chk("P8 콘솔 에러 0 · 4xx/5xx 0", not E.get("errors") and not E.get("bad"))
        S = E.get("stages") or {}
        bad_st = [k for k in range(4, 11) if not (str(k) in S and S[str(k)].get("ok") and not (S[str(k)].get("art") or {}).get("fails"))]
        chk("P8 ST.4~10 진입 · 스테이지 묶음 읽기 실패 0", not bad_st, "실패 " + ",".join(map(str, bad_st)) if bad_st else "7개 스테이지")
        run8 = [k for k in ["run"] + ["run%d" % i for i in range(2, 9)]]
        imgs = E.get("images") or {}
        cine_ok = sum(1 for k, v in imgs.items() if k.startswith("assets/cine/") and v.get("complete") and v.get("w", 0) > 0)
        chk("P8 컷신 28장 complete && naturalWidth > 0", cine_ok == 28, f"{cine_ok}/28")
        L = E.get("layout") or {}
        vps = sorted(set(tuple(v.get("vp") or []) for v in L.values()))
        chk("P8 모바일 세로 375x812 · 가로 844x390 — 가로 넘침 0 · 화면 밖 요소 0", len(L) >= 8 and vps == [(375, 812), (844, 390)] and all(not v.get("bad") and not v.get("overflowX") for v in L.values()), f"{len(L)}장면")
    R8 = [evj("qa40_%s.json" % k) for k in "abcde"]
    chk("P8 기존 통합 QA a~e 회귀(세이브 · 서고 · 이어하기 · 균열 봉인전 / 성물 12 · 갈림길 4 / 컷신 · 저격 / 전술 기믹 / 보스러시) 실패 0 · 에러 0",
        all(r is not None and not r.get("fails") and not r.get("errors") for r in R8), " · ".join("%s %d항목" % (r["part"], r["items"]) for r in R8 if r) + (" · 없음 " + ",".join(k for k, r in zip("abcde", R8) if r is None) if any(r is None for r in R8) else ""))
    if E:
        PG = E.get("pages") or {}
        chk("P8 실측 페이지마다 따로 남긴 기록(1280x720 풀포즈 · 375x812 · 844x390) — 콘솔 에러 0 · 4xx/5xx 0", len(PG) >= 3 and all(not v.get("errors") and not v.get("bad") for v in PG.values()), f"{len(PG)}페이지")
    cmd8 = [sys.executable, "-I", "-X", "utf8", os.path.join(here, "final", "asset_audit.py"), root, "--dynamic", os.path.join(ev_dir, "r40artFiles.json"), "--loaded", os.path.join(ev_dir, "qa_evidence.json"),
            "--serverlog", os.path.join(ev_dir, "server_log_qa.json"), "--serverlog", os.path.join(ev_dir, "server_log_play.json")]
    for nm, strict in (("server_log_qa.json", False), ("server_log_play.json", True)):
        SL = evj(nm)
        okl = SL is not None and not SL.get("non2xxBuild") and (SL.get("pack") or {}).get("requested200") == 220 and (not strict or not SL.get("non2xx"))
        chk("P8 서버 접근 로그 %s — 게임 폴더 요청 4xx/5xx 0 · 220장 200%s" % (nm, " · 그 밖의 404 도 0(파비콘 포함)" if strict else ""), okl,
            ("요청 %d건 · 상태 %s" % (SL.get("requests", 0), json.dumps(SL.get("byStatus", {}), sort_keys=True)) + (" · 게임 폴더 밖 " + ", ".join("%s %s" % (e["path"], e["status"]) for e in SL.get("non2xx", [])) if SL.get("non2xx") else "")) if SL else "없음")
    chk("P8 파비콘 — index.html 선언 + favicon.ico(브라우저의 /favicon.ico 자동 요청이 404 로 남지 않게)", 'rel="icon" href="favicon.ico"' in t and os.path.exists(os.path.join(root, "favicon.ico")))
    r8 = subprocess.run(cmd8, capture_output=True, text=True, encoding="utf-8")
    chk("P8 연결 감사 전체(asset_audit --dynamic --loaded: 고아 0 · 404 0 · png 0)", r8.returncode == 0, (r8.stdout.strip().splitlines() or [""])[-1])
    base39 = os.path.join(os.path.dirname(os.path.abspath(root)), "shinsi-R39")
    r9 = subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(here, "..", "r38", "guard38.py"), base39, root, "--allow", os.path.join(here, "final", "guard_allow.json")], capture_output=True, text=True, encoding="utf-8")
    chk("P8 guard38(오너 승인 목록 기준 — 그 밖의 보존 구간 · 에셋 · 상수 동일)", r9.returncode == 0, (r9.stdout.strip().splitlines() or [""])[-1])
    rep = doc("R40_ASSET_INTEGRATION_REPORT.md")
    chk("P8 통합 보고서 R40_ASSET_INTEGRATION_REPORT.md(① 검증표 ② 개선 내역 ③ R41 Gap ④ 커밋 · 주소)", rep is not None and all(k in rep for k in ["## ① ", "## ② ", "## ③ ", "## ④ "]))
    chk("P8 QA · 감사 도구", all(os.path.exists(os.path.join(here, "final", f)) for f in ["qa_final.js", "qa_final_step4.js", "asset_audit.py", "audit_pack.py", "shot_server.py", "server_log.py", "make_favicon.py"]) and os.path.exists(os.path.join(here, "r40_p8_patch.py")))

print("== ③ R39 핵심 보존(회귀 금지) ==")
for label, pat, mn in [
    ("10스테이지 데이터", r"var R39_STAGES = ", 1), ("무쌍/정사 2트랙", r"var R39_MODES = ", 1), ("봉인 타임어택(R39 5초 → R40 최종 아트팩 STEP 3 에서 20초)" if phase >= 7 else "5초 봉인 타임어택", r"SEAL_TRIAL", 3), ("부활 25% 차감", r"var R39_REVIVE_PENALTY = 0\.25;", 1), ("아이템 칩 분리", r'"data-testid": "buff-chips"', 1),
    ("콤보 브레이크", r"const r39ComboBreak = ", 1), ("가드 브레이크 병종", r"var r39GuardUnit = ", 1), ("소프트 캡", r"r39SoftCap\(g\.stats, g\.era\)", 1), ("연표 두문자 바", r'"data-testid": "timeline-bar"', 1),
]:
    c = len(re.findall(pat, t))
    chk(label, c >= mn, f"{c}개")

print("== ④ 정적 CSS 클래스 점검(Tailwind JIT 없음 — 빠진 클래스는 tools/r40/r40_css.css 에) ==")
srcs = sorted(os.path.join(here, f) for f in os.listdir(here) if (f.startswith("r40_app_") and f.endswith(".js")) or (f.startswith("r40_p") and f.endswith("_patch.py")))
r2 = subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(here, "css_audit.py"), os.path.join(root, "index.html")] + srcs, capture_output=True, text=True, encoding="utf-8")
miss = [ln for ln in r2.stdout.splitlines() if ln.startswith("MISSING")]
chk("css_audit(R40 UI 클래스가 모두 정적 CSS에 있음)", r2.returncode == 0, (r2.stdout.strip().splitlines() or [""])[0] + ("" if not miss else " · " + " / ".join(m.split()[1] for m in miss[:8])))

print("== ⑤ 크기 ==")
lines = t.count("\n")
n40 = len(re.findall(r"\[R40( P\d)?\]", t))
mb = len(t.encode("utf-8")) / 1e6
print(f"INFO  index.html {lines}줄 · {mb:.2f}MB · [R40] 표식 {n40}")
print()
print("RESULT", "PASS" if not fails else "FAIL — " + " / ".join(fails))
sys.exit(1 if fails else 0)
