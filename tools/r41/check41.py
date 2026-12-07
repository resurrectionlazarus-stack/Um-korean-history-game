#!/usr/bin/env python3
"""R41 빌드 점검 — ① R40 회귀(check40 phase 8 전 항목 · R41 이 일부러 바꾼 것은 대체 항목으로 확인) ② R41 PHASE 표식
③ 정적 CSS(css_audit) ④ 보존 구간(guard38 · 승인 목록 tools/r41/guard_allow41.json) ⑤ 크기.

사용: python -I tools/r41/check41.py shinsi-R41 [phase]     (phase = 1~5 · 기본 5)
끝에 RESULT PASS/FAIL. 하나라도 FAIL 이면 종료 코드 1. 문법 · 실행은 헤드리스 Chrome(tools/r41/qa/h41.py)으로 따로 확인한다."""
import json
import os
import re
import subprocess
import sys

root = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R41"
phase = int(sys.argv[2]) if len(sys.argv) > 2 else 5
here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.abspath(os.path.join(here, "..", ".."))
t = open(os.path.join(root, "index.html"), encoding="utf-8").read()
fails = []


def chk(label, ok, info=""):
    if not ok:
        fails.append(label)
    print(f"{'PASS' if ok else 'FAIL'}  {label}{(' — ' + str(info)) if info != '' else ''}")


def run(args):
    return subprocess.run([sys.executable, "-I", "-X", "utf8"] + args, capture_output=True, text=True, encoding="utf-8")


def has(pat, n=1):
    # 목록이면 모두 있어야 한다(파일 안의 순서와 무관)
    if isinstance(pat, (list, tuple)):
        return all(len(re.findall(p, t)) >= n for p in pat)
    return len(re.findall(pat, t)) >= n


# ── ① R40 회귀: check40 을 그대로 돌리고, FAIL 로 나온 항목은 'R41 이 일부러 바꾼 것'이어야 하며 대체 조건이 참이어야 한다
print("== ① R40 회귀(check40 phase 8) ==")
SUPERSEDED = {
    # check40 항목 머리말: (R41 에서 달라진 까닭, 대체 조건)
    "P7 임진왜란 · 우금치 웨이브 상향 + 쉴 틈 없는 증원": ("R41 P1 — 전 스테이지 무쌍 웨이브(머릿수 3~4배 · 남은 적 8명 이하 증원)로 대체",
                                        lambda: "R40_Z4_WAVES[8] = [7, 8, 9, 8];" in t and "alive <= r41ReinforceAt(g) && !qn && !g.bossActive" in t and "gg.waves = r41ScaleWaves(gg, W.slice());" in t),
}
if phase >= 3:
    # R41 이 새로 넣은 컷신(코드 그림 + 예약 원화 13장은 R41 아트팩 발주분 — R40 발주서에는 없다)
    R41_CINES = ["samgukyusa", "daeyaseong", "balhae_found", "gochang", "gwibu", "seohui", "seohui_win", "seohui_end", "imjin_despair", "yisunsin", "bridge230"]
    # [R41 P5-E] 오프닝 7 · 엔딩 3 · 공산 전투(신숭겸) — c41Shot 한 줄 정의(최종 엔딩 · 감사 2편은 fin41 표식이 붙어 이 정규식 밖 → _p5e_fin_ok)
    R41_CINES += ["open_st01", "open_st07", "open_st11", "open_st12", "open_st08", "open_st09", "open_st10", "end_st01", "end_st02", "end_st03", "gongsan_sacrifice"]
    R41_CINE_ART = ["samgukyusa_01", "samgukyusa_02", "daeyaseong_01", "daeyaseong_02", "balhae_found_01", "seohui_01", "seohui_02", "imjin_despair_01", "imjin_despair_02", "imjin_despair_03", "yisunsin_01", "yisunsin_02", "yisunsin_03"]

    def _cines_ok():
        order = open(os.path.join(repo, "R40_ASSET_ORDER.md"), encoding="utf-8").read() if os.path.exists(os.path.join(repo, "R40_ASSET_ORDER.md")) else ""
        cines = re.findall(r"(?m)^    ([a-z0-9_]+): [{] shots: [\[]", t)
        old = [c for c in cines if c not in R41_CINES]
        new = [c for c in cines if c in R41_CINES]
        return len(old) == 9 and all(("r40_" + c + "_") in order for c in old) and sorted(new) == sorted(R41_CINES) and all(('c41Art("%s")' % a) in t for a in R41_CINE_ART) and 'var c41Art = (name) => "assets/cine/r41_" + name + ".webp";' in t

    SUPERSEDED.update({
        "P4 컷신 9편 원화가 발주서에 있음": ("R41 P3 — R40 컷신 9편은 그대로(발주서 일치) + R41 컷신 12편(코드 그림 · 예약 원화 13장은 R41 아트팩)", _cines_ok),
    })
if phase >= 4:
    # check40 의 guard38 은 'shinsi-R39 ↔ 이 폴더'를 R40 승인 목록(220장)으로 본다 → R41 이 MANIFEST 에 파일을 더하면(BGM 2곡 · 아트팩) 걸린다.
    # 대체: 같은 guard38 을 'shinsi-R40 ↔ shinsi-R41' + R41 승인 목록(tools/r41/guard_allow41.json = 추가만 · 목록은 pack41.json)으로 돌려 PASS 여야 한다.
    def _guard41_ok():
        allow41 = os.path.join(here, "guard_allow41.json")
        if not os.path.exists(allow41):
            return False
        rr = run([os.path.join(here, "..", "r38", "guard38.py"), os.path.join(repo, "shinsi-R40"), root, "--allow", allow41])
        a = json.load(open(allow41, encoding="utf-8"))
        # [R41 P5] 승인 목록: 추가 + 발주로 승인된 리터치 15장(옛 원화 덮어쓰기) + 권율 새 자세 6장. 삭제는 여전히 0
        return rr.returncode == 0 and a.get("manifest", {}).get("removed") == [] and len(a.get("manifest", {}).get("retouched", [])) in (0, 163) and set(a.keys()) <= {"note", "manifest", "heroSprites", "sfx"}  # [P5-O] 골드마스터 영웅 원화가 R40 원화 133장을 더 리터치 → 163  # [P5-M] 왕건 달리기 8장 리터치 + sfx_manifest.json(새 녹음 22 표 병합) → 30 · sfx 폴더 변경 = allow["sfx"]  # [P5-H] 김좌진 atk1 / point 리터치 2장 승인 → 18 · [P5-K] 궁예 컷씬 3장(R41-Grand-Finale-26) → 21

    SUPERSEDED.update({
        "P8 guard38(오너 승인 목록 기준": ("R41 P4 — MANIFEST 에 R41 파일 추가(BGM 2곡 · 아트팩). R40 ↔ R41 guard38 + R41 승인 목록(추가만 · 삭제 0 · 구간 변경 0)으로 대체", _guard41_ok),
    })
if phase >= 5:
    # [R41 P5] 발주로 바뀐 R40 점검 2건: ① 성물 12종 → 13종(「의열단 폭탄」 신설 · 옛 12종은 그대로) ② 220장 규격 감사 — 그 가운데 15장을 정식 개선본으로 덮어썼다(리터치)
    def _relic13_ok():
        ids = re.findall(r'(?m)^    \{ id: "([a-z]+)", n: (\d+), name: ', t)
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))["files"]
        want = ["axe", "pottery", "bell", "bipa", "chilji", "hwarang", "balhae", "tripitaka", "hwatong", "hwacha", "jangtae", "taegukgi", "uibomb"]
        return [i for i, _ in ids] == want and [int(n) for _, n in ids] == list(range(1, 14)) and all(("assets/relic/r41_holy_%s.webp" % i) in pack for i in want)

    def _audit220_ok():
        import hashlib
        p220 = json.load(open(os.path.join(here, "..", "r40", "final", "pack220.json"), encoding="utf-8"))["files"]
        p41 = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))["files"]
        same = ret = 0
        for f, e in p220.items():
            h = hashlib.sha256(open(os.path.join(root, f.replace("/", os.sep)), "rb").read()).hexdigest()
            if h == e.get("sha256"):
                same += 1
            elif p41.get(f, {}).get("retouch") and h == p41[f]["sha256"]:
                ret += 1
        return len(p220) == 220 and ret == 68 and same == 152  # [P5-O] 골드마스터 영웅 원화(R41-P5O-HeroGM)가 220장 가운데 39장을 더 리터치 = 68  # [P5-M] 왕건 달리기 8장(R41-P5M-Final-22) 리터치 = 29  # [P5-K] 궁예 컷씬 3장 리터치(R41-Grand-Finale-26) = 21  # [P5-E] 김좌진 idle 교체(R41-Final-Art-30) = 리터치 16 · [P5-H] 김좌진 atk1 / point(R41-Ending-8) = 18

    SUPERSEDED.update({
        "P4 성물 아이콘 12종이 발주서에 있음": ("R41 P5 — 성물 13종(옛 12종 그대로 + 「의열단 폭탄」 신설) · 13종 모두 R41 아트팩의 r41_holy_* 원화", _relic13_ok),
        "P5 220장 규격 감사": ("R41 P5 — R40 220장 가운데 152장은 바이트 그대로 · 68장은 발주로 승인된 리터치(pack41 sha256 과 일치 · P5-E 김좌진 idle · P5-H 김좌진 atk1 / point · P5-K 궁예 3장 · P5-M 왕건 달리기 8장 · P5-O 골드마스터 영웅 39장 포함)", _audit220_ok),
    })
r40 = run([os.path.join(here, "..", "r40", "check40.py"), root, "8"])
lines40 = [ln for ln in r40.stdout.splitlines() if ln.startswith(("PASS", "FAIL"))]
f40 = [ln[6:] for ln in lines40 if ln.startswith("FAIL")]
bad40 = []
for ln in f40:
    key = next((k for k in SUPERSEDED if ln.startswith(k)), None)
    if key is None:
        bad40.append(ln[:70])
        continue
    why, cond = SUPERSEDED[key]
    chk(f"R40 항목 대체 확인 — {key}", cond(), why)
chk("check40 phase 8 회귀(대체 항목 외 FAIL 0)", not bad40 and len(lines40) >= 100, f"{len(lines40)}항목 · PASS {len(lines40) - len(f40)} · 대체 {len(f40) - len(bad40)}" + (" · 회귀 " + " / ".join(bad40[:4]) if bad40 else ""))

# ── ② R41 PHASE 표식
print("== ② R41 PHASE 표식 ==")
NEED = {
    1: [
        ("게임필 기준 수치(R41_FEEL: 히트스톱 40/90/108/90ms · 셰이크 12px · 리본 280ms)", r"var R41_FEEL = \{\s*hitstopLight: 2\.4, hitstopHeavy: 5\.4, hitstopFin: 6\.5, hitstopKill: 5\.4,[^\n]*\n\s*shakePx: 12,[^\n]*\n\s*ribbonMs: 280,"),
        ("히트스톱 상수가 R41_FEEL 을 따른다", r"var HITSTOP_HEAVY = R41_FEEL\.hitstopHeavy;[^\n]*\n  var HITSTOP_LIGHT = R41_FEEL\.hitstopLight;[^\n]*\n  var HITSTOP_FIN = R41_FEEL\.hitstopFin;[^\n]*\n  var HITSTOP_KILL = R41_FEEL\.hitstopKill;"),
        ("셰이크 진폭 = R41_FEEL.shakePx(12px)", r"let shX = nx \* R41_FEEL\.shakePx \* tr;"),
        ("타격감 r41Punch(셰이크 + 방향 킥 + 줌펀치)", r"const r41Punch = \(g, dir, lvl\) => \{"),
        ("테마 팔레트 — ST.3 황룡 · ST.4 주작 · ST.5 맹호 · 전봉준(지정 색 그대로)", r'hwangryong: \{ inkOuter: "#09080c", primary: "#f5b82e", secondary: "#ffdf73", core: "#fffdf0", pool: \["245,190,60", 0\.34\] \}[\s\S]{0,200}jujak: \{ inkOuter: "#140606", primary: "#ff4d1a", secondary: "#ff9e2c", core: "#fff5d6", pool: \["255,110,40", 0\.32\] \}[\s\S]{0,200}maengho: \{ inkOuter: "#0d0507", primary: "#e11d48", secondary: "#f59e0b", core: "#fff1f2", pool: \["225,29,72", 0\.3\] \}[\s\S]{0,700}nokdu: \{ inkOuter: "#071012", primary: "#14b8a6", secondary: "#f43f5e", core: "#f0fdfa", pool: \["20,184,166", 0\.28\] \}'),
        ("HUD 보스명 = 스테이지 덮어쓰기 객체(eraObjOf) · 옛 ERAS_DATA 직접 참조 0", None),
        ("이미지 로더 지수 백오프 최대 3회(loadImage · 컷신 원화)", [r"var R41_RETRY = \{ max: 3, base: 250,", r"setTimeout\(\(\) => go\(n \+ 1\), R41_RETRY\.base \* Math\.pow\(2, n\)\)", r"im\.onerror = again; e\.img = im; im\.src = path; \}, R41_RETRY\.base \* Math\.pow\(2, k\)\)"]),
        ("부처님 가호 ST.6 전용(r41BuddhaOn)", r"if \(g\.era === 4 && r41BuddhaOn\(g\) && !b\.quizTriggered\) stepBuddhaBarrier\(g, b\);"),
        ("보스 아레나 잔존 로밍 몹 청소(r41OnEngage)", r"r41OnEngage\(g, zi\); // \[R41 P1\]"),
        ("1시대 몹 4종 외곽선(R41_MOB_RIM)", r"var R41_MOB_RIM = \{ 1: 0\.\d+ \};"),
        ("K.O. 카운터(누적 · 중단 저장) + 50/100/200/300 연출", [r"var R41_KO_MILE = \[50, 100, 200, 300\];", r"const r41Ko = \(g, en\) => \{", r'"scoreLostByRevive", "ko"\]', r"r41Ko\(g, en\); // \[R41 P1\]", r"const r41KoMilestone = \(g, n\) => \{"]),
        ("K.O. HUD · 달성 연출 · 필살기 화면 장악(drawR41Hud)", r"screenOverlay\.push\(\(c\) => drawR41Hud\(g, c\)\);"),
        ("동시 활성 상한: 일반 14~16 · 고창 18 · 임진왜란/우금치 25~30(r41Cap)", None),
        ("동시 공격 6~7 · 대기열 4~5틱 · 증원 8명 이하", [r"var R25_MAX_ATTACKERS = 6;", r"queueCd: 4, reinforceAt: 8,", r"g\.spawnQcd = R41_FEEL\.queueCd;", r"const maxAtk = r41MaxAtk\(g\);", r"alive <= r41ReinforceAt\(g\) && !qn && !g\.bossActive"]),
        ("잡몹 오토 스케일링 해제 + 평타 35%(r41TuneMob) · 보스/중간보스 완만한 스케일링", [r"mobDmgK: 0\.35,", r"r41TuneMob\(g, g\.enemies\[g\.enemies\.length - 1\]\);", r"Math\.pow\(grow, R41_FEEL\.bossGrowthExp\)", r"g\.enemies\.push\(r41TuneMob\(g, applyHardcoreStageScaling\(buildPaleolithicEnemy\("]),
        ("이동 구간 로밍 매복 제거 → 회복 아이템 + 서사(r41RoamRest)", r"if \(R41_FEEL\.roamOff\) return r41RoamRest\(g, p\);"),
        ("4층 수묵 테이퍼드 리본(inkOuter → primary → secondary → core) · 먹물 비산 · 바닥 빛", r"const drawR41Ink = \(g, S\) => \{[\s\S]*P\.inkOuter;[\s\S]*P\.primary;[\s\S]*P\.secondary;[\s\S]*P\.core;"),
        ("옛 검기 폐기: 원화 1장 확대 · 회전(drawR40Slash) · 단일 호(drawHeroSwingArc) · 입체 타원(pushRibbon → 수묵)", [r"const drawR40Slash = \(g, S\) => \{\s*if \(R41_INK_ON\) return;", r"const drawHeroSwingArc = \(A, P, p, g, eObj\) => \{\s*if \(R41_INK_ON\) return;", r"if \(R41_INK_ON\) \{ r41RibbonInk\(g, p, o\); return; \}"]),
        ("콤보 단계: 4타 = Lv.3 / 무기 2단계 · 5타 = Lv.4 / 무기 3단계(r41Lv)", r"var r41Lv = \(g\) => \{ const t = g\.stats\.weaponTier \|\| 1; return Math\.max\(g\.stats\.level, t >= 3 \? SKILL_LV\.rush : t >= 2 \? SKILL_LV\.finisher : 0\); \};"),
        ("5콤보 시그니처(황룡 · 주작 · 맹호 · 화차 · 녹두 · 광륜)", r'const r41Signature = \(g, p\) => \{[\s\S]*sig === "hwangryong"[\s\S]*sig === "jujak"[\s\S]*sig === "maengho"[\s\S]*sig === "hwacha"[\s\S]*sig === "nokdu"[\s\S]*sig === "sun"'),
        ("필살기(U) 화면 전체 장악(r41UltFx)", r"r41UltFx\(g, trueUlt\); // \[R41 P1\]"),
        ("대규모 웨이브 렌더 최적화(발밑 층 한 번에 · 합성 1회 · 군중 정리)", [r"r41UnderPass\(g, entities, eObj, qt\); // \[R41 P1\]", r"const pre41 = en\._r41pre === g\.rtick;", r"if \(!pre41\) flushLoPart\(\);", r"r41TagOn\(en, g\)\) \{", r"const crowd41 = typeof value === \"number\" && g\.enemies\.length > 10;"]),
        ("고정 풀(수묵 리본 28 · 먹물 72 · 벼락 8)", r"var R41_INK_N = 28, R41_INK_SEG = 22;[\s\S]*var R41_SPL_N = 72;[\s\S]*for \(let i = 0; i < 8; i\+\+\) R41_BOLT\.push"),
        ("대조영 달리기 보폭 위상 동기화(R41_SYNC st04_hero)", r"var R41_SYNC = \{ st04_hero: \{ cycle: 32, half: 16, stance: 5, amp: 6,"),
        ("DEV 훅 r41", r"r41: \(\) => \{ const g = gameRef\.current; return \{ stage: R39_CUR_STAGE,"),
    ],
    2: [
        ("총기 아키타입 표(포수 · 쌍권총) · r41Gun", [r"var R41_GUN_STAGE = \{", r"r41Gun = \(\) => R41_GUN_ON \? ", r'var R41_PAD = \{ posu: \["사격", "구르기", "폭약"\], ssang: \["사격", "스텝", "수류탄"\] \};']),
        ("2.5D Z축 소프트 오토에임(전방 ±48px 안의 가장 가까운 적)", [r"var R41_GUN = \{ z: 48,", r"const r41Aim = \(g, x, z, dir, range, zTol\) => \{", r"r41Aim\(g, p\.x, p\.z, dir, o\.range \|\| R41_GUN\.range, R41_GUN\.z\)"]),
        ("입력 갈래: J · K · L 이 총기 동작으로(칼질 · 검기 경로에 닿지 않는다)", [r"if \(r41Gun\(\)\) \{ r41GunAttack\(g, p\); return; \}", r"if \(r41Gun\(\)\) \{ r41GunDash\(g, p\); return; \}", r"if \(r41Gun\(\)\) \{ r41GunSpecial\(g, p\); return; \}"]),
        ("포수: 관통탄 → 산탄 → 대구경 관통 저격 · 슬라이딩 + 근접 산탄 · 도약 하향 사격 · 화약통", [r"const r41PosuStep = \(g, p, step\) => \{", r"const r41Shotgun = \(g, p, o\) => \{", r"const r41Snipe = \(g, p\) => \{", r"const r41AirShot = \(g, p\) => \{", r'kind: "keg", dist: d,']),
        ("쌍권총: 교대 연사 → 회전 양방향 난사 → 시한폭탄 공중 기폭 · 롱코트 스텝 · 레인스톰 · 연쇄 수류탄", [r"const r41SsangStep = \(g, p, step\) => \{", r'kind: "time", dist,', r"const r41AirRain = \(g, p\) => \{", r'kind: "nade", dist: d0 \+ i \* 105,', r"shadow: true, name: \[\"run\", \"run3\", \"run5\", \"run7\"\]\[i % 4\] \}\);\s*\[3, 7, 11, 15\]"]),
        ("근접 판정 · 검기 호출 계수(검증: 0) · 필살기 검기 제거", [r"if \(r41Gun\(\)\) R41_GSTAT\.melee\+\+; // \[R41 P2\]", r"if \(r41Gun\(\)\) \{ R41_GSTAT\.slash\+\+; return null; \}", r"r41Gun\(\) \|\| g\.ribbonSlashes\.push\(\{ // \[R41 P2\]", r"if \(r41Gun\(\)\) r41GunUlt\(g, trueUlt\);"]),
        ("고정 풀(탄환 56 · 빔 10 · 총구 화염 10 · 연기 24 · 투척물 10)", [r"for \(let i = 0; i < 56; i\+\+\) R41_BUL\.push", r"for \(let i = 0; i < 10; i\+\+\) R41_BEAM\.push", r"for \(let i = 0; i < 24; i\+\+\) R41_SMK\.push", r"for \(let i = 0; i < 10; i\+\+\) R41_NADE\.push"]),
        ("예약 원화 슬롯(st08_yangheonsu · st09_eojaeyeon · st10_hongbeomdo · st11_kimwonbong)", [r"st08_yangheonsu: \{ role: \"hero\"", r"st09_eojaeyeon_h: \{ role: \"hero\"", r"st10_hongbeomdo: \{ role: \"hero\"", r"st11_kimwonbong: \{ role: \"hero\"", r'var R41_HERO_PREFIX = \{ st09_eojaeyeon_h: "st09_eojaeyeon_" \};']),
        ("조작 패드 글자(사격 / 구르기 · 스텝 / 폭약 · 수류탄)", [r'"data-testid": "pad-atk" \}, r41Gun\(\) \? R41_PAD\[r41Gun\(\)\]\[0\]', r'"data-testid": "pad-dash"', r'"data-testid": "pad-upper"']),
    ],
    3: [
        ("화면 번호(1~11) ↔ 내부 id · 2부 구성(호란 11 → 양요 12)", [r"var R41_ORDER = \[1, 2, 3, 4, 5, 6, 7, 11, 8, 9, 10\];", r"var R41_LEG2 = \{ 11: 12 \};", r"S\[11\] = \{ id: 11, era: 5, events: EV8,", r"S\[12\] = \{ id: 12, era: 6, events: EV8,"]),
        ("세이브 11칸 · 옛 10스테이지 세이브 보정 · 중단 저장 stage 1~12", [r"for \(let i = 1; i <= 11; i\+\+\) stages\[i\] = r40BlankStage\(i\);", r"b\.layout = 11;", r"r\.stage >= 1 && r\.stage <= 12 && r\.stats"]),
        ("진행: 화면 순서 · 2부로 이어가기(클리어 기록은 2부 뒤)", [r"if \(R41_LEG2\[R39_CUR_STAGE\]\) \{ r41ToLeg2\(g, R41_LEG2\[R39_CUR_STAGE\]\); return; \}", r"r40StageClear\(g, r41Slot\(R39_CUR_STAGE\)\);", r"const next41 = r41NextId\(R39_CUR_STAGE\);", r"g\.r39sealDone = !!R41_LEG2\[st\];"]),
        ("시공 서고 · HUD 의 화면 번호(r41No)", [r"R41_ORDER\.map\(\(id41\) => R39_STAGES\[id41\]\)\.map\(\(S\) => \{", r'"STAGE " \+ r41Pad2\(S\.id\)', r"`STAGE \$\{r41No\(r39StageUi\)\}`", r'"ST\." \+ r41No\(R\.stage\)']),
        ("예약 원화는 MANIFEST 에 있을 때만(404 0건) · 주인공 후보 · 3 · 4구역 주인공", [r"var r41ActorPlan = \(files, name, dir, prefixOrMap\) => \{", r"R41_RESERVED = \{ st08_yangheonsu: 1,", r"var r41Has = \(path\) => !!\(state\.manifest", r'hero2: \["st09_eojaeyeon_h", "st09_hero"\]', r"if \(s41\.art41 && !s41\.art && r41Has\(s41\.art41\)\) s41\.art = s41\.art41;"]),
        ("오프닝 · 엔딩 컷신 표(삼국유사 · 대야성 · 발해 건국 · 서희 담판 / 만부교 · 이순신 · 삼전도 → 230년 · 수자기)", [r'2: \[\{ cine: "samgukyusa" \}\], 3: \[\{ cine: "daeyaseong" \}\], 4: \[\{ cine: "balhae_found" \}\], 5: \[\{ cine: "gungye" \}\],', r'6: \[\{ cine: "seohui" \}, \{ mini: "seohui" \},', r'5: \[\{ cine: "goryeo" \}, \{ cine: "manbugyo" \}\],', r'7: \[\{ cine: "yisunsin" \}\], 11: \[\{ cine: "samjeondo" \}, \{ cine: "bridge230" \}\], 12: \[\{ cine: "sujagi" \}\]']),
        ("ST.2 오프닝 = 《삼국유사》(삼국사기 표기 없음)", lambda: bool(re.search(r"\n    samgukyusa: \{ shots: \[[\s\S]*?\n    daeyaseong: \{", t)) and "삼국유사" in re.search(r"\n    samgukyusa: \{ shots: \[[\s\S]*?\n    daeyaseong: \{", t).group(0) and "삼국사기" not in re.search(r"\n    samgukyusa: \{ shots: \[[\s\S]*?\n    daeyaseong: \{", t).group(0)),
        ("ST.3 기벌포 해전 포격(ST.4 청해진에서 이동) · ST.4 천문령 매복", [r"g\.r40sea = st === 3 \?", r'kind: "cheonmun", x: ZONE_CAM\[2\] \+ 720', r"const r41Cheonmun = \(g, sg\) => \{", r'label: "당 수군 투석 포격!"']),
        ("ST.5 후삼국 통일 전용: 갈림길 이동 · 맹호 견훤(MB_AGUDA = 견훤 원화) · 애술(예약 원화 스킨) · 엔진 이름 차단", [r"R40_BRANCHES\[6\] = R40_BRANCHES\[5\];", r"delete R40_BRANCHES\[5\];", r'MB_AGUDA: "st05_boss_gyeonhwon"', r'"r41:aesul": "st05_mid_aesul"', r'r41SpawnNamed\(gg, "JURCHEN_CAV", "후백제 장수 애술", "r41:aesul"', r'name: r39MidName\(M, g\.zoneIdx, "name"\), detail: M\.toast\[1\]', r"\[\$\{mb\.name\}\]"]),
        ("ST.5 문구 분리: 방패 · 필살 대사 · 정수 해설 · 피니시 퀴즈 · 문제 은행 · 무기 유물 이름 · 성물 해금 스테이지", [r'shieldName: "개국 공신의 방패"', r"var r41QuizPool = \(pool, era, count\) => \{", r"var r41RelicText = \(stage\) => \{", r'if \(R\.id === "tripitaka"\) R\.stage = 6;', r"const L0 = r39MidQuizList\(g\.era\) \|\| \[\]; // \[R41 P3\]"]),
        ("ST.5 견훤 귀부 호위 → 일리천 합류(호랑이 오라 · 보스 타격) · 고창 / 귀부 컷신", [r'r41Ally\(g, "gyeon", p\.x - 110, p\.z \+ 20, \{ esc: true', r"e\.aura = true;", r'r40PlayCine\("gochang", offer\)', r'r40PlayCine\("gwibu", offer\)', r"const r41Claw = \(g, x, z, d, big\) => \{"]),
        ("ST.6 서희 담판 미니게임(정답 3문구 · 3연승 = 강동 6주 가호)", [r"var R41_SEOHUI = \[", r'ok: "우리는 고구려를 이은 나라다!"', r'ok: "중간에 여진족이 길을 막고 있다!"', r'ok: "압록강 동쪽 강동 6주를 달라!"', r"const r41MiniStart = \(kind\) => \{", r"if \(st\.mini\) return r41MiniStart\(st\.mini\);", r'name: "강동 6주 가호", takenK: 0\.85, atkK: 1\.1']),
        ("ST.6 4연전 연출: 귀주 남풍 · 별무반 신기군 · 처인성(부처님의 가호 · 김윤후의 화살) · 진포 화포", [r'"남풍이 분다!"', r'"별무반 신기군 돌격!"', r"stepBuddhaBarrier\(g, mid\);", r'"김윤후의 화살!"', r"const r41Jinpo = \(g, J\) => \{"]),
        ("부처님의 가호 = ST.6 3막 전용(최종 보스 결계 해제 · 대상 일반화)", lambda: has([r"r41BuddhaOn = \(g\) => false;", r"var r41BudOf = \(g\) => g\.r41bud \|\| g\.boss;", r"const b = r41BudOf\(g\); // \[R41 P3\]", r"if \(en\.fortress && en\.state !== \"DYING\"\) drawFortressDome\(en, g\);"]) and "target === g.boss && target.fortress" not in t),
        ("ST.7 동래성 60초 수성전 → 강제 암전 → 절망 3컷 · 구역 붙잡기", [r'X\.siege = \{ phase: "run", t: 0, max: 3600,', r"const r41SiegeEnd = \(g, X, S\) => \{", r'r40PlayCine\("imjin_despair", done\)', r"\} else if \(r41HoldZone\(g\)\) \{", r"const drawR41P3Hud = \(g, c\) => \{"]),
        ("ST.7 평양성 명 원군(예약 원화 · 실루엣 폴백) · 행주 화차 · 의병 봉기 3막 · 우키타 최종 보스", [r'r41Ally\(g, "ming", L0 - 30 - i \* 44', r"const r41Hwacha = \(g, H\) => \{", r"if \(up && zi === 2 && up\.phase === 0\) \{", r'bannerman: "st07_boss_ukita_b"', r"BOSS_POSE\.r41wajang = r41WajangBossPose;"]),
        ("아군 NPC 실제 피격: 예고 공격 · 보스 예고 · 총탄 · 돌격 → 넉백 · fall", [r"const r41AllyHurt = \(g, e, dmg, dir, how\) => \{", r"const r41AllyFall = \(g, e, how\) => \{", r"r41TeleAllies\(g, tl, o, teleInside\);", r"r41TeleAllies\(g, tl, b, teleInside\);", r'r41AllyHurt\(g, e, 1, s\.vx >= 0 \? 1 : -1, "shot"\);', r'en\.charge\.dir, "charge"\);']),
        ("적의 표적 고르기(아군 조준 · 조준 고정 · 기관포 진지)", [r"const r41Target = \(g, en, p\) => \{", r"const t41 = r41Target\(g, en, p\);", r"tgt41: en\._r41t && en\._r41t\.r41", r"const q41 = tl\.tgt41 \? tl\.tgt41\.r41 \? tl\.tgt41 : null : p;"]),
        ("아군의 표적에 최종 보스 포함(r40Near) · 보스 타격의 안전 경로", [r"const b41 = g\.boss; // \[R41 P3\]", r"if \(en === g\.boss\) return r41AllyHitBoss\(g, en, k\);", r"const r41AllyHitBoss = \(g, b, k\) => \{"]),
        ("ST.9 우금치 농민군: 불사 좀비(if (alive > 2)) 삭제 · 소모 돌격 웨이브 · 실제 체력 2~3 · 앞으로 기운 몸 · 방향 히스테리시스", lambda: has([r"const r41NongStep = \(g, e\) => \{", r'N\.waves % 2 \? "보국안민!" : "우금티 고개를 넘자!"', r"hp: 2 \+ \(i \+ N\.waves\) % 2", r"const r41Face = \(g, e, dir\) => \{", r'ACTOR_SPEC\.st08_nongmin_a\.opt41 = \["run2", "atk"\];', r"rot: o\.rot \|\| 0, lift: o\.lift \|\| 0"]) and "if (alive > 2)" not in t),
        ("ST.10 김좌진 능동 AI: 적 · 보스 사격 + 6초마다 point 일제사격(170px 후퇴 대기 삭제)", lambda: has([r"const r41Kjj = \(g, e\) => \{", r"r41Kjj\(g, e\); // \[R41 P3\]", r"const r41KjjVolley = \(g, e, J\) => \{", r"J\.vt = 360;"]) and "Math.abs(g.boss.x - e.x) < 170" not in t),
        ("ST.8 2부 양요: 포수 고정 · 어재연 교대 · 미군 지휘관 보스 · 수자기", [r'R41_GUN_STAGE = \{ 12: "posu", 9: "posu", 10: "ssang" \};', r"R41_HERO2_ON = R39_CUR_STAGE === 12 && g\.zoneIdx >= 2;", r'mech: "st08_boss_us"', r'if \(st === 12\) r40Ent\(g, "st09_sujagi", ZONE_CAM\[3\] \+ 180']),
        ("DEV 훅 r41stage · r41info · r41texts", [r"r41stage: \(no, leg\) => \{", r"r41info: \(\) => \{", r"r41texts: \(\) => \{"]),
    ],
    4: [
        ("스테이지 전용 BGM 2곡(R35_BGM 15 「개국의 북소리」 · 18 「파랑새」) + 스테이지 → 곡 번호 표", [r'R35_BGM\[15\] = \{ f: "st05_wanggeon", t: "개국의 북소리", a: \[0\.1, [\d.]+\], b: \[[\d.]+, [\d.]+\] \};', r'R35_BGM\[18\] = \{ f: "st09_bluebird", t: "파랑새", a: \[0\.1, [\d.]+\], b: \[[\d.]+, [\d.]+\] \};', r"var R41_BGM_STAGE = \{ 5: 15, 8: 18 \};"]),
        ("필드 곡 고르기: 스테이지 전용 곡 우선(r41BgmKey) · 다음 스테이지의 곡 미리 받기", [r"if \(m\) bgmEra = r41BgmKey\(\+m\[1\]\);", r"const next41 = \(era\) => \{", r"load\(next41\(era\)\);"]),
        ("스테이지가 바뀌면 곡을 다시 고른다 · 전용 곡 스테이지는 컷신 동안에도 이어 튼다", [r"if \(g\.bgmKey41 !== k41\)", r'if \(state2 === "PLAYING" \|\| r41BgmCine\(state2\)\) \{']),
        ("mp3 2곡이 디스크 · MANIFEST · pack41.json(sha256)에 있음", lambda: _bgm_ok()),
    ],
    5: [
        ("절망 3컷 자막: 코 · 귀 훼손은 정유재란(1597) 때의 일로 시기를 밝힘", r"뒷날 정유재란 때에는 전공의 증거라며 코와 귀까지 베어 갔다"),
        ("서희 담판 답 카드 DOM 버튼(세로 화면 대비 · 새 CSS 클래스 없음)", r'"data-testid": "mini-cards"'),
        ("풀트랙 BGM 10곡 + 엔딩곡 · 12스테이지 전용 곡 표", [r'R35_BGM\[21\] = \{ f: "st01_prehistoric", t: "[^"]+", full: true, g: 0\.\d+, len: [\d.]+ \};', r'R35_BGM\[40\] = \{ f: "shinsi_ending"', r"var R41_BGM_END = 40;", r"Object\.assign\(R41_BGM_STAGE, \{ 1: 21, 2: 22, 3: 23, 4: 24, 6: 26, 7: 27, 9: 30, 10: 31, 11: 28, 12: 28 \}\);"]),
        ("fullLoop 엔진: 표지음 건너뜀 · 끝 0.6초 페이드 겹침 · 보스 무중단(+10%) · 미리 받지 않음 · 엔딩곡", [r"c\.t0 = T\.full \? 0 : findMark\(b\);", r"var R41_FULL = \{ fade: 0\.6, bossK: 1\.1,", r"if \(cur && cur\.era === era && cur\.full\) \{", r"if \(R35_BGM\[n\] && R35_BGM\[n\]\.full\) return 0;", r'else if \(state2 === "VICTORY" && R35_BGM\[R41_BGM_END\] && !g\.r40rush\) want = "ending";']),
        ("굽기 보정(파편 지우기 · 조각 붙이기) · 실측 poseDX · 총기 리그(MANIFEST r41)", [r"r41FixAll\(A\.files, poses, imgs\);", r"r41FixAll\(M\.files, poses, imgs\);", r"weapon: spec && spec\.weapon \|\| r41GunRig\(A\) \|\| null,", r"R41\.poseDX\[r41ActorKey\(A\)\]", r"await r41LoadGuns\(H41, man\.files"]),
        ("총기 리그 그리기(몸 앞 · 뒤 층) · 총구 원점 · 반동 · 쌍권총", [r"if \(A\.weapon && A\.weapon\.gun41\) return drawR41Rig\(A, P, p, g, 0\);", r"drawR41Rig\(HA, p\._poseLast, p, g, 1\);", r"const Z = r41MuzPt\(g, p, dir, yOff\);", r"p\._r41kick = \{ t0: performance\.now\(\), ms: R41_GUNFX\.kickMs,", r"if \(fr\.length >= 7 && showTier >= 2\)"]),
        ("전투 안무(atk_prep 3틱 → atk3 / atk4_heavy / atk5_fin · air_atk · ult_cast)", [r"var R41_CHOREO = \{ prepT: 3, hold: 14, ult: 30 \};", r"if \(A\.choreo41 && !shoot\) \{ const C41 = r41Choreo\(A, p\);", r"if \(plan\.r41\) return r41AttackPose\(o, p, plan\);", r'r41PoseSeq\(g, p, "atk4_heavy", 20\);', r'r41Pose\(g, p, \["ult_cast"\], R41_CHOREO\.ult, 3\);']),
        ("콤보 FX · 필살 컷인 / 대형 FX(몸 뒤 층) · 보스 배너(시계 시간으로 지움 · 입력 잠금 없음)", [r"r41ComboFx\(g, p, step\);", r"r41FinFx\(g2, pp\);", r"if \(drawR41Cutin\(g\)\) return;", r"r41BackFx\(g, R41_RO\.v, visL, visR\);", r"var R41_BANNER = \{ ms: 1500, slide: 600, guard: 2600 \};", r"drawR41Banner\(g, c\)"]),
        ("ST.11 최종 사령관(alignWalk) · 새 배경 · 병종 갈래 · 개틀링 통째 스왑", [r'st11_boss_final1945: \{ role: "boss", kind: "mech", poses: \["idle", "slash", "gun", "burst", "hit"\], extra: \["walk"\],[^\n]*alignWalk: true', r"BOSS_POSE\.mech = r41FinalPose\(BOSS_POSE\.mech\);", r'"st04_bg_cheonmun"', r'"st05_bg_geumsansa"', r'"st08_bg_jeongmyo"', r'"st09_bg_jeonju"', r'var R41_MOB_ACT = \{ 4: \{ 3: "khitan" \} \};', r"const f41 = mv41 \? [^\n]*R41_GAT\.full && firing"]),
        ("타이틀 키아트 · HUD 초상화 · 프롭 원화 · 성물 13 / 유물 webp · 무기 보상 12", [r"bg/title_keyart_r41\.webp", r'"data-testid": "hud-face"', r'"data-testid": "hud-danbi"', r"var R41_PROP = \{", r'\{ id: "uibomb", n: 13,', r'relicIconUrl = \(id\) => ASSET_BASE \+ "relic/" \+ id \+ \(r41Has\(', r'var R41_WEAPON_REWARD = \{ 4: \["st04_w_t2_cheonmun", "st04_w_t3_jujak"\]']),
        ("아트 373장(마스터 289 + 패치 24장 + 최종 30장 − 대체 1 + 엔딩 10장 + 그랜드 피날레 새 10장 + P5-M 새 14장 · 교체 26장 · P5-S 성물 발동 15장) + BGM 12곡 + P5-M 녹음 22: pack41 = 디스크 = MANIFEST · 리터치 29 · 고아 파일 0 · 원본 정리 · 파생 수치(r41)", lambda: _p5_assets_ok()),
        # ── P5-B(최종 통합 마감 · tools/r41/r41_p5b.py)
        ("P5-B 레벨 기반 콤보 단수(3단 → Lv.6 4단 → Lv.10 5단 — P5-D 에서 12 → 10) · 무기 등급 선행 해금(TI.2 / TI.3) · 공명 ×1.12", [r"var R41_COMBO = \{ lv4: 6, lv5: 10, tier4: 2, tier5: 3, resoK: 1\.12 \};", r"r41Lv = \(g\) => \{ const m = r41ComboSt\(g\)\.max;", r"dmgRatio = r9\.ratio \* r41ResoK\(g\);", r"SKILL_UNLOCKS\[R41_COMBO\.lv4\] = \{", r"SKILL_UNLOCKS\[R41_COMBO\.lv5\] = \{", r"delete SKILL_UNLOCKS\[4\];", r"const r41ComboWatch = \(g\) => \{"]),
        ("P5-B 콤보 3 · 4 · 5단 타격 계층(히트스톱 5.4 / 7.2 / 9f = 90 / 120 / 150ms · 셰이크 · 킥 · 줌 · 수묵 굵기 / 겹)", [r"3: \{ stop: 5\.4, trauma: 0\.62, kick: 6,", r"4: \{ stop: 7\.2, trauma: 0\.9, kick: 9,", r"5: \{ stop: 9, trauma: 1, kick: 12,", r"r41StepPunch\(g, p, p\.facing, finHit, heavyHit\);", r"r41StepFeel\(g, p, step, hitAny\);", r"const SK41 = r41StepInk\(g, p\);", r"r41InkEcho\(g, p, o, e, SK41, now\);", r"p\._r41fin5 = last;"]),
        ("P5-B 척준경(ST.6): 공격 간격 ×0.8 · 선딜 단축 · 연속 베기(cleave_hit) · 선봉 돌파(charge 2격) · 청룡 3연 파동(dragon_stance)", [r"var R41_CHEOK = \{ stage: 6, durK: 0\.8,", r"r41CheokT\(g, T, step\);", r"if \(r41Cheok\(\)\) r41CheokCleave\(g, p\);", r"if \(r41Cheok\(\)\) r41CheokDash\(g, p\);", r"if \(r41Cheok\(\)\) r41CheokRam\(g\);", r"if \(r41Cheok\(\)\) r41CheokDragon\(g, true\);", r"if \(r41Cheok\(\)\) r41CheokDragon\(g, false\);"]),
        ("P5-B 스테이지 압박(ST.6 · ST.7): 재공격 · 예고 · 동시 공격 · 엇박자 마디(원거리 → 근접 → 특수) · 증원 돌격 · 동래성 총공세", [r"6: \{ cdK: 0\.72, teleK: 0\.92,", r"7: \{ cdK: 0\.74, teleK: 0\.9,", r'var R41_BEAT = \["ranged", "melee", "special"\];', r"r41PressSpawn\(g, en\);", r"\* R38_MOB_CD_K \* \(en\.r41cdK \|\| 1\)\);", r"en\.r41teleK && t\.t > 12", r"const r41PressTick = \(g\) => \{", r"siege: \[1200, 2400, 3120\]"]),
        ("P5-B 미구현 연결 4건: 이성계 저격 전경 원화 · 최종 사령관 전용 패턴 / 페이즈 표 · 김좌진 walk · 행주 백성 투석", [r"r41SnipeFg\(S, N, now, pull\); // \[R41 P5\] P5-F", r"const r41F45Sig = \(g, b, p, pat\) => \{", r"if \(r41F45Sig\(g, b, p, pat\)\) return;", r'if \(tl\.fx && tl\.fx\.indexOf\("f45"\) === 0\) return r41F45Fx\(g, b, tl\);', r"const P = r41F45Phase\(g, b, n\) \|\| FINAL_BOSS_PHASES\[n\];", r'r41HasPose\(e, "walk"\) \? "walk"', r"if \(K\.thrower\) r41StoneThrow\(g, e, en,", r"overlay\.push\(\(o\) => drawR41P5b\(g, o\)\);"]),
        ("P5-B 최종 사령관 문구: 전용 예고 7종 · 기갑 대장군의 낱말(장갑 · 동력로 · 광선 · 해머) 없음", lambda: _f45_text_ok()),
        ("P5-B UI: 스킨 범위 · K.O. 우측 상단 엠블럼 · 누적 구간 7단 · 화면 중앙 콜아웃 · 콤보 단수 표시 · 옛 시작 토스트 대체", [r'<style id="r41-ui">', r'"data-r41ui": "1"', r"r41KoEl\(hud\), ", r"r41ComboEl\(hud\), ", r"r41PadPips\(hud\),", r"r41CallEl\(r41Call, gameState\),", r"r41OnEngageP5b\(g, zi\);", r"var R41_KO_DOM = true;", r"R41_KO_MILE\.push\(500, 750, 1000\);", r"if \(!R41_CALL\.on\) setStageToast\(", r"var R41_CALL = \{ on: true, ms: 1900,"]),
        ("P5-B UI 스킨 CSS(tools/r41/r41_css.css)가 빌드에 그대로 들어감 · 콜아웃은 pointer-events: none", lambda: _css41_ok()),
        # ── P5-C(R41-Patch-24: 영웅 14장 교체 + 왕건 · 척준경 전용 FX 10장 · tools/r41/r41_p5c.py)
        ("P5-C 전용 FX 표(왕건 ST.5 · 척준경 ST.6) · 크기 · 스테이지 묶음 목록(MANIFEST 에 있을 때만 받는다)", [r'5: \{ who: "wanggeon", swap: true, glow: 0, arc: "r41_fx_wanggeon_combo3", heavy: "r41_fx_wanggeon_slash_arc", fin: "r41_fx_wanggeon_combo5", shock: "r41_fx_wanggeon_shock", ult: "r41_ultfx_wanggeon_dragon", ult2: "r41_ultfx_gyeonhwon_tiger" \}', r'6: \{ who: "cheok", swap: false, drop: \{ cleave: "arc", ram: "charge", storm: "cleave", dragon: "cleave" \}, glow: 1, arc: "r41_fx_cheok_combo3", charge: "r41_fx_cheok_charge", cleave: "r41_fx_cheok_cleave", spark: "r41_fx_cheok_spark", ult: "r41_ultfx_cheok_dragonfang" \}', r"r41_fx_wanggeon_combo3: 0\.66,", r"r41_ultfx_cheok_dragonfang: 1 \}\);", r"const fx0 = r41StageFx;\s*r41StageFx = \(stage\) => \{"]),
        ("P5-C 콤보 3 · 4 · 5단 · 강타 섬광: 전용 FX 우선(없으면 공통 FX 로 돌아간다)", [r"const e = r41HfxCombo\(g, p, step, k\) \|\| \(step === 3 \? r40Fx\(\"r41_fx_combo3_arc\"", r"if \(r41HfxFin\(g, p\) \|\| r40Fx\(\"r41_fx_combo5_crater\"", r"\(r41HfxSpark\(x, z, y, F\) \|\| r40Fx\(\"r40_hit_spark\"", r"const r41Hfx = \(key\) => \{", r"return SA && SA\.fx\[H\[key\]\] \? H\[key\] : null;"]),
        ("P5-C 돌진 · 대참격: 왕건 겹 참격(몸을 따라감) + 충격 고리 / 척준경 관통(charge) — P5-D: 2격 · 연속 베기의 원화는 걷고 파동 섬광은 필살에서만", [r"r41HfxDash\(g, p\); // \[R41 P5\] P5-C", r"r41HfxDashHit\(gameRef\.current\); // \[R41 P5\] P5-C", r"r41HfxRam\(gg, pp, hit\); // \[R41 P5\] P5-C", r"r41HfxCleave\(gg, pp, k, hit\); // \[R41 P5\] P5-C", r"r41HfxPulse\(gg, cx, pp\.z, i\); \} // \[R41 P5\] P5-C", r"if \(f\.fol\) \{ f\.x = f\.fol\.x \+ f\.fdx; f\.z = f\.fol\.z; \}", r"S\.translate\(f\.fol \? f\.fol\.x \+ f\.fdx : f\.x, \(f\.fol \? f\.fol\.z : f\.z\) - f\.y\);", r"S\.drawImage\(FX\.img, -FX\.w \* f\.ax, -FX\.h \* f\.ay, FX\.w, FX\.h\);"]),
        ("P5-C 필살: 전용 대형 FX 우선(왕건 금룡 · 척준경 용아) · 둘째 칸(견훤의 맹호 — 용호 합격) · 4시대 원화 FX 4종 바꿔 끼우기", [r'const own41 = r41Hfx\("ult"\);', r"const nm = own41 \? own41\.slice\(10\) : R41_ULTFX\[R39_CUR_STAGE\];", r"r41HfxUlt\(g, p, trueUlt, own41, SA\);", r'const key41 = s41 \? "r41ultArt2" : "r41ultArt";', r'if \(!r41HfxSwap\("cleave", "arc"\)\) pushArtFx\("fx_armor_break"', r'if \(!r41HfxSwap\("ram", "heavy"\)\) pushArtFx\("fx_fortress_ram"', r'if \(r41HfxSwap\("dragon", ult \? "ult" : "heavy"\)\)', r'else if \(!\(ult && r41Hfx\("ult"\)\)\) pushArtFx\("fx_azure_dragon"', r'if \(r41HfxSwap\("storm", "heavy"\)\) r41HfxBurst\(g, p, false\); else pushArtFx\("fx_blade_storm"']),
        ("P5-C 교체된 영웅 14장의 파생 수치: poseDX(김유신 · 왕건 12자세 · 양헌수 atk1 · 홍범도 hit) · 총기 리그(양헌수 atk1 손 · 홍범도 hit gx / gy) · 조각 붙이기 0건", lambda: _p5c_derive_ok()),
        ("P5-C DEV 훅 r41p5c · r41hfxReset", [r"r41p5c: \(\) => \{ const g = gameRef\.current, H = R41_HFX\[R39_CUR_STAGE\] \|\| null,", r"r41hfxReset: \(\) => \{"]),
        # ── P5-D(오너 피드백 외과 패치 · tools/r41/r41_p5d.py)
        ("P5-D 제거: 청해진 컷씬(정의 · 배치 · ST.3 말풍선 문장) 없음 — 퀴즈 은행의 청해진 문항은 유지", lambda: "cheonghaejin" not in t and "청해진을 세워 해적을 몰아냈지요" not in t and "828 · 청해진" not in t and "청해진" in t),
        ("P5-D 제거: 사각파 비프 / 박자음 — 대체 표(R41_SND) · 낮은 나팔 · 폴백 차단 · 컷씬 비프 큐 0", lambda: _p5d_beep_ok()),
        ("P5-D 제거: MEGA CRASH(처리기 · 상수 · Q 키 · 동시 입력 · 버튼 · 안내 글) 없음 — megaCrash 소리 정의 · g.ultSelfHit 는 보존 · 12칸 = 링 2 + 아이템 6 + 막기 4", lambda: _p5d_crash_ok()),
        ("P5-D 버그: heroTitle 의 '(임시 원화: …)' 꼬리표 없음(임경업 · 양헌수) · 광복 연출 / 색 복원은 마지막 스테이지 전용", lambda: "임경업 (임시 원화" not in t and "양헌수 (임시 원화" not in t and len(re.findall(r"if \(g\.era === 6 && r41IsFinal\(\)\) \{", t)) == 2 and "if (targetEra < 6 || !r41IsFinal()) {" in t and "var r41IsFinal = () => !r41NextId(R39_CUR_STAGE);" in t),
        ("P5-D 버그: 녹두장군(내부 8) 도트 장면 — 시대 묶음 유지 · 다음 스테이지의 시대 묶음 미리 받기 · 스테이지 원화 관문(수묵 가림막 · 최대 20초)", [r"releaseEraAssets\(r41EraKeep\(targetEra\)\);", r"if \(e41n && e41n !== g\.era\) loadEraAssets\(e41n, g\.quality\.dpr \|\| 1\);", r"loadEraAssets\(r41EraOf\(st6\), r40Dpr\(\)\);", r"if \(r41GateCheck\(g, syncRef\.current\.gameState\)\) \{ acc = 0; renderScene\(\); return; \}", r"if \(r41GateCheck\(g, sync\.gameState\)\) \{ // \[R41 P5\] P5-D 스테이지 원화 관문", r"var R41_GATE = \{ on: false, open: false, key: \"\", t0: 0, max: 20000,"]),
        ("P5-D 척준경 FX 절제(한 동작 = 원화 FX 한 장 · 섬광 한 타 한 장) · 도깨비 톤 표기 / 소리 · 필살(용아)은 그대로", lambda: _p5d_cheok_ok()),
        ("P5-D ST.5 1막 공산 전투: 구역 압박(r41Press) · 포위 물결(기병 한 쌍 + 방패 정예) · 신숭겸 후위 호위 · 대사", [r"var R41_GONGSAN = \{", r"press: \{ cdK: 0\.7, teleK: 0\.9, spdK: 1\.1, atk: 2,", r"R39_CUR_STAGE === R41_GONGSAN\.stage && R41_ZI\.v === R41_GONGSAN\.zone \? R41_GONGSAN\.press : null", r"const r = r41SsgGuard\(g, e\);", r"r41GongsanTick\(g\);", r"r40Say\(e, R41_GONGSAN\.ssg\.say\.in, 170\);", r"등 뒤는 이 신숭겸이 막겠습니다"]),
        ("P5-D 스테이지 진입 = Lv.1(레벨 · 경험치 · 공격력 기준치 · powerAtEraStart) · +110 이월 / 출격 레벨 보정 없음 · 레벨업 회복 25%", lambda: all(k in t for k in ["r41StageLv1(g.stats, targetEra);", "var r41StageLv1 = (st, era) => { st.level = 1; st.exp = 0; st.maxExp = R41_LV.exp0; st.atk = r41BaseAtk(era); st.powerAtEraStart = st.atk + st.level * 38; return st; };", "st.hp = Math.min(st.maxHp, st.hp + Math.round(st.maxHp * R41_LV.healK));", "var R41_LV = { healK: 0.25,"]) and "g.stats.atk += 110" not in t and "(r41No(stage) - 1) * 2 + 1" not in t and "st.hp = st.maxHp;\n        sfx(\"levelup\");" not in t),
        ("P5-D 연격 해금 강조: 화면 중앙 대형 콜아웃(4단 연격 해금 / 5단 피니시 해금 + 누르는 법) · 첫 적중 슬로 12 · HUD '다음 단까지 N격파'", [r"r41UnlockCall\(g, C\.max, how\);", r'4: \{ title: "4단 연격 해금", key: \["J", "×4"\],', r'5: \{ title: "5단 피니시 해금", key: \["J", "×5"\],', r"if \(step >= 4\) r41FirstHit\(g, p, step\);", r"g\.slowMo = Math\.max\(g\.slowMo \|\| 0, R41_UNLOCK\.slow\);", r"var R41_UNLOCK = \{\s*slow: 12, ms: 2300,", r'"data-testid": "unlock-callout"', r'"data-testid": "hud-combo-next"', r"next41: r41NextStep\(g\),", r"\(r41Call\.ms \|\| R41_CALL\.ms\) \+ 40\);"]),
        ("P5-D UI: 영문 콤보 등급 표시 제거 → K.O. 엠블럼의 연격 수 · 전투 중 연표 접기 · 세로 화면 말풍선 고정 띠 · 캔버스 팝업 동시 상한", lambda: "comboRank.title" not in t and "comboRank.rank" not in t and all(k in t for k in ['"data-testid": "hud-combo-hit"', '"data-r41fight": gameState === "PLAYING" && hud.zoneState === "LOCKED" ? "1" : "0",', "{ const B41 = r41BubbleFit(bx, by, t.w, t.h); bx = B41.x; by = B41.y; }", "if (R41_LAYOUT.wide) return { x: Math.max(lo, Math.min(hi, bx)), y: by };", "var R41_POP = { num: 10, numCrowd: 8, text: 3 };", "if (num41 && n41 >= (crowd41 ? R41_POP.numCrowd : R41_POP.num))", "num41: typeof value === \"number\","])),
        ("P5-D UI 스킨 원칙: 네온 번짐(0 0 Npx) 0 · 상시 애니메이션 0(infinite 없음) · 이중 outline 0 · 크래시 버튼 규칙 없음 · col-span-4 / 6 정의", lambda: _p5d_css_ok()),
        ("P5-D DEV 훅 r41p5d · r41gate · r41lv1 · r41kills", [r"r41p5d: \(\) => \{ const g = gameRef\.current, st = g\.stats,", r"r41gate: \(on\) => \{", r"r41lv1: \(\) => \{", r"r41kills: \(n\) => \{"]),
        # ── P5-E(최종 통합 · tools/r41/r41_p5e.py · 아트 R41-Final-Art-30)
        ("P5-E 최종 아트 30장: 디스크 = pack41 = MANIFEST(R41-Final-Art-30) · 대체된 왕건 용 FX 제거 · 김원봉 손 좌표 정정(muz41) · 김좌진 idle(접지선 470)", lambda: _p5e_final_ok()),
        ("P5-E 왕건: 천명 · 고려 개국 대참격 · 대사 앞머리 교체 · 금청 팔레트 · 전용 대형 FX(unify) · 일섬 스테이지 덮어쓰기 · 나팔 + 내려찍기 · 맹호 연계", [r'ultName: "천명 · 고려 개국 대참격"', r'ultQuote: "“하늘의 명이 고려에 있다', r"R41_PAL\.cheonmyeong = \{", r'R41_STAGE\[5\] = Object\.assign\(\{\}, R41_STAGE\[5\], \{ theme: "cheonmyeong" \}\);', r'R41_HFX\[5\] = Object\.assign\(\{\}, R41_HFX\[5\], \{ ult: "r41_ultfx_wanggeon_unify" \}\);', r'R41_ULTFX\[5\] = "wanggeon_unify";', r"const nm = r41SpecialName\(\) \|\|", r"else if \(r41Wg\(\)\) r41WgRoar\(ult\);", r'sfx\("thudCrush"', r'"천명 · 맹호 합격!"']),
        ("P5-E 척준경 컷인 · 김원봉 slide(짧은 먹 잔상) · crossfire(4 · 5타 교차 연사 킥백) · 그림 총구(muz41) · 총구 FX", [r'R41_CUTIN\[6\] = "cheok";', r'r41Pose\(g, p, \["slide", "atk_prep"', r'name: "slide" \}\); \} // 짧은 먹 잔상', r'r41Pose\(g, p, \["crossfire", "atk4_heavy"', r"noRecoil: !\(cf41 && d === f0\)", r'if \(r41Pose\(g, p, \["crossfire"\], 6, 0\)\)', r"const M41 = HA \? r41Muz41\(HA, name, dir !== p\.facing \? 1 : 0\) : null;", r"if \(pistol\) r41KwbShotFx\(g, p, dir, r41MuzPt\(g, p, dir, o\.y\)\);"]),
        ("P5-E 새 전장 배경: 내부 12 구역 0 · 1 병인양요 / 2 · 3 신미양요 · 내부 9 간도 협곡 · 'bg_' 이름 규칙(스테이지 묶음 = 원화 관문)", [r'plates: \["bg_st12_byeongin", "bg_st12_byeongin", "bg_st12_shinmi", "bg_st12_shinmi"\]', r'plates: \["bg_st09_gando", "bg_st09_gando", "bg_st09_gando", "bg_st09_gando", "bg_st09_gando"\]', r"const k = typeof r41PlatePath === \"function\" \? r41PlatePath\(nm, stage\)"]),
        ("P5-E 컷씬 19장 연결: 오프닝 7(1 · 7 · 8-1 · 8-2 · 9 · 10 · 11) · 엔딩 3(1 · 2 · 3) · 중간 6(공산 → 고창 → 귀부 · 서희 2 · 230년) · 최종 = 태극기(liberation_01 / 02 는 P5-H 에서 은퇴 · 참조 0)", lambda: _p5e_cine_ok()),
        ("P5-E 최종 엔딩 골격(샷은 P5-H): 엔딩곡 갈래(CINEMA) · 퀴즈 건너뛰기와 무관 · 감사 첫 3초 건너뛰기 막기 · VICTORY 문구 · 옛 26초 샷 비움(김구 금지 규칙은 P5-H 에서 해제)", lambda: _p5e_fin_ok()),
        ("P5-E 개틀링 G1 ~ G6: 부채꼴 쓸어 쏘기 15 ~ 18발 · 엇박자(R41_PRESS 8 · r41cdK) · 진지 증설 · MG 동시 2 · 일렬 소사 · 지휘 패턴 · aggroMg 0.55 · 이동식 포대", [r"var R41_MG = \{ stages: \{ 8: 1, 9: 1, 10: 1 \}, t: \[60, 72\], n: \[15, 18\]", r"if \(tl\.fan41\) r41FanTele\(ctx, tl\);", r"o\.mgFire = r41MgFireOf\(g, o, tl\) \|\|", r"if \(F\.sw41 \? r41MgSweep\(g, en, F\) : F\.t % 4 === 0\)", r"R41_PRESS\[8\] = \{", r"\* \(en\.r41cdK \|\| 1\)\); // \[R41 P5\] P5-E G2", r"R39_CUR_STAGE === 9 \|\| R39_CUR_STAGE === 10 \? 2 : 1", r"if \(r41GatHazard\(g, p, push\)\) return;", r'R40_BOSS_PAT\[8\] = \["slash", "bombard", "gatcmd", "charge", "slash", "stomp"\];', r"aggroMg: st === 8 \? 0\.55 : 0\.3", r'move1: "assets/mob/st08_gatling_move1\.webp"', r"const f41 = mv41 \?"]),
        ("P5-E 활시위 B1 ~ B5: 'sfx_' 큐 = 녹음 엔진(무음 폴백) · ajibaldo 1.0초 당김 · 저격 ready → run 당김 · 판정 = 쏘기 · 명중 / 회피 컷씬 = 활 · 저격의 alarm · bad · shot 0", lambda: _p5e_bow_ok()),
        ("P5-E 퀴즈 Q1 ~ Q6: 2지선다 셔플 · 스테이지 4문항 풀(12스테이지 × 2 추가) · 스테이지 꼬리표 우선 · 선후 / OX 섞기 · 전설 시험 최근 제외 + 오답 노트", [r"const q = r41ShuffleMid\(list\[idx\]\);", r"var R41_MIDQ_EXTRA = \{", r"r41StageFirst\(shuffle\(pool\.filter", r"return typeof r41MixExam === \"function\" \? r41MixExam\(out41, era, bank, rnd\) : out41;", r"const qs = r41LegendDraw\(g, 3\);", r"g\.r41hardRecent = qs\.map", r"sv\.cracks\.wrongQuiz"]),
        ("P5-E DEV 훅 r41p5e · r41finSkip · r41exam · r41legend · r41mid · r41gatCmd · r41hazard", [r"r41p5e: \(\) => \{", r"r41finSkip: \(\) => \{", r"r41exam: \(n, hard\) =>", r"r41legend: \(\) =>", r"r41mid: \(\) =>", r"r41gatCmd: \(\) =>", r"r41hazard: \(\) =>"]),
        # ── P5-F(실플레이 외과 패치 · tools/r41/r41_p5f.py)
        ("P5-F 알림 벨 제거: buddhaChime 무음 · relicAwaken / levelup = 낮은 북(thudHeavy 피치 고정) · coin = 붓 스침 — 표에 차임으로 가는 이름 없음", lambda: 'buddhaChime: "", relicAwaken: { to: "thudHeavy", v: 0.6, r: 1, fr: 0.56 } };' in t and 'r: Q41.fr || (o && o.r || 1) * Q41.r };' in t and 'to: "buddhaChime"' not in t),
        ("P5-F 5단(질풍연참 · 피니시) = R37 녹음만(sword_slash 연사 · 낮은 sword_cut_hit · 1시대 stone_axe) · 합성 swing / dash / breath · R35 폴백 없음 · r37Hit 보존 구간 무변경", [r'key = fin \? \(era1 \? "sfx_stone_axe_heavy" : "sfx_sword_cut_hit"\) : \(era1 \? "sfx_stone_axe_hit" : "sfx_sword_slash"\);', r"r41fRushSnd\(k, last\); // \[R41 P5\] P5-F", r'else if \(r41fRushHit\(cs >= lastStep \? "heavy" : "light", null, target\)\) ;', r'if \(!r41fRushHit\("sever", null, target\)\) r37Hit\("sever", null, target\);', r'if \(!r41fRushHit\("flurry"\)\) r37Hit\("flurry"\);', r"if \(r41fRushOn\(\)\) R41F_STAT\.rush\.breathCut\+\+; else sfx\(\"breath\"\);"]),
        ("P5-F 졸라맨 제거: c40Fig · c40Crowd = 그리지 않음 · 서희 담판 = 원화 seohui_02(→ 01 → 수묵) · 플레이 폴백 4곳 = 먹 번짐 · 저격 전경 폴백 없음", lambda: all(k in t for k in ["c40Fig = (S, x, y, s, o) => { R41F_STAT.fig++; };", "c40Crowd = (S, x0, x1, y, n, s, o, seed) => { R41F_STAT.crowd++; };", "r41fMiniBg(S, M, now);", 'const p2 = c41Art("seohui_02"), p1 = c41Art("seohui_01");']) and t.count("r41fInk(S, ") == 4 and "c40Fig(S, 720 + wob" not in t),
        ("P5-F 컷씬 자막: 문장 끝 두 줄(r41fCap) · CSS keep-all · balance · pre-line · line-height 1.6", lambda: '"data-testid": "cinema-cap" }, r41fCap(V.cap),' in t and "word-break:keep-all;overflow-wrap:break-word;text-wrap:balance;white-space:pre-line;line-height:1.6" in t),
        ("P5-F 콤보 해금 감속: 격파 목표의 50% / 80%(최소 40 / 70) · 무기 등급 선행 = 그 문턱의 80% · 배너는 격파 문턱에서 · HUD 남은 격파 · 레벨업 회복 6%", [r"var R41F_GATE = \{ on: true, k4: 0\.5, k5: 0\.8, min4: 40, min5: 70, tierK: 0\.8 \};", r"const byLv = lv >= C\.lv5 && kills >= K\.k5 \? 5 : lv >= C\.lv4 && kills >= K\.k4 \? 4 : 3;", r"R41_LV\.healK = 0\.06;", r"else r41fAnnounce\(g, C\.max\);", r"R41F_STAT\.ann\.held\+\+; return; \}", r"\(step === 5 \? C\.k5 : C\.k4\) - \(g\.stats\.kills \|\| 0\)"]),
        ("P5-F ST.7 동래성 수성전: 압박 표 바꿔 끼우기(동시 공격 +4 · 재공격 ×0.58) · 받는 피해 ×1.5 · 조총 일제 사격(빈 줄 두 칸 탄막 좌우 2회) → 창칼 일제 돌격 · 고기 드랍 · 레벨업 회복 없음", [r"var R41F_SIEGE = \{ dmgK: 1\.5, volley: 270,", r"lanes: 8, laneGap: 22, shotSpd: 12, shotDmg: 90 \};", r"S\.gap41 = Math\.floor", r"cdK: 0\.58, teleK: 0\.82, spdK: 1\.16, atk: 4,", r"r41fSiegeTick\(g\); // \[R41 P5\] P5-F", r'if \(type === "MEAT" && r41fSiegeOn\(g\)\) \{ R41F_STAT\.siege\.meat\+\+; return; \}', r"r40TakenK\(g, heavy\) \* r41fSiegeK\(g\)\);", r"if \(r41fSiegeOn\(g\)\) R41F_STAT\.siege\.heal\+\+; else st\.hp ="]),
        ("P5-F 퀴즈 감사: OX = r41QuizPool → r41StageFirst · 9[1] 간도 참변 · 10[1] 국내 진공 작전(OSS) · 4[1] 해요체 · 꼬리표 = 정답 보기만 · 연월 비교", lambda: all(k in t for k in ["const pool = r41StageFirst(pool0);", "r41QuizPool(base, era, 3)", '"간도 참변", "삼둔자 전투")', '"국내 진공 작전", "윤봉길 의거")', "말갈 사람들이었나요?", "(q.opts || [])[q.a], q.exp].join", "var r41PairCmp = (a, b) =>"]) and "북로군정서를 이끈 장군은?\", \"김좌진\", \"권율\"" not in t and "말갈 사람이었을까?" not in t),
        ("P5-F releaseEraAssets: 4시대 전선 배경(D.bg.fronts)의 sky / ground 도 width = 0", lambda: "if (D.bg.fronts) for (const f of Object.values(D.bg.fronts)) if (f) { zero(f.sky); zero(f.ground); }" in t),
        ("P5-F DEV 훅 r41p5f · r41fCap · r41fRushTest", [r"r41p5f: \(\) => \{", r"r41fCap: \(s\) =>", r"r41fRushTest: \(\) =>"]),
        # ── P5-G(연출 2건 · tools/r41/r41_p5g.py)
        ("P5-G 김원봉 이동 잔상: 달리기 · 점프 · 회피 · 교차 연사 = 어두운 코트 잔상(shadow) · 은빛 / 혈홍 기류 띠(고정 링 버퍼 16) · 황금 탄피(고정 풀 24) · drawHeroEnt(보존 구간) 밖에서 그림",
         [r"r41gKwbTick\(g\); // \[R41 P5\] P5-G", r'if \(R41G_KW\.on\) r41gTrailDraw\(ctx, g, g\.player\); drawHeroEnt\(g, eObj, qt\); \}', r"r41gCasing\(g, p, dir, Z\); // \[R41 P5\] P5-G",
          r"every: \{ run: 3, air: 2, dash: 2, cross: 3 \}", r"caseN: 24, caseLife: 46", r'shadow: true, k41g: 1 \}']),
        ("P5-G 엔딩 그리기 엔진(P5-H 가 씀): Ken Burns(r41gKB) · 크로스페이드(paint41 · r41gFrame) · 명조 · 먹빛 · 금빛 불티 — 영웅 몽타주 · 필름 띠 · 호명 스크롤은 P5-H 에서 삭제",
         [r"if \(sh\.paint41\) \{ r41gFrame\(S, R, sh, t, now\);", r"var R41G_END = \{ xf: 0\.9,", r"var r41gKB = \(S, img, t, d, kb, alpha\) =>", r"var r41gText = \(S, txt, x, y, px, col, a, wt, sp\) =>", r"var r41gInk = \(S, t\) =>", r"var r41gEmbers = \(S, t, k\) =>"]),
        ("P5-G DEV 훅 r41p5g · r41gCineAt", [r"r41p5g: \(\) => \{", r"r41gCineAt: \(i, sec\) =>"]),
        # ── P5-H(최종 엔딩 「시공의 보고(1945 → 2026)」 · tools/r41/r41_p5h.py · 아트 R41-Ending-8)
        ("P5-H 엔딩 아트 10장: 디스크 = pack41 = MANIFEST(R41-Ending-8) · 새 원화 8장(v2 · 어두운 수묵 그래픽 노블 · 8장 모두 1920×1080 불투명) · 김좌진 atk1 / point R40 리터치(접지선 470 · guard 승인)", lambda: _p5h_art_ok()),
        ("P5-H 새 8샷 = 엔딩 4(4.0 · 4.0 · 4.5 · 6.5) + 감사 4(4.5 · 5.0 · 5.5 · 5.5) = 39.5초 · 원화 연결 · 하단 명조 문구 · 백범 단독 풀프레임(합성 오버레이 0) · 태극기 「신시(神市) : 시공의 수호자들」", lambda: _p5h_shots_ok()),
        ("P5-H 옛 엔딩 삭제: c41Faces · c41Scroll · 초상 / 영웅 표 · 호명 명단 · 감사 문구(결코 잊지 · 진심으로 감사 · 피와 눈물) · 몽타주 / 필름 띠 / 호명 스크롤 그리기 0", lambda: _p5h_gone_ok()),
        ("P5-H 연출: 크로스페이드 0.8초 · 엔딩 → 감사 크로스페이드(carry41 / xin41) · 시공 반전 와이프(1945 → 2026 연도 6단) · 자막 상자 숨김(data-fin41 · CSS) · keep-all 줄나눔 · r41WarmStage(10) 새 원화 미리 받기",
         [r"R41G_END\.xf = R41H\.xf;", r"var R41H = \{ xf: 0\.8,", r"!sh\.carry41\) \{ const o = ", r"prev = R\.i > 0 \? R\.shots\[R\.i - 1\] : sh\.xin41 && L41", r"if \(R\.i === 0 && !sh\.xin41\) c40Fade", r"years: \[1945, 1953, 1970, 1988, 2002, 2026\]",
          r'fin41: !!\(R40_CINE\[R\.key\] && R40_CINE\[R\.key\]\.fin41\) \}\);', r'"data-fin41": V\.fin41 \? "1" : "0",', r'\[data-testid="cinema"\]\[data-fin41="1"\] \[data-testid="cinema-cap"\]\{display:none\}',
          r'for \(const w of String\(txt\)\.split\(" "\)\)', r"for \(const p of R41H_WARM\) \{ r41Img\(p\); n\+\+; \}"]),
        ("P5-H ✦ 가림: Ken Burns 1.04배 오버스캔(r41hKB) · ✦ 자리를 따라가는 먹빛 모서리 비네트(r41hMark · v2 8장 + 태극기) · 모든 원화 샷이 r41hKB 로만 그린다",
         [r"var R41H = \{ xf: 0\.8, capY: 0\.865, px: 30, lh: 46, col: \"#f3ead7\", gold: \"#fde68a\", vig: 0\.58, os: 1\.04 \};", r"var R41H_MARK = \{ def: \[0\.914, 0\.868, 62, 150, 0\.9\], tribute_taegeuk: \[0\.9125, 0\.8435, 56, 140, 1\] \};",
          r"const o = R41H\.os, K = \[kb\[0\] \* o, kb\[1\] \* o, kb\[2\], kb\[3\], kb\[4\], kb\[5\]\];", r"r41hMark\(S, im, \(C40_W - w\) / 2 \+ px \* \(w - C40_W\) / 2, \(C40_H - h\) / 2 \+ py \* \(h - C40_H\) / 2, w, art, alpha\);",
          r"if \(im\) r41hKB\(S, im, t, d, kb, null, art\);", r'r41hKB\(S, dy, 0, 1000, kb, L\[1\], "end_seoul_day"\)', r'r41hKB\(S, im, t, 5500, \[1\.1, 1\.0, 0, 0, -0\.2, 0\.05\], e, "tribute_taegeuk"\)']),
        ("P5-H 그대로: 엔딩곡 갈래 · 감사 첫 3초 잠금(holdMs 3000) · 엔딩 건너뛰기 → 감사 · DEV 훅 r41p5h",
         [r'if \(state2 === "CINEMA" && last41 && g\.r41finCine\) want = "ending";', r"if \(C && C\.tribute41 && performance\.now\(\) - \(R\.trib41 \|\| 0\) < R41_FIN\.holdMs\)", r"if \(r41FinSkip\(R\)\) return;", r"r41p5h: \(\) => \{"]),
        # ── P5-I(최종 보스 3페이즈 강화 · 단비 「신시 어셈블」 · 김원봉 탄피 / 잔상 — tools/r41/r41_p5i.py · 새 에셋 없음)
        ("P5-I 김원봉: 탄피 ×1.8(16.2 × 6.5) · 먹 외곽선 #111 · 금빛 코어 · 튈 때 2프레임 글린트 · HD 오버레이 · 잔상 처음 불투명도 0.70",
         [r'var R41I_CASE = \{ w: 16\.2, h: 6\.5, ink: "#111", core: "#fffbeb", body: "#f59e0b", cap: "#b45309", glintF: 2, hd: true \};', r"if \(c\.y <= 0\) \{ c\.y = 0; if \(c\.b\+\+ < 1\) \{ c\.gl = c\.t;",
          r"for \(let i = 0; i < \(R41I_CASE\.hd \? 0 : K\.caseN\); i\+\+\)", r"if \(R41G_KW\.on\) overlay\.push\(\(o\) => r41iCases\(g, o\)\);",
          r"alpha: \{ run: 0\.7, air: 0\.7, dash: 0\.72, cross: 0\.7 \}", r'alpha: 0\.8 - i \* 0\.1, shadow: true, name: "slide"']),
        ("P5-I 최종 사령관: 체력 ×1.45 · 패턴 간격 ×0.78 · 3페이즈 검붉은 압도 결계(−85% · 하한 22%) · 피해 배율 / 하한 연결 · 마지막 스테이지 · 보스러시 제외",
         [r"stage: 10, hpK: 1\.45, cdK: 0\.78,", r"bar: \{ cut: 0\.85, floor: 0\.22, hold: 360, trig: 0\.25 \},", r"const r41iOn = \(g\) => R39_CUR_STAGE === R41I\.stage && r41F45On\(\) && r41IsFinal\(\) && !g\.r40rush;",
          r"r41iPhase\(g, b, n\); // \[R41 P5\] P5-I", r"const finalDmg = Math\.floor\(raw \* \(target\._r41i \? r41iDmgK\(target\) : 1\)\);", r"if \(b\._r41i\) r41iClamp\(b\); // \[R41 P5\] P5-I", r"r41iTick\(g\); // \[R41 P5\] P5-I"]),
        ("P5-I 신시 어셈블: 10영웅 표(자세 · T3 무기 · 전용 FX) · 0.65 ~ 0.75초 간격 · 15% 선까지 · 홍범도 = 결계 붕괴 · 대그로기 270틱 ×1.5 · 각성 100 · 회복 40% · 문구 · 연출 중 보호",
         [r"cast: 66, gaps: \[40, 42, 44, 41, 43, 45, 42, 40, 44\], life: 66, strikeAt: 22,", r"endHp: 0\.15, grog: \{ ticks: 270, dmgK: 1\.5 \}, heal: 0\.4,",
          r'line: \["더는 혼자 싸우게 두지 않아요!", "시공의 문을 전부 열게요!"\],', r'pop: "시공의 길이 열렸다! 마지막 일격을!",',
          r'key: "hunter", name: "대사냥꾼"', r'key: "yangeo", name: "양헌수 · 어재연"', r'key: "hong", name: "홍범도"', r"st\.ult = 100;\n      st\.hp = Math\.min\(st\.maxHp, st\.hp \+ Math\.round\(st\.maxHp \* R41I\.heal\)\);",
          r'if \(r41iProt\(g\)\) \{ R41I_STAT\.guardBlock\+\+; return "shield"; \}', r"else if \(ent\.k === \"CP\"\) \{ if \(!r41iHideCp\(g\)\) drawCompEnt\(g, eObj\); \}"]),
        ("P5-I 메모리 · 맨손 방지: 소환 그림은 r41Img 낱장(보스전 진입 때 미리 받고 격파 뒤 비움) · 무기 분리 6명은 R27_HUNTER / R26_HM / R26_CJG / MANIFEST r41.gun 리그로 T3 무기 · DEV 훅",
         [r"for \(const p of r41iPaths\(\)\) \{ if \(!R41_IMG\[p\]\) R41I_C\.own\.push\(p\); r41Img\(p\); \}", r"for \(const p of R41I_C\.own\) delete R41_IMG\[p\];",
          r'hunter: \{ img: "assets/weapon/era1_t3\.png", rig: \(\) => R27_HUNTER_FRAMES, pose: "atk3_2"', r'haemosu: \{ img: "assets/weapon/era2_t3\.png", rig: \(\) => R26_HM_FRAMES, pose: "summon_sky"',
          r'cheok: \{ img: "assets/weapon/era4_t3\.png", rig: \(\) => R26_CJG_FRAMES, pose: "dragon_stance"', r'gun: "st08_yangheonsu", pose: "ult_cast"', r'gun: "st09_eojaeyeon_h", pose: "ult_cast", fix: \[370, 198, -16, 0\]', r'gun: "st10_hongbeomdo", pose: "ult_cast"',
          r"r41p5i: \(\) => \{", r"r41iRig: \(\) => \{"]),
        # ── P5-J(아이폰 가로 실기 피드백 — tools/r41/r41_p5j.py · 새 에셋 없음)
        ("P5-J 모바일 UI: 상단 바(data-r41mob · 구역 · 하트) · SCORE / HI / 격파 / DEV → 일시정지 창 · 터치 용어(r41jK) · 1.3초 소형 토스트 · 퀴즈 94dvh 스크롤 + 2열",
         [r'"data-r41mob": \(R41J_MOBILE\.on = r41jMob\(\{ wide \}\)\)', r"eraData\.name\), r41jHdr\(hud, r39StageUi\)\)", r'"data-r41j-row": "score"', r"r41jPauseStats\(hud, Math\.max\(hiScore, hud\.score\)", r"ms: r41jMs\(R41_UNLOCK\.ms\)",
          r"setTimeout\(\(\) => setSkillBanner\(null\), r41jMs\(3700\)\)", r'max-h-\[94dvh\] overflow-y-auto", "data-r40-scroll": "1"', r"grid grid-cols-1 gap-2 r41j-qopts", r"\.r41j-qopts\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important", r"\.min-h-screen\{min-height:100vh;min-height:100dvh\}", r"var R41J_GRAB = \{"]),
        ("P5-J 성물 · 유물 스테이지 매핑(내부 id): 사당 R41J_ROOM · 전설 R41J_LEGEND · 호란 무기 별칭 · legend6_seal PNG",
         [r"const R = r41jRoom\(\{ era, st: R39_CUR_STAGE \}\)", r"const LR = r41jLegend\(R39_CUR_STAGE\) \|\| LEGEND_RELICS\[targetEra\];", r'R41_WEAPON_REWARD\[11\] = \["r41j_st11_t2", "r41j_st11_t3"\];', r"var R41J_PNG = \{ legend6_seal: true \}", r"R41_PROP\.relic\[r41jObjEra\(ro\)\]"]),
        ("P5-J 소리: 합성음 대체표(R41J_SND) · 합성 폴백 무음 · 징글 → 녹음 · 계측(r41jSyn) · 활 당김 / 발사 분리(bow41) · 불 루프 0.42 + 컷씬",
         [r"Object\.assign\(R41_SND, R41J_SND\);", r'r41jSyn\(fb, "fb"\);', r'if \(DEFS\[name\]\) r41jSyn\(name, "def"\);', r'if \(cmd === "jingle" && R41J_JINGLE\[arg\]\)', r"bow41\(kind, o\) \{", r"if \(r41jBowRoute\(sfxRef\.current, name, o\)\)", r"fire: 0\.42 \};", r"const AW = r41jAmb\(g, state2,"]),
        ("P5-J 화살 · 500 K.O. · 엔딩 49.5초 · ST.7 밸런스 · 우금치 진지 3 / 이동식 3 · 대조영 poseDX + amp 6",
         [r"c40Arrow = \(S, x, y, ang, len, col\) => \{", r"if \(st\.ko % R41J_KO\.every === 0\) r41jKoFire\(g, st\.ko\);", r"screenOverlay\.push\(\(c\) => r41jKoDraw\(g, c\)\);", r"var R41J_END = \{ vowD: 6000, taegukD: 9500,", r"0\.6 \* r39Mode\(\)\.drop \* r41jDropK\(\)", r"st\.exp \+= r41jExp\(g, 55\);",
          r"if \(r41jDropCut\(g\)\) return;", r"for \(const N of R41J_BAL\.st8Nests\) spawnEnemyAt", r"R41_GATX\.mobileAt = \[420, 840, 1260\];", r"var R41J_RUN = \{ amp: 6, pdx: \{ run: -2, run2: -3, run3: 2, run4: 10, run5: -2, run6: 1, run7: 2, run8: 18 \}", r"r41p5j: \(\) => \("]),
        # ── P5-M(본편 최종 — tools/r41/r41_p5m.py · 새 녹음 22 · 원화 22 · 송상현 정렬)
        ("P5-M 새 녹음 22(MP3 · build_sfx41 · sfx_manifest r41p5m 14역할 22파일) · 로더 .mp3 · 변주 / 연타 감쇠 · 갑옷(방패 · 가드 · 결계) / 쇳날(막기 · 저스트 패링) 구분 · 숨결 = 정기 폭발 · 활 = 팽팽한 시위 + 우는살",
         lambda: _p5m_sfx_ok()),
        ("P5-M 연결: 성물 현현 / 검기 / 문화 파동 / 불꽃 파편 / 인장 / 적장 띠 녹음 · 개틀링 연사 · 군민 위기 · 단비 포탈 2종 · 저격 draw1 ~ 3 · 화살 스프라이트 · 우금치 진지 · 수묵 UI · 엔딩 60.3초 · 송상현 228 · 왕건 보폭",
         [r"Object\.assign\(SMP, R41M_SMP\);", r"fetch\(`assets/sfx/\$\{r41mSmpFile\(SMP\[key\]\)\}`\)", r"if \(Q41\.vs\) \{ const M41 = r41mPick\(Q41, smpBuf, o\);", r'sfx\("parryJust"\);', r'sfx\("guardDeflect"\);',
          r'sfx\("relicManifest", \{ v: 1 \}\);', r'sfx\("swordWave", \{ v: 1 \}\);', r'sfx\("fireShard", \{ v: 1, r: 0\.88 \+ Math\.random\(\) \* 0\.3 \}\);', r'sfx\("sealShield", \{ v: 1 \}\);', r'sfx\("culturePulse", \{ v: 1 \}\);', r'sfx\("generalBand", \{ v: boss \? 1 : 0\.75',
          r"if \(tl\.mg && r41mMgShot\(g, o, tl\)\) ;", r"r41mTick\(g\); // \[R41 P5\] P5-M", r'sfx\("portalOpen1", \{ v: 1 \}\);', r'sfx\("portalOpen2", \{ v: 1 \}\);', r"if \(!r41mSnipeFg\(S, N, now, pull\)\) r41SnipeFg\(S, N, now, pull\);",
          r"const si41 = r41Img\(R41M_UI\.seal\);", r"const bg41 = r41mBandBg\(c, y, h, w, env\);", r'R41J_BOW_F\.draw = "assets/sfx/sfx_bow_draw_taut\.mp3";', r'R41J_BOW_F\.fly = "assets/sfx/sfx_r41_arrow_whistle\.mp3";', r'"assets/mob/st08_mg_nest_" \+ p \+ "\.webp"',
          r"R41L_SONG_FC\.idle = 228; R41L_SONG_FC\.rally = 228; R41L_SONG_FC\.defend = 228;", r"Object\.assign\(ACTOR_SPEC\.st05_hero\.poseDX, R41M_RUN\.pdx\);", r"var R41M_END = \{ d: 2900, semicon: \"폐허 위에 세운 기술 — 무역 1조 달러, 세계를 움직이는 K-반도체\.\", kpop: \"우리의 노래가 세계의 함성이 되어 울려 퍼진다\.\" \};",
          r"R41H_MARK\.end_semicon_2026 = \[", r"R41H_MARK\.end_kpop_2026 = \[", r"\.r41l-ht\{background:url\(assets/ui/r41_heart_ruby\.webp\)", r"\.r41l-shi\{background:url\(assets/ui/r41_badge_shi\.webp\)", r"r41p5m: \(\) => \{"]),
        ("P5-M 원화 22 · 송상현 정렬 3 · 녹음 22: pack41 sha256 = 디스크 · MANIFEST(r41 = R41-P5M-Final-22 / B1-Align-3 / SFX-22) · 왕건 run 8장 발끝 469 · 송상현 두 발 가운데 228 ± 2 · 발끝 469",
         lambda: _p5m_assets_ok()),
        ("P5-O 골드마스터 영웅 원화(R41-P5O-HeroGM 233장 = hero_fixed → FINAL_36 → GAIT_24): 디스크 = pack41 = MANIFEST · 파편 14장 0 · 김원봉 run / run5 키 405 ~ 412 · 발끝 469 · 잘림 0 · 분리 총기 숨김 + muz41 · 대조영 run poseDX 0 · hero 21MB대 이하",
         lambda: _p5o_ok()),
        ("P5-O 코드: 대사냥꾼 · 해모수 · 척준경 달리기 쥔 자리 이동(R41O_RUN_SHIFT) · DEV r41p5o",
         [r"var R41O_RUN_SHIFT = \{", r"\[\[R27_HUNTER_FRAMES, R41O_RUN_SHIFT\.hunter\], \[R26_HM_FRAMES, R41O_RUN_SHIFT\.haemosu\], \[R26_CJG_FRAMES, R41O_RUN_SHIFT\.cheok\]\]", r"r41p5o: \(\) => \{"]),
    ],
}

P5O = "R41-P5O-HeroGM"
P5S = "R41-P5S-Relic-FX-15"


def _p5o_view(files):
    """[P5-O] 골드마스터 영웅 원화가 다시 바꾼 자리: 옛 패치 점검은 앞 항목(prev)으로 보고(_p5o 표시), 디스크 대조는 P5-O 점검(_p5o_ok)이 맡는다.
    앞 항목이 없는 자리(R40 원화를 처음 바꾼 것)는 옛 장부에서 빠진다."""
    out = {}
    for k, e in files.items():
        sup = False
        while e is not None and e.get("patch") == P5O:
            sup = True
            e = e.get("prev")
        if e is not None:
            out[k] = dict(e, _p5o=sup)
    return out


def _p5o_ok():
    try:
        import importlib.util
        sp = importlib.util.spec_from_file_location("apply_o41", os.path.join(here, "apply_o41.py"))
        mod = importlib.util.module_from_spec(sp)
        sp.loader.exec_module(mod)
        import contextlib, io as _io
        with contextlib.redirect_stdout(_io.StringIO()):
            return bool(mod.verify())
    except Exception:
        return False


def _p5d_beep_ok():
    """사각파 비프: 대체 표가 있고, 지운 정의 · 폴백 · 컷씬 큐가 남아 있지 않다."""
    need = ['const R41_SND = { alarm: { horn: 1, gap: 3600 }, levelup: { to: "thudHeavy",', 'coin: { to: "whooshBlade",', 'go: { to: "missionGong",', 'orb: "", ui: "", bad: "",', 'sfx("relicAwaken", { v: 0.8 }); // [R41 P5] P5-D 기술 해금',
            "const r41Horn = (o) => {", 'missionGong: "", bombBlast: "explosion", buddhaBell: "ult", buddhaChime: "",', "if (DEFS[name]) DEFS[name]();", "const Q41 = R41_SND[name];"]
    gone = ['tone("square", 1180, 1180', 'tone("square", 840, 840', 'tone("square", 988, 988', 'tone("square", 200, 140', 'tone("square", 1320, 1180', 'tone("sine", 660, 660, 0.07', '[523, 659, 784, 1046].forEach', '[784, 988, 1319].forEach', "(DEFS[name] || DEFS.ui)()", 'missionGong: "levelup"', 'buddhaChime: "levelup"']
    cues = re.findall(r'\[\d+(?:\.\d+)?, "(?:levelup|alarm|guardUp|coin|orb|ui|bad|go)"', t)  # 컷씬 sfx 큐([초, 이름, …])
    return all(k in t for k in need) and not any(k in t for k in gone) and not cues


def _p5d_crash_ok():
    gone = ["triggerMegaCrash", "MEGA_CRASH", "megaLock", "megaCrashCount", "lastJumpPress", "MEGA CRASH", 'k === "q"']
    keep = ["megaCrash: () => {", "g.ultSelfHit", "col-span-6 py-2 rounded-xl border font-black text-xs flex items-center", "relative overflow-hidden col-span-4 py-2 rounded-xl border", "[data-r41ui] .col-span-4{grid-column:span 4/span 4}", "[data-r41ui] .col-span-6{grid-column:span 6/span 6}"]
    esc = lambda s: "".join(ch if ord(ch) < 0x80 else ("\\x%02X" % ord(ch) if ord(ch) < 0x100 else "\\u%04X" % ord(ch)) for ch in s)
    words = ["크래시", "메가 크"]
    return not any(k in t for k in gone) and all(k in t for k in keep) and not any(w in t or esc(w) in t for w in words)


def _p5d_cheok_ok():
    need = ['drop: { cleave: "arc", ram: "charge", storm: "cleave", dragon: "cleave" }', "if (H && H.drop && H.drop[what] && r41Hfx(H.drop[what])) {", "if (g41._spk41 === g41.tick) { R41_HFX_STAT.sparkCut++; return true; }",
            "const r41HfxRam = (g, p, hit) => { R41_HFX_STAT.dropped.ram2", "const r41HfxCleave = (g, p, k, hit) => { R41_HFX_STAT.dropped.cleave2", "if (ult) { addShock(cx, pp.z, P.primary, R, 16); r41HfxPulse(gg, cx, pp.z, i); }",
            "if (r41Cheok()) r41CheokRoar(ult); else if (r41Wg()) r41WgRoar(ult); else sfx(\"dragonRoar\");", "const nm = r41SpecialName() || (r41Cheok() ? R41_CHEOK_TXT.special : SPECIAL_NAME[g.era] || SPECIAL_NAME[1]);", 'var R41_CHEOK_TXT = { ult: "도깨비불 3연파!", pulse: "도깨비불 파동!",',
            "if (!r41Cheok() && r40Fx(\"r41_fx_combo4_cross\", p.x, p.z, p.y + 60,", "if (!r41Cheok() && r40Fx(\"r41_fx_combo4_cross\", cx, p.z, 70,", "if (!(r41Cheok() && g.tick - (g._fin41 == null ? -999 : g._fin41) < 50) && r40Fx(\"r41_fx_combo4_cross\", p.x, p.z, p.y + 40,", 'ult: "r41_ultfx_cheok_dragonfang" }']
    gone = ["청룡 승천 3연파!", "청룡 파동!", 'if (c) r41HfxPut("spark", p.x + f * 196', 'if (r41HfxPut("cleave", cx, p.z, p.y + 76', 'pushArtFx("fx_azure_dragon", p.x + p.facing * 30, p.z - p.y - 96, { k: "dragon", dur: 900']
    return all(k in t for k in need) and not any(k in t for k in gone)


def _p5e_final_ok():
    """최종 아트 30장: 디스크 sha256 = pack41 = MANIFEST(r41 표식) · 제거 1 · 김원봉 손 좌표 정정 · 김좌진 idle 교체(접지선)"""
    import hashlib
    try:
        M = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))
        man = M["files"]
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))
        V = _p5o_view(pack["files"])  # [P5-O] 김원봉 slide / crossfire = 골드마스터 원화로 다시 바뀜(옛 장부로 센다)
        F = {k: e for k, e in V.items() if e.get("patch") == "R41-Final-Art-30" or (e.get("patch") == "R41-Grand-Finale-26" and (e.get("was") or {}).get("pack") == "R41-Final-Art-30")}  # [P5-K] 척준경 컷인 = 그랜드 피날레 교체
        if len(F) != 30 or (M["r41"].get("final") or {}).get("files") != 30:
            return False
        for k, e in F.items():
            if e["_p5o"]:
                continue
            b = open(os.path.join(root, k.replace("/", os.sep)), "rb").read()
            if hashlib.sha256(b).hexdigest() != e["sha256"] or man[k].get("r41") != e["patch"] or man[k].get("bytes") != len(b):
                return False
        cats = {}
        for k in F:
            cats[k.split("/")[1]] = cats.get(k.split("/")[1], 0) + 1
        sl, cf, kj = man["assets/hero/st11_kimwonbong_slide.webp"], man["assets/hero/st11_kimwonbong_crossfire.webp"], man["assets/hero/st09_kimjwajin_idle.webp"]
        return (cats == {"bg": 3, "cine": 19, "fx": 3, "hero": 3, "mob": 2} and "assets/fx/r41_ultfx_wanggeon_dragon.webp" not in man
                and not os.path.exists(os.path.join(root, "assets", "fx", "r41_ultfx_wanggeon_dragon.webp"))
                and (sl["gx"], sl["gy"], cf["gx"], cf["gy"]) == (377, 210, 335, 119) and len(sl["muz41"]) == 2 and len(cf["muz41"]) == 2
                and kj.get("from") == "assets/hero/st10_kimjwajin_idle.webp" and kj.get("groundY") == 470 and pack["files"]["assets/hero/st09_kimjwajin_idle.webp"].get("retouch"))
    except Exception:
        return False


P5E_CINE_ART = ["open_st01", "open_st07", "open_st11", "open_st12", "open_st08", "open_st09", "open_st10", "end_st01", "end_st02", "end_st03",
                "cine_gongsan_sacrifice", "cine_gochang", "cine_gwibu", "cine_seohui_win", "cine_seohui_end", "cine_bridge230", "liberation_01", "liberation_02", "tribute_taegeuk"]


P5H_RETIRED = {"liberation_01", "liberation_02"}  # [P5-H] 새 엔딩에서 쓰지 않는다(디스크 · MANIFEST 에는 남김 · 코드 참조 0)


def _p5e_cine_ok():
    try:
        man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
        for a in P5E_CINE_ART:
            if ("assets/cine/r41_%s.webp" % a) not in man or (('"%s"' % a in t) == (a in P5H_RETIRED)):
                return False
        need = ['Object.assign(R41_OPENING, { 1: [{ cine: "open_st01" }], 7: [{ cine: "open_st07" }], 11: [{ cine: "open_st11" }], 12: [{ cine: "open_st12" }], 8: [{ cine: "open_st08" }], 9: [{ cine: "open_st09" }], 10: [{ cine: "open_st10" }] });',
                'Object.assign(R41_ENDING, { 1: [{ cine: "end_st01" }], 2: [{ cine: "end_st02" }], 3: [{ cine: "end_st03" }], 10: [{ cine: "liberation1945" }, { cine: "tribute" }] });',
                'if (st === 5 && zi === 1 && r40CineOk(g)) { addTimer(40, () => r40PlayCine("gongsan_sacrifice", offer)); return true; }',
                'R40_CINE.gwibu.shots[0].art41 = c41Art("cine_gwibu");', "스스로 말에서 내려 왕건 앞에 몸을 낮추었고", "if (!P41e && R39_CUR_STAGE === 1) r41Opening(g, 1);"]
        return all(k in t for k in need) and "cheonghaejin" not in t
    except Exception:
        return False


def _p5e_fin_ok():
    try:
        a = t.index("    liberation1945: { fin41: true, shots: [")
        b = t.index("    tribute: { fin41: true, tribute41: true, shots: [", a)
        c = t.index("\n  });", b)
        L, T = t[a:b], t[b:c]
        # [P5-H] 옛 26초 샷(초상 몽타주 · 호명 크레딧 · 감사 문구)은 비웠다 — 샷은 r41_mod_p5h.js 가 채운다 · '김구 언급 0' 규칙 해제
        need = ['if (state2 === "CINEMA" && last41 && g.r41finCine) want = "ending";', "if (!steps || !(r40CineOk(g) || r41FinCineOk(g))) return false;",
                "var R41_FIN = { stage: 10, holdMs: 3000, secs: 26,", "if (r41FinHold(R)) return;", "if (r41FinSkip(R)) return;", "var r41FinCineOk = (g) => R39_CUR_STAGE === R41_FIN.stage && r41IsFinal() && !g.r40rush && !g.r40noCine;"]
        esc = lambda s: "".join(ch if ord(ch) < 0x80 else ("\\x%02X" % ord(ch) if ord(ch) < 0x100 else "\\u%04X" % ord(ch)) for ch in s)
        return (L.strip() == "liberation1945: { fin41: true, shots: [] },".strip() and T.strip() == "tribute: { fin41: true, tribute41: true, shots: [] }"
                and all(k in t for k in need) and "shake" not in T and "flash" not in T.lower()
                and esc("열한 개의 전장, 수만 년의 시간을 건너 광복의 새벽에 닿았다!") in t and esc("여섯 시대를 건너") not in t)
    except Exception:
        return False


P5H_ART = ["end_joseon_guardians", "end_martyrs_gaze", "end_martyr_smile", "end_ruins_1950", "end_seoul_day", "end_korea_port", "end_seoul_night", "end_kimgu_smile"]


def _p5h_art_ok():
    """R41-Ending-8: 디스크 sha256 = pack41 = MANIFEST · 새 원화 8장 해상도 / 알파 · 김좌진 2장 = R40 리터치(guard 승인 · 접지선 470)"""
    import hashlib
    try:
        M = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))
        man = M["files"]
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))
        allow = json.load(open(os.path.join(here, "guard_allow41.json"), encoding="utf-8"))["manifest"]["retouched"]
        F = {k: e for k, e in _p5o_view(pack["files"]).items() if e.get("patch") == "R41-Ending-8" or (e.get("patch") == "R41-Grand-Finale-26" and (e.get("was") or {}).get("pack") == "R41-Ending-8")}  # [P5-K] 김좌진 atk1 = 그랜드 피날레 교체 · [P5-O] 김좌진 point = 골드마스터 티끌 정리(옛 장부로 센다)
        cine = ["assets/cine/r41_%s.webp" % a for a in P5H_ART]
        hero = ["assets/hero/st09_kimjwajin_atk1.webp", "assets/hero/st09_kimjwajin_point.webp"]
        if sorted(F) != sorted(cine + hero) or (M["r41"].get("ending") or {}).get("files") != 10:
            return False
        for k, e in F.items():
            if e["_p5o"]:
                continue
            b = open(os.path.join(root, k.replace("/", os.sep)), "rb").read()
            if hashlib.sha256(b).hexdigest() != e["sha256"] or man[k].get("r41") != e["patch"] or man[k].get("bytes") != len(b):
                return False
        sizes = [man[k]["size"] for k in cine]
        return (sizes.count("1920x1080") == 8 and all(not man[k].get("alpha") and man[k].get("src") == "R41-Ending-8-v2" and man[k].get("style") == "shinsi-dark-sumie-graphic-novel" for k in cine)
                and all(F[k].get("retouch") and F[k]["retouch"]["was"] != F[k]["sha256"] and k in allow and man[k].get("groundY") == 470 and man[k].get("alpha") for k in hero)
                and all(not F[k].get("was") for k in cine))
    except Exception:
        return False


def _p5h_shots_ok():
    try:
        a = t.index("  R40_CINE.liberation1945.shots = [\n    r41hShot(")
        b = t.index("  R41_FIN.secs = Math.round(", a)
        S = t[a:b]
        L, T = S[:S.index("  R40_CINE.tribute.shots = [")], S[S.index("  R40_CINE.tribute.shots = ["):]
        durs = lambda s: [int(x) for x in re.findall(r"(?:r41hShot\(|\{ d: )(\d+),", s)]
        lines = ["수백 년의 어둠 앞에서도, 흔들리지 않은 눈빛.", "이름과 청춘을 다 바쳐 버텨 낸 밤.", "그날, 당신들이 끝내 보지 못한 내일을—", "“오직 한없이 가지고 싶은 것은, 높은 문화의 힘이다.”",
                 "보고 계십니까.", "우리가, 이렇게 지켜 냈습니다.", "신시(神市) : 시공의 수호자들"]
        arts = ['r41hShot(4000, "end_joseon_guardians"', 'r41hShot(4000, "end_martyrs_gaze"', 'r41hShot(4500, "end_martyr_smile"', 'art41: c41Art("end_ruins_1950")', 'A(c41Art("end_seoul_day"))',
                'r41hShot(4500, "end_korea_port"', 'r41hShot(5000, "end_seoul_night"', 'r41hShot(5500, "end_kimgu_smile"', 'art41: c41Art("tribute_taegeuk")']
        man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
        return (durs(L) == [4000, 4000, 4500, 6500] and durs(T) == [4500, 5000, 5500, 5500] and all(x in S for x in lines) and all(x in t for x in arts)
                and "carry41: true, wipe41: true" in L and "{ xin41: true })" in T and '"우리가, 이렇게 지켜 냈습니다.", () => { R41H_STAT.kimgu++; }), { kimgu41: true })' in T
                and not any(k in t for k in ("r41hKimgu", "R41H_KIMGU", "kimguA", "kimguFade", "globalAlpha = lit"))
                and all(("assets/cine/r41_%s.webp" % x) in man for x in P5H_ART) and "김구" in S)
    except Exception:
        return False


def _p5h_gone_ok():
    gone_defs = ["var c41Faces", "var c41Scroll", "var R41_FIN_FACES", "var R41_TRIBUTE_NAMES", "var c41Black", "var R41G_HEROES", "var r41gFrame1", "var r41gMontage", "var r41gStrip", "var r41gMont ", "var R41G_TRIB", "var r41gScroll", "var r41gTaeguk", "var r41gFilm", "var r41gArt "]
    gone_txt = ["결코 잊지 않겠습니다", "진심으로 감사합니다", "그분들의 피와 눈물", "이 땅을 지켜 내신", "주먹도끼의 그날부터 광복의 새벽까지", "R41_FIN_FACES.push(", "portrait_st08_eojaeyeon.webp\");"]
    esc = lambda s: "".join(ch if ord(ch) < 0x80 else ("\\u%04X" % ord(ch)) for ch in s)
    return not any(k in t for k in gone_defs) and not any(k in t or esc(k) in t for k in gone_txt) and not re.search(r"(?<!// )\bc41Faces\(|\bc41Scroll\(|r41gMontage\(|r41gScroll\(", t)


def _p5h_cut_frag(frag):
    import importlib.util
    mods = {}
    for n in ("build41", "r41_p5h"):
        sp = importlib.util.spec_from_file_location(n, os.path.join(here, n + ".py"))
        mods[n] = importlib.util.module_from_spec(sp)
        sp.loader.exec_module(mods[n])
    Bd = mods["build41"].Build(frag)
    mods["r41_p5h"].p5h_strip_p5e(Bd)
    return Bd.s


def _p5e_bow_ok():
    try:
        need = ['const r41Bow = (name, o) => {', 'if (String(q[1]).indexOf("sfx_") === 0) r41Bow(q[1], q[2]); else sfx(q[1], q[2]);', 'sfx: [[0.4, "breath", { v: 0.8 }], [1.0, "sfx_bow_draw", { v: 1 }]]',
                'N.phase = "run"; r41Bow("sfx_bow_draw"', 'r41Bow("sfx_bow_shoot", { v: N.res === "miss" ? 0.75 : 1.05 });', '[[0.05, "sfx_bow_shoot", { v: 1 }], [0.3, "killcam"', '[1.6, "sfx_bow_shoot", { v: 1 }]']
        gone = ['sfx(N.res === "miss" ? "bad" : "shot");', 'setStateNow("SNIPE");\n      sfx("alarm");', '[2.6, "guardUp"', '[0.05, "shot", { v: 1 }]', '[1.6, "shot", { v: 1 }]']
        # 새 컷씬 큐는 녹음만(비프 이름 0)
        frag = open(os.path.join(here, "r41_mod_p5e.js"), encoding="utf-8").read()
        frag = _p5h_cut_frag(frag)  # [P5-H] 옛 엔딩 몽타주 · 크레딧 · 샷을 빌드에서 걷어 낸 것과 같게
        cues = set(re.findall(r'\[\d+(?:\.\d+)?, "([A-Za-z_0-9]+)"', frag))
        ok_cues = {"buddhaBell", "warHorn", "warCry", "missionGong", "buddhaChime", "relicAwaken", "gunRifle", "bombBlast", "thudCrush"}
        retry = re.search(r'N\.t0 = now \+ R40_SNIPE\.ready; r40SnipeCap\("[^"\n]*", N\); \}', t)
        return all(k in t for k in need) and not any(k in t for k in gone) and cues <= ok_cues and bool(retry) and frag in t
    except Exception:
        return False


def _p5d_css_ok():
    try:
        css = open(os.path.join(here, "r41_css.css"), encoding="utf-8").read()
        glow = re.findall(r"(?<!0 )(?<![\d.])0 0 [1-9]\d*px", css)  # 번짐 = 가로 · 세로 0 + 흐림 N('0 0 0 1px' 같은 실선 고리는 번짐이 아니다)
        return not glow and "infinite" not in css and "outline:1px" not in css and "outline-offset" not in css and "from-pink-500" not in css and ".col-span-4{" in css and ".col-span-6{" in css and "r41cbreso" not in css and "r41kospin" not in css and "r41koflare" not in css
    except Exception:
        return False


def _bgm_ok():
    import hashlib
    try:
        man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))["files"]
        for f in ("assets/bgm/st05_wanggeon.mp3", "assets/bgm/st09_bluebird.mp3"):
            b = open(os.path.join(root, f.replace("/", os.sep)), "rb").read()
            if f not in man or man[f].get("bytes") != len(b) or pack.get(f, {}).get("sha256") != hashlib.sha256(b).hexdigest():
                return False
        return True
    except Exception:
        return False


def _f45_text_ok():
    m = re.search(r"\n  var R41_F45 = \{[\s\S]*?\n  \};", t)
    if not m:
        return False
    blk = m.group(0)
    labels = re.search(r"labels: \{([^}]*)\}", blk)
    return bool(labels) and len(re.findall(r'f45[a-z]+: "', labels.group(1))) == 7 and not re.search(r"장갑|동력로|광선|해머|기관총", blk)


def _css41_ok():
    try:
        css = open(os.path.join(here, "r41_css.css"), encoding="utf-8").read().rstrip("\n")
        return css in t and bool(re.search(r"\.r41-call\{[^}]*pointer-events:none", css)) and bool(re.search(r"\.r41-ko\{", css))
    except Exception:
        return False


def _p5m_sfx_ok():
    """P5-M 새 녹음: 22 MP3 가 디스크 · pack41 · MANIFEST · sfx_manifest(r41p5m) 에 있고, 빌드 표가 그 이름을 쓴다"""
    try:
        sm = json.load(open(os.path.join(root, "assets", "sfx", "sfx_manifest.json"), encoding="utf-8"))
        keys = [k for k, e in sm.get("keys", {}).items() if isinstance(e, dict) and e.get("cat") == "r41p5m"]
        kf = sorted(f for k in keys for f in sm["keys"][k].get("files", []))
        man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
        mp3 = sorted(k for k in man if k.startswith("assets/sfx/") and k.endswith(".mp3") and man[k].get("r41") == "R41-P5M-SFX-22")
        want = ["sfx_armor_hit_01", "sfx_armor_hit_02", "sfx_guard_deflect_01", "sfx_guard_deflect_02", "sfx_combo5_burst_01", "sfx_combo5_burst_02", "sfx_bow_draw_taut", "sfx_r41_relic_manifest", "sfx_r41_sword_wave_01", "sfx_r41_sword_wave_02", "sfx_r41_culture_pulse",
                "sfx_r41_fire_shard", "sfx_r41_seal_shield_01", "sfx_r41_seal_shield_02", "sfx_r41_general_band", "sfx_r41_gatling_burst_01", "sfx_r41_gatling_burst_02", "sfx_r41_civilian_panic_01", "sfx_r41_civilian_panic_02", "sfx_r41_arrow_whistle", "sfx_r41_portal_open_01", "sfx_r41_portal_open_02"]
        files = ["assets/sfx/%s.mp3" % w for w in want]
        ok_disk = all(os.path.exists(os.path.join(root, f.replace("/", os.sep))) for f in files)
        used = all(('"%s.mp3"' % w) in t or ("assets/sfx/%s.mp3" % w) in t for w in want)
        table = all(k in t for k in ['guard: { to: "armorHit1", vs: ["armorHit1", "armorHit2"]', 'guardDeflect: { to: "guardDeflect1"', 'parryJust: { to: "guardDeflect2"', 'breath: { to: "combo5Burst1", vs: ["combo5Burst1", "combo5Burst2"]',
                                     'gatlingBurst: { to: "gatlingBurst1"', 'civilianPanic: { to: "civilianPanic1", vs: ["civilianPanic1", "civilianPanic2"], v: 0.5, r: 1, gap: 6000 }'])
        return len(keys) == 14 and kf == sorted(f.split("/")[-1] for f in files) and (sm.get("r41p5m") or {}).get("count") == 22 and mp3 == sorted(files) and ok_disk and used and table and "Object.assign(R41_SND, R41M_SND);" in t
    except Exception:
        return False


def _p5m_assets_ok():
    import hashlib
    try:
        import numpy as np
        from PIL import Image
        man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))["files"]
        V = _p5o_view(pack)  # [P5-O] 왕건 달리기 8장 = FINAL_36 으로 다시 바뀜(옛 장부로 센다 · 발끝 469 는 새 원화에서 잰다)
        F = [k for k, e in V.items() if e.get("patch") == "R41-P5M-Final-22"]
        A = [k for k, e in V.items() if e.get("patch") == "R41-P5M-B1-Align-3"]
        S = [k for k, e in pack.items() if k.startswith("assets/sfx/") and k.endswith(".mp3") and man.get(k, {}).get("r41") == "R41-P5M-SFX-22"]
        if len(F) != 22 or len(A) != 3 or len(S) != 22:
            return False
        for k in F + A + S:
            b = open(os.path.join(root, k.replace("/", os.sep)), "rb").read()
            if hashlib.sha256(b).hexdigest() != pack[k]["sha256"] or man[k].get("bytes") != len(b):
                return False
        if any(man[k].get("r41") != (P5O if V[k]["_p5o"] else V[k]["patch"]) for k in F + A):
            return False
        for n in ["run", "run2", "run3", "run4", "run5", "run6", "run7", "run8"]:
            a = np.asarray(Image.open(os.path.join(root, "assets", "hero", "st05_hero_%s.webp" % n)).convert("RGBA"))[..., 3]
            if int(np.where((a > 24).any(axis=1))[0].max()) != 469:
                return False
        for n in ["idle", "rally", "defend"]:
            a = np.asarray(Image.open(os.path.join(root, "assets", "npc", "st07_songsanghyeon_%s.webp" % n)).convert("RGBA"))[..., 3] > 24
            ys = np.where(a.any(axis=1))[0]
            if int(ys.max()) != 469:
                return False
            from scipy import ndimage
            low = a.copy(); low[:425] = False
            lab, nn = ndimage.label(low)
            if nn < 1:
                return False
            sz = ndimage.sum(low, lab, range(1, nn + 1))
            big = [i + 1 for i in np.argsort(sz)[::-1][:2]]
            cx = []
            for i in big:
                yy, xx = np.where(lab == i)
                b = yy.max()
                cx.append(xx[yy >= b - 5].mean())
            if abs(sum(cx) / len(cx) - 228) > 2:
                return False
        return True
    except Exception:
        return False


def _p5_assets_ok():
    import hashlib
    try:
        M = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))
        man, R = M["files"], M.get("r41") or {}
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))["files"]
        art = [k for k in pack if not k.startswith("assets/bgm/") and not k.startswith("assets/sfx/")]  # [P5-M] 새 녹음 22 + 표(sfx_manifest.json)는 아트가 아니다
        # [R41 P5-C] R41-Patch-24: 아트 289 → 299(새 FX 10) · pack41 301 → 311. 교체 14장은 pack41 의 patch · was 로, MANIFEST 의 r41 표식으로 추적한다
        # [R41 P5-E] R41-Final-Art-30: 아트 299 → 328(새 29 + 김좌진 idle 교체 1 − 대체된 왕건 용 FX 1) · pack41 311 → 340 · 리터치 16(김좌진 idle = R40 원화 교체)
        # [R41 P5-H] R41-Ending-8: 아트 328 → 338(새 엔딩 원화 8 + 김좌진 atk1 / point R40 리터치 2) · pack41 340 → 350 · 리터치 16 → 18 · MANIFEST 1056 → 1064
        # [R41 P5-K] R41-Grand-Finale-26: 아트 338 → 351(새 10 + 궁예 컷씬 3 R40 리터치) · 교체 15(앞 패치 · 마스터 자리) · pack41 350 → 363 · 리터치 18 → 21 · MANIFEST 1064 → 1074
        # [R41 P5-M] R41-P5M-Final-22 · B1-Align-3 · SFX-22: 아트 351 → 373(새 14 + 왕건 run 8 R40 리터치) · 송상현 3장 재정렬(그랜드 피날레 자리) · pack41 363 → 408(+ 녹음 22 · 표 1) · 리터치 21 → 29 · MANIFEST 1074 → 1110
        sfx = [k for k in pack if k.startswith("assets/sfx/")]
        if len(sfx) != 23 or (R.get("sfx") or {}).get("mp3") != 22:
            return False
        # [R41 P5-O] R41-P5O-HeroGM: 영웅 원화 233장 교체(앞 패치 · 마스터 자리 100 + R40 원화 133 리터치 — 새 파일 0) · pack41 408 → 541 · 아트 373 → 506(장부 항목) · 리터치 29 → 162 · MANIFEST 1110 그대로
        # [R41 P5-S] R41-P5S-Relic-FX-15: 성물 발동 시트 13 + 아이콘 테두리 · 배너 바탕 2 = 새 파일 15 · pack41 541 → 556 · 아트 506 → 521 · MANIFEST 1110 → 1125 · 패치 316 → 331(추가 63 → 78)
        s15 = [k for k in pack if pack[k].get("patch") == P5S]
        if len(s15) != 15 or any(pack[k].get("was") or pack[k].get("retouch") for k in s15) or (R.get("p5s") or {}).get("files") != 15:
            return False
        if len(pack) != 556 or len(art) != 521 or R.get("art") != 521 or R.get("bgm") != 12 or R.get("retouched") != 162 or sum(1 for e in pack.values() if e.get("retouch")) != 162:
            return False
        o5 = [k for k in pack if pack[k].get("patch") == P5O]
        if len(o5) != 233 or any(not pack[k].get("was") for k in o5) or (R.get("p5o") or {}).get("files") != 233:
            return False
        P = R.get("patch") or {}
        if P.get("files") != 331 or P.get("replaced") != 253 or P.get("added") != 78 or P.get("base") != 289:
            return False
        pack = {k: e for k, e in _p5o_view(pack).items() if e.get("patch") != P5S}  # 아래는 P5-O 앞의 패치 장부(108장)를 옛 기준 그대로 센다(P5-S 새 파일 15 제외)
        pt = [k for k in pack if pack[k].get("patch")]
        rep = [k for k in pt if pack[k].get("was")]
        P = {"files": 108, "replaced": 42, "added": 66, "base": 289}
        gfw = lambda n: sum(1 for k in pt if pack[k]["patch"] == "R41-Grand-Finale-26" and (pack[k].get("was") or {}).get("pack") == n)  # 앞 패치 원화를 다시 바꾼 자리
        gmw = lambda n: sum(1 for k in pt if pack[k]["patch"].startswith("R41-P5M-") and (pack[k].get("was") or {}).get("pack") == n)  # [P5-M] 송상현 3장 = 그랜드 피날레 자리 재정렬
        if (len(pt) != 108 or len(rep) != 42 or P.get("files") != 108 or P.get("replaced") != 42 or P.get("added") != 66 or P.get("base") != 289
                or sum(1 for k in pt if pack[k]["patch"] == "R41-P5M-Final-22") != 22 or sum(1 for k in pt if pack[k]["patch"] == "R41-P5M-B1-Align-3") != 3
                or sum(1 for k in pt if pack[k]["patch"] == "R41-Final-Art-30") + gfw("R41-Final-Art-30") != 30 or sum(1 for k in pt if pack[k]["patch"] == "R41-Ending-8") + gfw("R41-Ending-8") != 10
                or sum(1 for k in pt if pack[k]["patch"] == "R41-Grand-Finale-26") + gmw("R41-Grand-Finale-26") != 25):
            return False
        if any(pack[k]["was"].get("sha256") == pack[k]["sha256"] for k in rep) or any(man[k].get("r41") != (P5O if pack[k]["_p5o"] else pack[k]["patch"]) for k in pt):
            return False
        pack = json.load(open(os.path.join(here, "pack41.json"), encoding="utf-8"))["files"]
        if sum(1 for k in man if man[k].get("r41") == "R41-Ultimate-289") != 190 or len(man) != R.get("totalFiles") or len(man) != 1126:  # [v1.0] + 타이틀 곡 title_main.mp3
        #  # [P5-O] 마스터 자리 75장이 R41-P5O-HeroGM 으로 → 190  # [P5-M] 1074 → 1110(원화 새 14 · 녹음 22)  # [P5-K] 마스터 자리 10장(대조영 run 8 · 김원봉 컷인 · 전설 6 인장)이 R41-Grand-Finale-26 으로
            return False
        for f, e in pack.items():
            b = open(os.path.join(root, f.replace("/", os.sep)), "rb").read()
            if f not in man or man[f].get("bytes") != len(b) or e.get("sha256") != hashlib.sha256(b).hexdigest():
                return False
        if any("_h_idle" in k for k in man) or any(os.path.exists(os.path.join(root, d)) for d in ("_incoming_r41", "_incoming_bgm", "_incoming_patch24", "_incoming_final30", "SHINSI_R41_FINAL_ART.zip")) or "assets/fx/r41_ultfx_wanggeon_dragon.webp" in man or "assets/fx/r41_ultfx_wanggeon_dragon.webp" in pack:
            return False
        return len(R.get("gun") or {}) == 4 and len(R.get("poseDX") or {}) == 9 and len(R.get("erase") or {}) == 5 and len(R.get("fix") or {}) == 0 and max(R["sync"]["st04_hero"]["slidePx"]) <= 8
    except Exception:
        return False


def _p5c_derive_ok():
    """교체된 14장: MANIFEST r41 의 파생 수치가 손 판독표(pose_center41.json) · 리그 표(rig41.json) · 패치 메타(gx / gy)와 맞는가"""
    try:
        M = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))
        man, R = M["files"], M.get("r41") or {}
        PC = json.load(open(os.path.join(here, "pose_center41.json"), encoding="utf-8"))
        RG = json.load(open(os.path.join(here, "rig41.json"), encoding="utf-8"))
        six = ["atk_prep", "atk3", "atk4_heavy", "atk5_fin", "air_atk", "ult_cast"]
        for actor, poses in (("era3_hero", six), ("st05_hero", six), ("st08_yangheonsu", ["atk1"]), ("st10_hongbeomdo", ["hit"])):
            for p in poses:
                if R["poseDX"][actor][p] != PC["axis"][actor] - PC["center"][actor][p] or abs(R["poseDX"][actor][p]) > 90:
                    return False
        if [k for k in PC["fix"] if k != "note"] or R.get("fix"):
            return False
        ya, hb = man["assets/hero/st08_yangheonsu_atk1.webp"], man["assets/hero/st10_hongbeomdo_hit.webp"]
        G = R["gun"]
        # 양헌수 atk1 = 손 실측(리그 표 그대로) · 홍범도 hit = 패치 메타의 gx / gy 그대로
        if G["st08_yangheonsu"]["frames"]["atk1"] != RG["heroes"]["st08_yangheonsu"]["frames"]["atk1"] or G["st08_yangheonsu"]["src"]["atk1"] != "hand":
            return False
        if G["st10_hongbeomdo"]["frames"]["hit"][:2] != [hb["gx"], hb["gy"]] or G["st10_hongbeomdo"]["src"]["hit"] != "manifest":
            return False
        return (ya["gx"], ya["gy"], hb["gx"], hb["gy"]) == (271, 194, 254, 223) and ya.get("replaces") == "R41-Ultimate-289" and hb.get("replaces") == "R41-Ultimate-289"
    except Exception:
        return False


for ph in range(1, phase + 1):
    for label, pat in NEED.get(ph, []):
        if pat is None:
            if label.startswith("HUD 보스명"):
                chk(f"P{ph} {label}", len(re.findall(r"const eObj = ERAS_DATA\[g\.era - 1\] \|\| ERAS_DATA\[0\];", t)) == 0 and len(re.findall(r"const eObj = eraObjOf\(\); // \[R41 P1\]", t)) == 2)
            elif label.startswith("동시 활성 상한"):
                m = re.search(r"var R41_STAGE = \{([\s\S]*?)\n  \};", t)
                caps = [int(c) for c in re.findall(r"cap: (\d+)", m.group(1))] if m else []
                nz = [c for c in caps if c]
                ok = bool(nz) and all(14 <= c <= 30 for c in nz) and 18 in nz and any(25 <= c <= 30 for c in nz) and "const CAP = r41Cap(g);" in t and "alive < (r41Cap(g) || 99)" in t
                chk(f"P{ph} {label}", ok, "상한 " + ",".join(map(str, sorted(set(nz)))))
            continue
        chk(f"P{ph} {label}", pat() if callable(pat) else has(pat))

# ── ③ 정적 CSS(Tailwind JIT 없음 — 새 클래스는 tools/r40/r40_css.css · tools/r41/r41_css.css 에 직접)
print("== ③ 정적 CSS 클래스 점검 ==")
srcs = sorted(os.path.join(here, f) for f in os.listdir(here) if re.match(r"r41_(app|mod|draw)_p\d+[a-z]?\.js$|r41_p\d+[a-z]?\.py$", f))
r2 = run([os.path.join(here, "..", "r40", "css_audit.py"), os.path.join(root, "index.html")] + srcs)
miss = [ln for ln in r2.stdout.splitlines() if ln.startswith("MISSING")]
chk("css_audit(R41 UI 클래스가 모두 정적 CSS 에 있음)", r2.returncode == 0, (r2.stdout.strip().splitlines() or [""])[0] + ("" if not miss else " · " + " / ".join(m.split()[1] for m in miss[:8])))

# ── ④ 보존 구간(권율 걸음 · 주인공 그리기 · R37 효과음 엔진 · 고정 상수) — R40 기준 빌드와 비교
print("== ④ guard38(shinsi-R40 ↔ " + os.path.basename(os.path.normpath(root)) + ") ==")
allow = os.path.join(here, "guard_allow41.json")
cmd = [os.path.join(here, "..", "r38", "guard38.py"), os.path.join(repo, "shinsi-R40"), root] + (["--allow", allow] if os.path.exists(allow) else [])
r3 = run(cmd)
chk("guard38(승인 목록 외 보존 구간 · 에셋 · 상수 동일)", r3.returncode == 0, (r3.stdout.strip().splitlines() or [""])[-1])

# ── ⑤ MANIFEST = 디스크
print("== ⑤ 에셋 목록 ==")
man = json.load(open(os.path.join(root, "assets", "MANIFEST.json"), encoding="utf-8"))["files"]
disk = []
for d, _, fs in os.walk(os.path.join(root, "assets")):
    for f in fs:
        rel = os.path.relpath(os.path.join(d, f), root).replace("\\", "/")
        if rel != "assets/MANIFEST.json":
            disk.append(rel)
dead = sorted(k for k in man if k not in set(disk))
loose = sorted(k for k in disk if k not in man)
chk("MANIFEST = 디스크(죽은 경로 0 · 목록 밖 파일 0)", not dead and not loose, f"MANIFEST {len(man)} · 디스크 {len(disk)}" + (" · 죽은 경로 " + ", ".join(dead[:3]) if dead else "") + (" · 목록 밖 " + ", ".join(loose[:3]) if loose else ""))

if "--evidence" in sys.argv:
    # (P5-A 는 정적 점검까지 — 통합 QA 를 돌린 뒤 `check41.py shinsi-R41 5 --evidence` 로 증거 파일까지 본다)
    # ── ⑥ 실행 증거(헤드리스 Chrome) — tools/r41/qa/run_all.ps1 -Tag final 이 새로 쓴 결과 파일: 실패 0 · 페이지 오류 0 · 요청 실패 0
    print("== ⑥ 실행 증거(tools/r41/evidence/*_final.json) ==")
    evd = os.path.join(here, "evidence")
    names = sorted(f for f in os.listdir(evd) if f.endswith("_final.json")) if os.path.isdir(evd) else []
    tot = 0
    for f in names:
        d = json.load(open(os.path.join(evd, f), encoding="utf-8"))
        r = d.get("result") or {}
        bad = [k for k in ("error", "pageErrors", "console", "exceptions", "failedRequests", "http4xx") if d.get(k)]
        if isinstance(r, dict) and "checks" in r:
            n, nf = len(r["checks"]), sum(1 for c in r["checks"] if not c.get("ok"))
        elif isinstance(r, dict) and "summary" in r:
            n = sum(v.get("items", 0) for v in r["summary"].values())
            nf = sum(len(v.get("fails", [])) for v in r["summary"].values())
        elif isinstance(r, dict) and "stages" in r:
            n, nf = len(r["stages"]), sum(1 for s in r["stages"] if s.get("want") != s.get("no") or s.get("art") != "ready" or s.get("state") != "PLAYING")
        else:
            n, nf = 1, 0 if r else 1
        tot += n
        chk("증거 " + f, nf == 0 and not bad and n > 0, "%d항목 · 실패 %d" % (n, nf) + (" · " + ",".join(bad) if bad else ""))
    chk("증거 파일 묶음(부팅 · 타이틀 · P1~P5 · 이어하기 · 압박 A/B · R40 회귀 a~e)", len(names) >= 15, "%d개 · 검사 %d항목" % (len(names), tot))

print("== ⑦ 크기 ==")
n41 = len(re.findall(r"\[R41( P\d)?\]", t))
print("INFO  index.html %d줄 · %.2fMB · [R41] 표식 %d" % (t.count("\n"), len(t.encode("utf-8")) / 1e6, n41))
print()
print("RESULT", "PASS" if not fails else "FAIL — " + " / ".join(fails))
sys.exit(1 if fails else 0)
