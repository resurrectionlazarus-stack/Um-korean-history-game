#!/usr/bin/env python3
"""훈련장 효과음 S01 ~ S05 — 오너가 일레븐랩스로 만든 원본 WAV 11개(문제 이펙트.zip) → MP3 5개 · shinsi-study/audio/.

사용: powershell -File tools/r37/run_py.ps1 tools/study/build_study_sfx.py <문제 이펙트.zip> [--dry]
공정 = tools/r37/build_sfx.py 의 함수(26Hz 하이패스 · 페이드 · 44.1kHz · RMS 정규화 + 피크 −1dBFS 리미터(최대 9dB) · lameenc MP3).
원본이 −31 ~ −4 dBFS 로 제각각이라 먼저 피크를 1.0 으로 맞춘 뒤 시작점을 잡는다.
  onset: 10ms 창 엔벨로프가 정점 − rel dB 를 처음 넘는 곳 5ms 앞부터 L초
  crop : 원본 a ~ b 초
원본 WAV 는 저장소에 넣지 않는다(zip 은 임시 폴더에 풀고 끝나면 지운다)."""
import importlib.util
import json
import os
import shutil
import sys
import tempfile
import zipfile

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(REPO, "shinsi-study", "audio")
_spec = importlib.util.spec_from_file_location("build_sfx37", os.path.join(REPO, "tools", "r37", "build_sfx.py"))
BS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(BS)

# (파일, 원본 프리픽스, 테이크, 방식, 인자, 채널, kbps, 목표 RMS, RMS 창, 높은 음 셸프 dB(6kHz), 페이드(in, out ms), 고른 이유)
SPECS = [
    ("sfx_stamp", "One_solid_carved_woo", 1, "onset", dict(rel=18, L=0.40), 1, 96, -15.5, 0.1, 0, (1, 160),
     "정답 正 도장 — 한 번에 꽂히는 둔탁한 '탁'(200Hz 아래 58% · 피크 0.47초). 도장 #3 은 '타닥' 두 번 겹침이라 뺌"),
    ("sfx_brush", "One_short_soft_paint", 2, "crop", dict(a=0.22, b=0.72), 1, 96, -19.0, 0.4, -5, (40, 220),
     "오답 — 붓 '스윽' 1.5초 중 올라오는 0.5초. 6kHz 위 −5dB(쉿 소리 줄임) · 벌받는 느낌 없게 작게"),
    ("sfx_tap", "One_tiny_quiet_flick", 1, "onset", dict(rel=10, L=0.15), 1, 96, -21.0, 0.05, -3, (1, 70),
     "누르기 — 가장 자주 나는 소리라 가장 작고 짧게(0.15초 '톡'). 깃털 #1 · #4 는 잡음 대비 소리가 작아 뺌"),
    ("sfx_equip", "Heavy_antique_brass_", 3, "onset", dict(rel=14, L=0.30), 1, 96, -21.0, 0.1, -2, (1, 120),
     "성물 끼우기 — 앞 덜그럭(0.1 ~ 0.35초)은 자르고 맞물리는 '찰칵'(0.38초)부터 0.3초"),
    ("sfx_relic_new", "Brief_smooth_silk_fa", 2, "onset", dict(rel=30, L=0.85), 2, 128, -18.0, 0.4, -2, (2, 320),
     "새 유물 — 비단 '사락' + 맑은 풍경(3.2kHz 줄). 비단 #3 은 3초 내내 사락거리기만 하고 종이 없어 뺌"),
]
# 2단계 누름(s23 · 오너 지시 「누를 때 틱 · 뗄 때 쫀득한 착수 팝」) — 같은 원본에서 만든다(합성음 아님)
#   press_in  = 아주 가벼운 깃털 '틱'(Single_ultra-light_f #1) 0.07초 · 4kHz 위 −4dB
#   press_out = 둔탁한 나무 '쿵'(One_solid_carved_woo #1 · 2.4kHz 저역 통과 = 바디) + 놋쇠 '찰칵' 첫 25ms(Heavy_antique_brass #3 · 1.6kHz 고역 통과 = 스냅)을 8ms 늦춰 겹침 · 0.2초
PRESS = {"in": ("Single_ultra-light_f", 1), "body": ("One_solid_carved_woo", 1), "snap": ("Heavy_antique_brass_", 3)}
USE = {"sfx_press_in": "누를 때(pointerdown) 틱", "sfx_press_out": "뗄 때(pointerup) 착수 팝", "sfx_stamp": "정답(正 도장)", "sfx_brush": "오답", "sfx_tap": "버튼 · 낱말 칩 · 카드 누르기", "sfx_equip": "수장고 성물 끼우기", "sfx_relic_new": "새 유물 획득"}


def gather(src):
    tmp = tempfile.mkdtemp(prefix="study_sfx_")
    with zipfile.ZipFile(src) as z:
        for i in z.infolist():
            name = os.path.basename(i.filename.replace("\\", "/"))
            if i.is_dir() or not name.lower().endswith(".wav") or ".." in name:
                continue
            with z.open(i) as f, open(os.path.join(tmp, name), "wb") as o:
                shutil.copyfileobj(f, o)
    return BS.gather(tmp), tmp


def onset(x, sr, rel, L):
    e, t = BS.env_db(x, sr, win=0.01, hop=0.002)
    k = int(np.nonzero(e > e.max() - rel)[0][0])
    i0 = max(0, int(t[k] * sr) - int(0.005 * sr))
    return x[i0: i0 + int(L * sr)], i0 / sr


def main():
    a = sys.argv[1:]
    if not a:
        raise SystemExit(__doc__)
    SRC, tmp = gather(a[0])
    dry = "--dry" in a
    try:
        if len(SRC) != 11:
            raise SystemExit("원본 WAV %d개 ≠ 11" % len(SRC))
        from scipy import signal
        log = []
        print("%-16s %-26s %6s %6s %6s %6s %6s %5s %5s %5s" % ("file", "src", "before", "start", "after", "gain", "rms", "peak", "lead", "KB"))
        for key, pre, take, mode, p, ch, kbps, tgt, win, shelf, (fi, fo), note in SPECS:
            sr, x0 = BS.read_wav(SRC[(pre, take)])
            pk0 = float(np.max(np.abs(x0)))
            x = BS.eq_chain(x0 / pk0, sr, None)
            if shelf:
                x = signal.sosfilt(BS.rbj_highshelf(6000, sr, shelf), x, axis=0)
            if mode == "onset":
                y, s0 = onset(x, sr, p["rel"], p["L"])
            else:
                y, s0 = x[int(p["a"] * sr): int(p["b"] * sr)], p["a"]
            y = BS.fade(y, sr, fi, fo)
            y = BS.resample(y, sr, BS.SR_OUT)
            if ch == 1:
                y = BS.to_mono(y)
            y, gain_db, gr_db, rms, peak = BS.normalize(y, BS.SR_OUT, tgt, 9, win)
            lead = BS.lead_index(y, BS.SR_OUT) / BS.SR_OUT * 1000
            fn = key + ".mp3"
            size = 0
            if not dry:
                BS.encode_mp3(y, BS.SR_OUT, kbps, os.path.join(OUT, fn))
                size = os.path.getsize(os.path.join(OUT, fn))
            rec = dict(file=fn, use=USE[key], src="%s #%d" % (pre, take), note=note, src_peak_db=round(BS.db(pk0), 1), before_s=round(len(x0) / sr, 3), start_s=round(s0, 3),
                       after_s=round(len(y) / BS.SR_OUT, 3), lead_ms=round(lead, 1), rms_db=round(rms, 1), target_db=tgt, peak_db=round(peak, 1), limit_db=round(gr_db, 1),
                       stereo=ch == 2, kbps=kbps, bytes=size, fade_ms=[fi, fo], shelf6k_db=shelf)
            log.append(rec)
            print("%-16s %-26s %6.2f %6.2f %6.2f %+6.1f %6.1f %5.1f %5.1f %5.1f" % (fn, rec["src"][:26], rec["before_s"], s0, rec["after_s"], gain_db, rms, peak, lead, size / 1000))
        # ── 2단계 누름 ──
        def take(key, rel, L, lp=None, hp=None):
            sr, x0 = BS.read_wav(SRC[PRESS[key]])
            x = BS.eq_chain(x0 / float(np.max(np.abs(x0))), sr, None)
            if lp: x = signal.sosfilt(signal.butter(2, lp, btype="lowpass", fs=sr, output="sos"), x, axis=0)
            if hp: x = signal.sosfilt(signal.butter(2, hp, btype="highpass", fs=sr, output="sos"), x, axis=0)
            y, s0 = onset(x, sr, rel, L)
            return BS.to_mono(BS.resample(y, sr, BS.SR_OUT)), s0
        pin, s_in = take("in", 12, 0.07, hp=500)
        pin = signal.sosfilt(BS.rbj_highshelf(4000, BS.SR_OUT, -4.0), pin, axis=0)
        pin = BS.fade(pin, BS.SR_OUT, 1, 40)
        body, s_b = take("body", 18, 0.20, lp=2400)
        snap, s_s = take("snap", 14, 0.025, hp=1600)
        snap = BS.fade(snap / max(1e-9, float(np.max(np.abs(snap)))), BS.SR_OUT, 0, 12)
        body = body / max(1e-9, float(np.max(np.abs(body))))
        off = int(0.008 * BS.SR_OUT)
        mix = body.copy()
        mix[off: off + len(snap)] += 0.55 * snap[: max(0, len(mix) - off)]
        mix = BS.fade(BS.soften(mix / float(np.max(np.abs(mix))), 1.4), BS.SR_OUT, 1, 110)
        for key, y, tgt, src, note in (("sfx_press_in", pin, -24.0, "Single_ultra-light_f #1", "0.07초 깃털 틱(500Hz 고역 통과 · 4kHz 위 −4dB)"),
                                       ("sfx_press_out", mix, -17.0, "One_solid_carved_woo #1 + Heavy_antique_brass #3", "나무 쿵(2.4kHz 저역 통과) + 놋쇠 찰칵 첫 25ms(1.6kHz 고역 통과 · 8ms 뒤 · 0.55) · 0.2초")):
            y, gain_db, gr_db, rms, peak = BS.normalize(y, BS.SR_OUT, tgt, 9, 0.05)
            fn = key + ".mp3"
            size = 0
            if not dry:
                BS.encode_mp3(y, BS.SR_OUT, 96, os.path.join(OUT, fn))
                size = os.path.getsize(os.path.join(OUT, fn))
            rec = dict(file=fn, use=USE[key], src=src, note=note, after_s=round(len(y) / BS.SR_OUT, 3), lead_ms=round(BS.lead_index(y, BS.SR_OUT) / BS.SR_OUT * 1000, 1),
                       rms_db=round(rms, 1), target_db=tgt, peak_db=round(peak, 1), limit_db=round(gr_db, 1), stereo=False, kbps=96, bytes=size)
            log.append(rec)
            print("%-18s %-26s %6s %6s %6.2f %+6.1f %6.1f %5.1f %5.1f %5.1f" % (fn, src[:26], "", "", rec["after_s"], gain_db, rms, peak, rec["lead_ms"], size / 1000))
        # ── 정답 '짝'(s28 · 오너 지시 「화투 칠 때 짝짝 붙는 쫀득한 소리」) — 같은 원본을 겹쳐 만든다(합성음 아님)
        #   크랙 = 나무 '탁' 앞 30ms 1.5kHz 고역 통과(τ 6ms) · 종이 = 깃털 튕김 2.5kHz 고역 통과 ×0.45(1ms 뒤)
        #   몸통 = 나무 250 ~ 1800Hz 띠(τ 22ms) ×0.8 · 바닥 = 나무 200Hz 저역 통과(τ 30ms) ×0.35 → 0.16초 · 꼬리 없이 딱 붙는다
        SR = BS.SR_OUT
        def hit(pre, tk, rel, L, sos=None):
            sr, x0 = BS.read_wav(SRC[(pre, tk)])
            x = BS.eq_chain(x0 / float(np.max(np.abs(x0))), sr, None)
            _, s0 = onset(x, sr, rel, L)                       # 시작점은 거르기 전 소리로 잡고
            if sos is not None: x = signal.sosfilt(sos(sr), x, axis=0)
            i0 = int(s0 * sr)
            y = BS.to_mono(BS.resample(x[i0: i0 + int(L * sr)], sr, SR))[:, 0]
            return y / max(1e-9, float(np.max(np.abs(y))))
        hp = lambda f: (lambda sr: signal.butter(2, f, btype="highpass", fs=sr, output="sos"))
        lp = lambda f: (lambda sr: signal.butter(2, f, btype="lowpass", fs=sr, output="sos"))
        bp = lambda a, b: (lambda sr: signal.butter(2, [a, b], btype="bandpass", fs=sr, output="sos"))
        N = int(0.16 * SR)
        tt = np.arange(N) / SR
        def lay(y, gain, tau, off_ms=0):
            o = np.zeros(N); k = int(off_ms * SR / 1000); m = min(len(y), N - k)
            o[k: k + m] = y[:m] * gain
            return o * np.exp(-tt / tau)
        W, F = "One_solid_carved_woo", "One_tiny_quiet_flick"
        snap = (lay(hit(W, 1, 18, 0.03, hp(1500)), 1.0, 0.006) + lay(hit(F, 1, 10, 0.04, hp(2500)), 0.45, 0.010, 1)
                + lay(hit(W, 1, 18, 0.16, bp(250, 1800)), 0.8, 0.022) + lay(hit(W, 1, 18, 0.16, lp(200)), 0.35, 0.030))
        snap = BS.fade((snap / float(np.max(np.abs(snap))))[:, None], SR, 0, 30)
        y, gain_db, gr_db, rms, peak = BS.normalize(snap, SR, -14.0, 9, 0.03)
        fn = "sfx_snap.mp3"
        size = 0
        if not dry:
            BS.encode_mp3(y, SR, 128, os.path.join(OUT, fn))
            size = os.path.getsize(os.path.join(OUT, fn))
        e, t = BS.env_db(y, SR, win=0.003, hop=0.001)
        i0 = int(np.argmax(e)); j = i0
        while j < len(e) - 1 and e[j] > e.max() - 30: j += 1
        rec = dict(file=fn, use="정답(화투 '짝') · 연속 정답마다 반음 위", src="One_solid_carved_woo #1 + One_tiny_quiet_flick #1",
                   note="크랙 1.5kHz↑ τ6ms + 종이 2.5kHz↑ ×0.45 + 몸통 250~1800Hz τ22ms ×0.8 + 바닥 200Hz↓ τ30ms ×0.35 · 0.16초", after_s=round(len(y) / SR, 3),
                   lead_ms=round(BS.lead_index(y, SR) / SR * 1000, 1), decay30_ms=round((t[j] - t[i0]) * 1000), rms_db=round(rms, 1), target_db=-14.0,
                   peak_db=round(peak, 1), limit_db=round(gr_db, 1), stereo=False, kbps=128, bytes=size)
        log.append(rec)
        print("%-18s %-26s decay30 %dms %6.2f %+6.1f %6.1f %5.1f %5.1f %5.1f" % (fn, rec["src"][:26], rec["decay30_ms"], rec["after_s"], gain_db, rms, peak, rec["lead_ms"], size / 1000))
        bad = [r["file"] for r in log if r["lead_ms"] > 25 or r["peak_db"] > -0.95 or abs(r["rms_db"] - r["target_db"]) > 1.5]
        if bad:
            print("검토 필요(앞 무음 > 25ms · 피크 > −1dB · RMS 목표 ±1.5dB 밖):", bad)
        if dry:
            print("(--dry: 쓰지 않았다)")
            return
        mp = os.path.join(OUT, "MANIFEST_STUDY_AUDIO.json")
        M = json.load(open(mp, encoding="utf-8"))
        M["sfx"] = {"tool": "tools/study/build_study_sfx.py", "source": "문제 이펙트.zip — 일레븐랩스 Sound Effects 48kHz 16bit stereo WAV 11개(오너 생성)", "count": len(log),
                    "bytes": sum(r["bytes"] for r in log), "files": log}
        with open(mp, "w", encoding="utf-8") as f:
            f.write(json.dumps(M, ensure_ascii=False, indent=1))
        print("MP3 %d개 · %.1f KB → shinsi-study/audio · MANIFEST_STUDY_AUDIO.json(sfx)" % (len(log), sum(r["bytes"] for r in log) / 1000))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
