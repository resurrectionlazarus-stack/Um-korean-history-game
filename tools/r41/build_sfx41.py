#!/usr/bin/env python3
"""R41 P5-M — 일레븐랩스 원본 WAV 33개(음향추가.zip) → 14역할 MP3 22개 마스터링 · sfx_manifest.json 병합.

사용: tools/r37/run_py.ps1 tools/r41/build_sfx41.py <음향추가.zip 또는 WAV 폴더> [--dry]
      (lameenc 가 있는 가상환경 .venv-r37 · numpy DLL 경로는 run_py.ps1 이 맞춘다)

공정 = tools/r37/build_sfx.py 와 같은 함수(그 모듈을 그대로 불러 쓴다 — 그 파일의 main 은 부르지 않는다: main 은 sfx_*.mp3 를 전부 지우고 64개를 다시 굽는다)
  1 26Hz 하이패스 + 역할별 EQ → 2 구간(trim: 앞 무음 = 피크 −32dBFS 돌파 5ms 앞 · 뒤 꼬리 = −42dBFS 마지막 돌파 + 40ms / crop: 원본 시각 a ~ b 초 / dense: 가장 센 L초)
  3 페이드 → 4 44.1kHz 폴리페이즈 · 모노 / 스테레오 → 5 RMS 정규화(가장 센 창) + 피크 −1.0dBFS 룩어헤드 리미터 → 6 MP3 CBR(lameenc · 품질 2)
  RMS 목표: 타격 · 폭발 −13.5 / 스윙 · 활 · 파동 −15.5 / 종 꼬리 · 배경 −18 dBFS (R41_P5M_SFX_ORDER.md §0)
선별(같은 프롬프트에서 3 ~ 4개가 온 항목): 파형 · 클리핑 · 길이 · 대역(저역 쿵 · 6kHz 위 쇳소리) · 스펙트럼 평탄도(맑음)를 재서 골랐다 — 이유는 SPECS 의 note.
결과: shinsi-R41/assets/sfx/<키>[_NN].mp3 · sfx_manifest.json(keys · files 에 더하고 "r41p5m" 블록) · tools/r41/evidence/sfx41_log.json
원본 WAV 는 저장소에 넣지 않는다(zip 은 임시 폴더에 풀고 끝나면 지운다)."""
import importlib.util
import json
import math
import os
import shutil
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(REPO, "shinsi-R41", "assets", "sfx")
_spec = importlib.util.spec_from_file_location("build_sfx37", os.path.join(REPO, "tools", "r37", "build_sfx.py"))
BS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(BS)

HIT, SWING, BELL = -13.5, -15.5, -18.0
# (키 파일 이름, 원본 프리픽스, 테이크, 방식, 채널(1/2), kbps, 목표 RMS, RMS 창, EQ, 구간 인자, 페이드(in ms, out ms), 메모)
SPECS = [
    # 1) 갑옷 타격 — 둔하고 짧은 방패 막힘(연타돼도 귀가 안 아프게 5kHz 위 −4dB · 봉우리 둥글림)
    ("sfx_armor_hit_01", "Heavy_sword_hitting_", 2, "trim", 1, 112, HIT, 0.1, "armor", dict(max_len=0.42), (2, 60), "둔중한 갑옷 타격 · 200Hz 아래 64%", 1.3),
    ("sfx_armor_hit_02", "Heavy_sword_hitting_", 3, "trim", 1, 112, HIT, 0.1, "armor", dict(max_len=0.42), (2, 60), "원본 클리핑 2샘플 → 리미터로 정리 · 6kHz 위 21% → 셸프로 누름", 1.3),
    # 2) 플레이어 막기 · 저스트 패링 — 날카로운 칼날 튕김(#4 는 6kHz 위 58% 로 가장 쇳소리 → 제외)
    ("sfx_guard_deflect_01", "Sharp_steel_sword_bl", 1, "trim", 1, 112, HIT, 0.1, "deflect", dict(max_len=0.36), (1, 50), "칼날 튕김 1(0.26초 핵심)", 0),
    ("sfx_guard_deflect_02", "Sharp_steel_sword_bl", 2, "trim", 1, 112, HIT, 0.1, "deflect", dict(max_len=0.36), (1, 50), "칼날 튕김 2 · #4 제외(6kHz 위 58% 날카로움 과다)", 0),
    # 3) 5단 마무리 버스트 — 저음 쿵 없는 두 테이크(#1 200Hz 아래 42% · #4 31% → 제외)
    ("sfx_combo5_burst_01", "A_powerful_sword_fin", 2, "trim", 2, 128, HIT, 0.1, None, dict(max_len=0.6), (2, 140), "밝은 마무리 베기 + 바람(200Hz 아래 1%)", 0),
    ("sfx_combo5_burst_02", "A_powerful_sword_fin", 3, "trim", 2, 128, HIT, 0.1, None, dict(max_len=0.6), (2, 140), "마무리 베기 2(200Hz 아래 17%) · #1 · #4 는 저역 쿵이 커서 제외", 0),
    # 4) 활 당김 — 원본 2.55초 뒤는 줄 놓는 딸깍 · 줄 떨림(2.84 · 3.00 · 3.38초 고립 타격 · 파일 최대 피크 3.00초)이라 그 앞 1.0초(장력이 가장 큰 구간)만
    ("sfx_bow_draw_taut", "Heavy_wooden_longbow", 3, "crop", 1, 112, SWING, 0.1, None, dict(a=1.48, b=2.48), (8, 30), "만작 직전 1.0초(1.48 ~ 2.48초) · 발사 '팅'(2.84 · 3.00초) 앞에서 끊음 · 삐걱 봉우리 둥글림", 1.8),
    # 5) 성물 현현 — 스펙트럼 평탄도 0.007(가장 맑은 음정 · #1 0.013 · #2 0.011 · #3 0.031)
    ("sfx_r41_relic_manifest", "Single_resonant_anci", 4, "trim", 2, 128, BELL, 0.4, None, dict(max_len=1.4), (3, 380), "가장 맑은 종(평탄도 0.007) · 1.4초 · 끝 0.38초 페이드", 0),
    # 6) 무기 성물 검기
    ("sfx_r41_sword_wave_01", "Fast_sharp_crescent_", 1, "trim", 1, 96, SWING, 0.1, None, dict(max_len=0.5), (2, 120), "앞으로 날아가는 검기 1", 0),
    ("sfx_r41_sword_wave_02", "Fast_sharp_crescent_", 3, "trim", 1, 96, SWING, 0.1, None, dict(max_len=0.5), (2, 120), "검기 2(원본 피크 −13dB → 정규화)", 0),
    # 7) 문화 성물 파동 — #1 (#3 은 좌우 상관 −0.18 = 모노에서 빠짐)
    ("sfx_r41_culture_pulse", "Warm_radiant_wave_of", 1, "crop", 2, 128, SWING, 0.4, None, dict(a=1.05, b=2.05), (20, 300), "따뜻한 파동(1.05 ~ 2.05초 · 정점 +0.35초) · #3 제외(좌우 역상관)", 0),
    # 8) 화약 성물 불꽃 파편 — 가장 촘촘한 0.4초
    ("sfx_r41_fire_shard", "Tiny_black_powder_sp", 4, "dense", 1, 96, SWING, 0.1, None, dict(L=0.4), (5, 80), "작은 화약 불꽃 0.4초(엔진에서 ±8% 피치) · 탁탁 봉우리 둥글림", 1.8),
    # 9) 인장 결계 — 200Hz 아래가 90%라 폰 스피커에서 안 들린다 → 1.2kHz +3dB(존재감)
    ("sfx_r41_seal_shield_01", "Mystical_protective_", 1, "onset", 1, 112, SWING, 0.1, "presence", dict(L=0.6, rel=10), (10, 160), "결계가 피해를 삼킴 1(정점 −10dB 지점부터 0.6초)", 0),
    ("sfx_r41_seal_shield_02", "Mystical_protective_", 4, "onset", 1, 112, SWING, 0.1, "presence", dict(L=0.6, rel=10), (10, 160), "결계 2", 0),
    # 10) 적장 띠 — 북 : 뿔나팔 = 49 : 51(#1 96 : 4 · #3 35 : 65 · #4 = 1.75초에야 정점)
    ("sfx_r41_general_band", "Single_massive_Korea", 2, "trim", 2, 128, HIT, 0.4, None, dict(max_len=1.6), (2, 260), "큰북 + 뿔나팔 균형(200Hz 아래 49%) · 1.6초", 0),
    # 11) 개틀링 연사 — #2 는 평탄도 0.56(가장 잡음 많음) → 제외
    ("sfx_r41_gatling_burst_01", "19th_century_hand-cr", 1, "trim", 1, 112, HIT, 0.1, None, dict(max_len=1.4), (2, 160), "수동 개틀링 연사 1.4초(첫 발 = 시작점)", 1.2),
    ("sfx_r41_gatling_burst_02", "19th_century_hand-cr", 4, "trim", 1, 112, HIT, 0.1, None, dict(max_len=1.4), (2, 160), "연사 2 · #2 제외(잡음 평탄도 0.56) · 총성 봉우리 둥글림", 1.5),
    # 12) 군민 위기 배경 — 가장 센 2.2초(배경이라 −18 · 앞뒤 긴 페이드)
    ("sfx_r41_civilian_panic_01", "Distant_historical_v", 1, "dense", 2, 128, BELL, 0.4, None, dict(L=2.2), (250, 500), "먼 군민 아우성 1(점점 커지는 테이크의 끝 2.2초)", 0),
    ("sfx_r41_civilian_panic_02", "Distant_historical_v", 4, "dense", 2, 128, BELL, 0.4, None, dict(L=2.2), (250, 500), "아우성 2", 0),
    # 13) 우는살 비행음 — 시작 ~ 정점(0.8초) ~ 꺼짐
    ("sfx_r41_arrow_whistle", "Heavy_traditional_wh", 1, "crop", 1, 112, SWING, 0.1, None, dict(a=0.55, b=1.45), (6, 250), "우는살 비행 0.9초(0.55 ~ 1.45초)", 0),
    # 14) 신시 어셈블 포탈
    ("sfx_r41_portal_open_01", "Reverse_swelling_dee", 3, "crop", 2, 128, SWING, 0.4, None, dict(a=0.36, b=2.16), (20, 200), "역재생 스웰 → 정점(2.0초)에서 개방 · 1.8초", 0),
    ("sfx_r41_portal_open_02", "Powerful_vortex_of_r", 4, "crop", 2, 128, SWING, 0.4, None, dict(a=1.75, b=2.95), (20, 180), "소용돌이 상승 구간 1.2초(1.75 ~ 2.95초) — 영웅 릴레이 소환의 속도감", 0),
]
# 역할 → (매니페스트 키, 연결 메모)
ROLE = {
    "sfx_armor_hit": "적 방패 정면 가드 · 적 가드 칩 · 보스 결계(R41K_SND.guard · guardShield)",
    "sfx_guard_deflect": "주인공 능동 막기 · 저스트 패링(guardDeflect · justParry)",
    "sfx_combo5_burst": "5단 마무리 · 숨결 피니셔 · 김유신 영웅 효과(R41L_SND.breath)",
    "sfx_bow_draw_taut": "이성계 활 당김(R41J_BOW_F.draw · 저격 draw1 ~ 3)",
    "sfx_r41_relic_manifest": "성물 현현(r41lGain)",
    "sfx_r41_sword_wave": "무기 성물 4타 검기(r41lOnHit)",
    "sfx_r41_culture_pulse": "문화 성물 12초 파동(r41lTick)",
    "sfx_r41_fire_shard": "화약 성물 불꽃 파편(r41lFire)",
    "sfx_r41_seal_shield": "독립 · 인장 성물 결계(r41lSeal)",
    "sfx_r41_general_band": "적장 · 보스 등장 붓 띠(r41lBand)",
    "sfx_r41_gatling_burst": "우금치 · 청산리 개틀링 진지 · 개틀링 병사 연사(쿨다운)",
    "sfx_r41_civilian_panic": "동래성 1막 · 병자호란 · 우금치 전란 위기 배경(쿨다운)",
    "sfx_r41_arrow_whistle": "이성계 저격 · 강궁 화살 비행(R41J_BOW_F.fly)",
    "sfx_r41_portal_open": "ST.11 단비 신시 어셈블 포탈 개방(01) · 10영웅 릴레이 소환(02)",
}


def eq41(x, sr, kind):
    from scipy import signal
    x = BS.eq_chain(x, sr, None)  # 26Hz 2차 하이패스
    sos = []
    if kind == "armor":
        sos += [signal.butter(2, 70, btype="highpass", fs=sr, output="sos"), BS.rbj_highshelf(5000, sr, -4.0), BS.rbj_peaking(7500, sr, -3.0, 1.0)]
    elif kind == "deflect":
        sos += [signal.butter(2, 300, btype="highpass", fs=sr, output="sos"), BS.rbj_highshelf(9000, sr, -3.0)]
    elif kind == "presence":
        sos += [BS.rbj_peaking(1200, sr, 3.0, 0.8)]
    for s in sos:
        x = signal.sosfilt(s, x, axis=0)
    return x


def cut(spec, x, sr):
    key, pre, take, mode, ch, kbps, tgt, win, eqk, p, fades, note, soft = spec
    info = {}
    if mode == "trim":
        y, i0, i1 = BS.trim(x, sr)
        ml = p.get("max_len")
        if ml and len(y) > ml * sr:
            y = y[: int(ml * sr)]
            info["cut_at_max"] = True
        info.update(lead_cut_ms=round(i0 / sr * 1000, 1), start_s=round(i0 / sr, 3))
    elif mode == "crop":
        i0, i1 = int(p["a"] * sr), int(p["b"] * sr)
        y = x[i0:i1]
        info.update(start_s=p["a"], end_s=p["b"])
    elif mode == "dense":
        y, i0, i1 = BS.dense(x, sr, p["L"])
        info.update(start_s=round(i0 / sr, 3))
    elif mode == "onset":
        e, t = BS.env_db(x, sr, win=0.05, hop=0.01)
        k = int(np.nonzero(e > e.max() - p["rel"])[0][0])
        i0 = max(0, int(t[k] * sr) - int(0.005 * sr))
        y = x[i0: i0 + int(p["L"] * sr)]
        info.update(start_s=round(i0 / sr, 3))
    else:
        raise SystemExit("mode " + mode)
    return y, info


def gather(src):
    tmp = None
    if src.lower().endswith(".zip"):
        import tempfile
        import zipfile
        tmp = tempfile.mkdtemp(prefix="r41m_wav_")
        with zipfile.ZipFile(src) as z:
            for i in z.infolist():
                name = os.path.basename(i.filename.replace("\\", "/"))
                if i.is_dir() or not name.lower().endswith(".wav") or ".." in name:
                    continue
                with z.open(i) as f, open(os.path.join(tmp, name), "wb") as o:
                    shutil.copyfileobj(f, o)
        src = tmp
    return BS.gather(src), tmp


def main():
    a = sys.argv[1:]
    if not a:
        raise SystemExit(__doc__)
    SRC, tmp = gather(a[0])
    dry = "--dry" in a
    try:
        if len(SRC) != 33:
            raise SystemExit("원본 WAV %d개 ≠ 33" % len(SRC))
        miss = [(s[1], s[2]) for s in SPECS if (s[1], s[2]) not in SRC]
        if miss:
            raise SystemExit("원본에 없는 테이크: %s" % miss)
        log, files = [], {}
        print("%-28s %-26s %6s %6s %6s %6s %6s %5s %5s %4s %5s" % ("file", "src", "before", "after", "start", "gain", "rms", "peak", "lead", "kbps", "KB"))
        for spec in SPECS:
            key, pre, take, mode, ch, kbps, tgt, win, eqk, p, (fi, fo), note, soft = spec
            sr, x0 = BS.read_wav(SRC[(pre, take)])
            clip_src = int(np.sum(np.max(np.abs(x0), axis=1) >= 0.999))
            x = eq41(x0, sr, eqk)
            y, info = cut(spec, x, sr)
            y = BS.fade(y, sr, fi, fo)
            y = BS.resample(y, sr, BS.SR_OUT)
            if ch == 1:
                y = BS.to_mono(y)
            if soft:
                y = BS.soften(y / max(1e-9, float(np.max(np.abs(y)))), soft)
            y, gain_db, gr_db, rms, peak = BS.normalize(y, BS.SR_OUT, tgt, 6 if tgt == HIT else 8, win)
            lead = BS.lead_index(y, BS.SR_OUT) / BS.SR_OUT * 1000
            fn = key + ".mp3"
            path = os.path.join(OUT, fn)
            size = 0
            if not dry:
                enc, tag = BS.encode_mp3(y, BS.SR_OUT, kbps, path)
                size = os.path.getsize(path)
            dur = round(len(y) / BS.SR_OUT, 3)
            rec = dict(file=fn, src="%s #%d" % (pre, take), mode=mode, note=note, before_s=round(len(x0) / sr, 3), after_s=dur, lead_ms=round(lead, 1), gain_db=round(gain_db, 1), limit_db=round(gr_db, 1),
                       rms_db=round(rms, 1), target_db=tgt, rms_win=win, peak_db=round(peak, 1), stereo=ch == 2, kbps=kbps, bytes=size, src_clipped_samples=clip_src, eq=eqk, fade_ms=[fi, fo], **info)
            log.append(rec)
            files[fn] = {"bytes": size, "dur": dur, "src": rec["src"], "rms": rec["rms_db"], "peak": rec["peak_db"], "stereo": ch == 2, "kbps": kbps}
            print("%-28s %-26s %6.2f %6.2f %6.2f %+6.1f %6.1f %5.1f %5.1f %4d %5.1f" % (fn, rec["src"][:26], rec["before_s"], dur, info.get("start_s", 0), gain_db, rms, peak, lead, kbps, size / 1000))
        bad = [r["file"] for r in log if r["lead_ms"] > 25 or r["peak_db"] > -0.95 or abs(r["rms_db"] - r["target_db"]) > 1.5]
        if bad:
            print("검토 필요(앞 무음 > 25ms · 피크 > −1dB · RMS 목표 ±1.5dB 밖):", bad)
        if dry:
            print("(--dry: 쓰지 않았다)")
            return
        # sfx_manifest.json 병합(R37 블록 · 옛 키는 그대로 — 새 키만 더한다)
        mp = os.path.join(OUT, "sfx_manifest.json")
        M = json.load(open(mp, encoding="utf-8"))
        for k in [k for k in M["keys"] if k in ROLE]:
            del M["keys"][k]
        for f in [f for f in M["files"] if any(f.startswith(k) for k in ROLE)]:
            del M["files"][f]
        for r in log:
            base = r["file"][:-4]
            base = base[:-3] if base[-3] == "_" and base[-2:].isdigit() else base
            e = M["keys"].setdefault(base, {"files": [], "cat": "r41p5m", "stereo": r["stereo"], "use": ROLE[base]})
            e["files"].append(r["file"])
        M["files"].update(files)
        M["r41p5m"] = {"tool": "tools/r41/build_sfx41.py", "source": "음향추가.zip — 일레븐랩스 48kHz 16bit stereo WAV 33개", "roles": len(ROLE), "count": len(log), "bytes": sum(r["bytes"] for r in log),
                       "note": "R41 P5-M 마감 효과음 — 엔진은 SMP 표(R41M_SMP)로 직접 받는다. R37 엔진(createR37Sfx)은 이 키를 미리 받지 않는다(시대 표 밖)."}
        txt = json.dumps(M, ensure_ascii=False, indent=1)
        BS_w = open(mp, "w", encoding="utf-8")
        BS_w.write(txt)
        BS_w.close()
        os.makedirs(os.path.join(HERE, "evidence"), exist_ok=True)
        json.dump({"tool": "tools/r41/build_sfx41.py", "count": len(log), "roles": len(ROLE), "bytes": sum(r["bytes"] for r in log), "files": log, "role": ROLE}, open(os.path.join(HERE, "evidence", "sfx41_log.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("MP3 %d개 · %.1f KB → assets/sfx · sfx_manifest.json(키 %d · 파일 %d) · evidence/sfx41_log.json" % (len(log), sum(r["bytes"] for r in log) / 1000, len(M["keys"]), len(M["files"])))
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
