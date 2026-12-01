#!/usr/bin/env python3
"""R41 스테이지 전용 배경음악 2곡 — R35 합성 파이프라인(bgm_lib.py · bgm_render.py: origin/r37-sfx 의 것을 그대로 가져옴)으로 굽는다.
녹음 소스 없음 · 시드 고정 · 전부 합성. 곡마다 두 구간: A = 전장 · B = 보스전(같은 가락을 더 몰아침). 파일 = [표지음][A + 꼬리][B + 꼬리]

  st05_wanggeon 「개국의 북소리」  STAGE 5 고려 건국(궁예 오프닝 ~ 왕건 전 구간)
      웅장한 큰북(대고) · 저음 현(아쟁 자리의 낮은 찰현 + 거문고) · 관악(대금 · 피리 · 나발) · 징 · 낮은 합창      (레 계면조 · 4/4 · ♩ = 92)
  st09_bluebird 「파랑새」        STAGE 9 동학 농민 운동 · 우금치
      전래 민요 「새야 새야 파랑새야」의 가락(세 음 라 · 솔 · 레 — 3/4 가락을 4/4 행진 박으로 옮김)을
      해금 → 대금 · 합창 → 태평소로 넘기고, 아래에 행진 북(작은북 · 큰북)과 낮은 찰현을 깐다                       (레 계면조 · 4/4 · ♩ = 96)
      가락 출처: 전래 민요(작자 미상 · 19세기 말). 채보 참고 — Sejong Cultural Society 「Parang-Sae (Blue bird)」(3/4 · A D' A | A. | A G D | D. | G D A | G. | A G D | D.)

사용(이 PC: ffmpeg 없음 → lameenc 로 mp3):
  <.venv-r37>\\Scripts\\python.exe -I -X utf8 tools/r41/bgm/bgm_r41.py shinsi-R41/assets/bgm [--wav 폴더]
출력: <폴더>/st05_wanggeon.mp3 · st09_bluebird.mp3 + tools/r41/bgm/bgm_meta41.json(구간 위치표 — r41_p4.py 가 읽어 R35_BGM 에 넣는다)
"""
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bgm_lib as L  # noqa: E402
import bgm_render as R  # noqa: E402

SR = L.SR
Song, parse, play_line, drums, midi = R.Song, R.parse, R.play_line, R.drums, R.midi
SN = dict(S=(lambda r, v: L.snare(r, v), 0.8), s=(lambda r, v: L.snare(r, v, ghost=True), 0.9))


def low_bow(rng, m, dur, vel):
    """낮은 찰현(아쟁 자리): 해금 모형을 한참 낮은 음으로 · 느린 활 · 떨림 얕게."""
    return L.bowed(rng, m, dur, vel, vib=(4.6, 0.006, 0.3, 0.5), swell=0.35)


def low_strings(S, stem, roots, bar, bar0=0, vel=0.62, fifth=True):
    for b, m in enumerate(roots):
        t0 = (bar0 + b) * bar
        S.add(stem, low_bow(S.rng, m, bar * 1.02, vel), t0, human=0.006)
        if fifth:
            S.add(stem, low_bow(S.rng, m + 7, bar * 1.02, vel * 0.55), t0 + 0.01, human=0.006)


# ───────────────────────── STAGE 5 「개국의 북소리」 ─────────────────────────
def st05(sec):
    beat = 60 / 92.0
    bar = 4 * beat
    st = beat / 2
    D2, F2, G2, A2, C3 = 38, 41, 43, 45, 48

    def pulse(S, roots, bar0=0, dense=False):
        """거문고: 박마다 밑음 · 뒤 박에 5도(보스전은 8분음으로 몰아친다)."""
        for b, m in enumerate(roots):
            t0 = (bar0 + b) * bar
            hits = [(0, 0, 0.95), (2, 0, 0.6), (3, 7, 0.55), (4, 0, 0.8), (6, 7, 0.6)] if not dense else [(0, 0, 0.95), (1, 0, 0.5), (2, 7, 0.65), (3, 0, 0.55), (4, 0, 0.85), (5, 0, 0.5), (6, 7, 0.7), (7, 12, 0.6)]
            for i, dm, v in hits:
                S.add('geom', L.pluck(S.rng, m + 12 + dm, st * 2.2, v, 'geomungo'), t0 + i * st, human=0.004)

    def fanfare(S, bars, vel=0.75):
        for b in bars:
            for m, v in ((50, vel), (57, vel * 0.72), (62, vel * 0.52)):
                S.add('nabal', L.brass(S.rng, m, 3.6 * beat, v, 'nabal', swell=0.22), b * bar)

    if sec == 'A':
        S = Song(4151, bar, 16)
        S.stem('dg', -6.5, 0.34); S.stem('piri', -9, 0.3); S.stem('low', -9.5, 0.3, hp=40); S.stem('geom', -8, 0.15, hp=45)
        S.stem('buk', -9, 0.16, hp=34); S.stem('jang', -11, 0.12); S.stem('nabal', -9.5, 0.36); S.stem('jing', -12, 0.4); S.stem('chant', -11, 0.45); S.stem('bj', -10.5, 0.5, hp=40)
        P1, P2, P3, P4 = 'T...t.t.', 'T...t.TT', 'T.t.T...', 'T.t.T.TT'
        drums(S, 'buk', [P1, P2, P1, P4] * 2 + [P3, P2, P3, P4] * 2, st, R.BK)
        drums(S, 'jang', ['........'] * 8 + ['D...G.K.', 'D...GKG.', 'D...G.K.', 'D.K.GKR.'] * 2, st, R.J)
        roots = [D2, D2, F2, G2, D2, D2, C3, D2, F2, F2, G2, A2, D2, C3, D2, D2]
        low_strings(S, 'low', roots, bar)
        pulse(S, roots)
        fanfare(S, (0, 4, 8, 12, 15))
        for b in (0, 4, 8, 12):
            S.add('jing', L.jing(S.rng, 0.7), b * bar)
        for b in (0, 8):
            S.add('bj', L.bell(S.rng, 38, 0.8, 'beomjong'), b * bar)
        for b in range(8, 16, 2):
            S.add('chant', L.chant(S.rng, 38, 2 * bar - 0.3, 0.5, 'o'), b * bar)
            S.add('chant', L.chant(S.rng, 45, 2 * bar - 0.3, 0.4, 'o'), b * bar)
        m1 = ('D4:2 A4:1 G4:1 | A4:3~ C5:1 | D5:2^ C5:1 A4:1 | G4:2 A4:2~ | '
              'F4:1 G4:1 A4:1 C5:1 | D5:3~ C5:1 | A4:1 G4:1 F4:1 G4:1 | D4:4~\\')
        m2 = ('D5:2 F5:1^ D5:1 | C5:2 A4:2~ | G4:1 A4:1 C5:1 D5:1 | F5:3^ D5:1 | '
              'C5:1 D5:1 C5:1 A4:1 | G4:2 A4:2~ | F4:1 G4:1 A4:1 G4:1 | D4:4~')
        n1, _ = parse(m1)
        n2, _ = parse(m2)
        play_line(S, 'dg', n1, beat, 0, R.wind('daegeum'), vel=0.8, legato=0.97, human=0.01)
        play_line(S, 'dg', n2, beat, 8 * bar, R.wind('daegeum'), vel=0.84, legato=0.97, human=0.01)
        play_line(S, 'piri', n2, beat, 8 * bar, R.reedf('piri'), vel=0.62, legato=0.95, human=0.012)
    else:
        S = Song(4152, bar, 8)
        S.stem('tps', -8, 0.32); S.stem('piri', -8, 0.3); S.stem('low', -9.5, 0.28, hp=40); S.stem('geom', -7.5, 0.14, hp=45)
        S.stem('buk', -8.5, 0.16, hp=34); S.stem('jang', -8, 0.12); S.stem('nabal', -9, 0.36); S.stem('jing', -12, 0.4); S.stem('chant', -10, 0.45); S.stem('jab', -9.5, 0.3)
        drums(S, 'buk', ['T.t.T.tT', 'T.t.T.TT', 'T.t.T.tT', 'TtT.TtTT'] * 2, st, R.BK)
        drums(S, 'jang', ['DKK.GKGK', 'D.KKGKGK', 'DKK.GKGK', 'D.KKGKR.'] * 2, st, R.J)
        roots = [D2, D2, F2, C3, D2, G2, A2, D2]
        low_strings(S, 'low', roots, bar, vel=0.66)
        pulse(S, roots, dense=True)
        fanfare(S, (0, 2, 4, 6), vel=0.8)
        for b in (0, 2, 4, 6):
            S.add('jing', L.jing(S.rng, 0.75), b * bar)
        for b in (0, 4):
            S.add('jab', L.jabara(S.rng, 0.8), b * bar)
        for b in range(8):
            for i in (2, 6):
                S.add('jab', L.jabara(S.rng, 0.42, choke=True), b * bar + i * st)
        for b in range(0, 8, 2):
            S.add('chant', L.chant(S.rng, 38, 2 * bar - 0.3, 0.55, 'a'), b * bar)
            S.add('chant', L.chant(S.rng, 45, 2 * bar - 0.3, 0.45, 'a'), b * bar)
            S.add('chant', L.chant(S.rng, 50, 2 * bar - 0.3, 0.35, 'a'), b * bar)
        bm = ('D5:1! D5:.5 C5:.5 D5:1 F5:1 | G5:2~ F5:1 D5:1 | F5:1 D5:1 C5:1 A4:1 | C5:3~ r:1 | '
              'D5:1! D5:.5 C5:.5 D5:1 F5:1 | G5:1.5 F5:.5 A5:2~ | G5:1 F5:1 D5:1 C5:1 | D5:4~')
        notes, _ = parse(bm)
        play_line(S, 'piri', notes, beat, 0, R.reedf('piri'), vel=0.82, legato=0.95, human=0.007)
        play_line(S, 'tps', [(p, d, m + 12, f) for (p, d, m, f) in notes], beat, 0, R.reedf('taepyeongso'), vel=0.62, legato=0.94, human=0.008)
    return S


# ───────────────────────── STAGE 9 「파랑새」 ─────────────────────────
def st09(sec):
    beat = 60 / 96.0
    bar = 4 * beat
    st = beat / 2
    s16 = beat / 4
    D2, G2, A2 = 38, 43, 45
    # 「새야 새야 파랑새야」(전래 민요): 3/4 의 ♩♩♩ | ♩. 를 4/4 의 ♩♩𝅗𝅥 | 𝅝 로 — 음의 순서 · 긴 음의 자리는 그대로
    TUNE = 'A4:1 D5:1 A4:2 | A4:4~ | A4:1 G4:1 D4:2 | D4:4~ | G4:1 D4:1 A4:2 | G4:4~ | A4:1 G4:1 D4:2 | D4:4~\\'
    ROOTS = [D2, D2, D2, D2, G2, G2, A2, D2]

    def ost(S, roots, bar0=0, vel=0.5):
        """거문고 걸음: 1 · 3박 밑음, 2 · 4박 뒤에 5도."""
        for b, m in enumerate(roots):
            t0 = (bar0 + b) * bar
            for i, dm, v in ((0, 0, 0.9), (3, 7, 0.5), (4, 0, 0.75), (7, 7, 0.5)):
                S.add('geom', L.pluck(S.rng, m + 12 + dm, st * 2.4, vel * v / 0.5 * 0.5, 'geomungo'), t0 + i * st, human=0.004)

    if sec == 'A':
        S = Song(8151, bar, 16)
        S.stem('haeg', -6.5, 0.36); S.stem('dg', -8, 0.36); S.stem('low', -8, 0.3, hp=40); S.stem('geom', -9.5, 0.15, hp=45)
        S.stem('sn', -10.5, 0.16); S.stem('bd', -9, 0.12, hp=34); S.stem('buk', -8.5, 0.16, hp=34); S.stem('chant', -9.5, 0.45); S.stem('jing', -12.5, 0.4)
        notes, _ = parse(TUNE)
        # 1절(1~8마디): 해금 독주 — 멀리서 다가오는 행진 북(작은북은 여리게)
        play_line(S, 'haeg', notes, beat, 0, R.haeg, vel=0.8, legato=1.0, human=0.012)
        low_strings(S, 'low', ROOTS, bar, vel=0.5)
        drums(S, 'buk', ['T.......', 'T...t...', 'T.......', 'T...t.t.'] * 2, st, R.BK)
        drums(S, 'sn', ['....s.ss....s.ss', '....s.ss..s.s.ss'] * 4, s16, SN, vel=0.6, human=0.003)
        # 2절(9~16마디): 대금이 한 옥타브 위에서 받고, 낮은 합창(농민군의 허밍)이 긴 음을 받친다 — 행진 북이 앞으로 나온다
        play_line(S, 'dg', [(p, d, m + 12, f) for (p, d, m, f) in notes], beat, 8 * bar, R.wind('daegeum'), vel=0.8, legato=0.97, human=0.01)
        play_line(S, 'haeg', notes, beat, 8 * bar, R.haeg, vel=0.6, legato=1.0, human=0.014)
        low_strings(S, 'low', ROOTS, bar, bar0=8, vel=0.58)
        ost(S, ROOTS, bar0=8)
        N1, N2, N3 = 'S...S.ssS...S.ss', 'S...S.ssS.ssS.ss', 'S...S.ssS.ssSsss'
        drums(S, 'sn', [N1, N2, N1, N3] * 2, s16, SN, bar0=8, human=0.003)
        for b in range(8, 16):
            S.add('bd', L.bassdrum(S.rng, 0.8), b * bar)
            S.add('bd', L.bassdrum(S.rng, 0.62), b * bar + 2 * beat)
        for b in (11, 15):
            S.add('sn', L.snare_roll(S.rng, beat * 0.95, 0.6), b * bar + 3 * beat)
        for b, m in zip(range(8, 16, 2), (45, 38, 43, 38)):
            S.add('chant', L.chant(S.rng, m, 2 * bar - 0.3, 0.5, 'o'), b * bar)
            S.add('chant', L.chant(S.rng, m + 7 if m != 45 else 50, 2 * bar - 0.3, 0.36, 'o'), b * bar)
        for b in (0, 8):
            S.add('jing', L.jing(S.rng, 0.6), b * bar)
    else:
        S = Song(8152, bar, 8)
        S.stem('tps', -7.5, 0.32); S.stem('piri', -9, 0.3); S.stem('low', -9, 0.28, hp=40); S.stem('geom', -8.5, 0.14, hp=45)
        S.stem('sn', -6, 0.16); S.stem('bd', -10.5, 0.12, hp=34); S.stem('buk', -10, 0.16, hp=34); S.stem('chant', -9.5, 0.45); S.stem('jing', -12, 0.4); S.stem('jab', -10, 0.3)
        # 보스전: 같은 가락을 태평소가 높이 · 앞 음을 8분음 둘로 쪼개 몰아친다
        bm = ('A5:.5 A5:.5 D6:1 A5:2 | A5:3~ r:1 | A5:.5 A5:.5 G5:1 D5:2 | D5:3~ r:1 | '
              'G5:.5 G5:.5 D5:1 A5:2 | G5:3~ r:1 | A5:.5 A5:.5 G5:1 D5:2 | D5:4~')
        notes, _ = parse(bm)
        play_line(S, 'tps', notes, beat, 0, R.reedf('taepyeongso'), vel=0.74, legato=0.94, human=0.007)
        play_line(S, 'piri', [(p, d, m - 12, f) for (p, d, m, f) in notes], beat, 0, R.reedf('piri'), vel=0.7, legato=0.95, human=0.009)
        low_strings(S, 'low', ROOTS, bar, vel=0.62)
        ost(S, ROOTS, vel=0.6)
        drums(S, 'sn', ['S.ssS.ssS.ssS.ss', 'S.ssS.ssSsssS.ss', 'S.ssS.ssS.ssS.ss', 'S.ssSsssS.ssSsss'] * 2, s16, SN, human=0.003)
        drums(S, 'buk', ['T...t...', 'T...t.T.', 'T...t...', 'T.t.T.TT'] * 2, st, R.BK)
        for b in range(8):
            for k in range(4):
                S.add('bd', L.bassdrum(S.rng, 0.85 if k % 2 == 0 else 0.6), b * bar + k * beat)
        for b in (3, 7):
            S.add('sn', L.snare_roll(S.rng, beat * 1.9, 0.72), b * bar + 2 * beat)
        for b in (0, 2, 4, 6):
            S.add('jing', L.jing(S.rng, 0.7), b * bar)
        for b in (0, 4):
            S.add('jab', L.jabara(S.rng, 0.75), b * bar)
        for b, m in zip(range(0, 8, 2), (45, 38, 43, 38)):
            S.add('chant', L.chant(S.rng, m, 2 * bar - 0.3, 0.55, 'a'), b * bar)
            S.add('chant', L.chant(S.rng, m + 12, 2 * bar - 0.3, 0.38, 'a'), b * bar)
    return S


# key = R35_BGM 의 곡 번호(시대 1~6 다음 — 15 = 5번 스테이지 · 18 = 내부 8번 = 화면 9번) · stage = 내부 스테이지 id
TRACKS = [
    dict(file='st05_wanggeon', key=15, stage=5, title='개국의 북소리', fn=st05),
    dict(file='st09_bluebird', key=18, stage=8, title='파랑새', fn=st09),
]


def encode_mp3(x, path):
    import lameenc
    enc = lameenc.Encoder()
    enc.set_bit_rate(72)
    enc.set_in_sample_rate(SR)
    enc.set_channels(1)
    enc.set_quality(2)
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    data = enc.encode(pcm) + enc.flush()
    with open(path, 'wb') as f:
        f.write(data)
    return len(data)


if __name__ == '__main__':
    args = sys.argv[1:]
    out = args[0]
    wavdir = args[args.index('--wav') + 1] if '--wav' in args else None
    os.makedirs(out, exist_ok=True)
    if wavdir:
        os.makedirs(wavdir, exist_ok=True)
    ir = L.reverb_ir(np.random.default_rng(77), rt=1.5)
    meta = {}
    for T in TRACKS:
        parts, lens = [], []
        for sec in ('A', 'B'):
            S = T['fn'](sec)
            x, info = S.mix(ir)
            parts.append(x)
            lens.append(S.body)
            print(f"{T['file']} {sec}: body {S.body:.3f}s  stems(rms) " + ' '.join(f'{k}={v:.3f}' for k, v in info.items()))
        pa, pb = R.master(parts)
        full = np.concatenate([R.marker(), pa, np.zeros(L.nsamp(R.GAP)), pb])
        a0 = 0.1
        b0 = a0 + lens[0] + R.TAIL + R.GAP
        if wavdir:
            R.write_wav(os.path.join(wavdir, T['file'] + '.wav'), full)
        mp3 = os.path.join(out, T['file'] + '.mp3')
        nbytes = encode_mp3(full, mp3)
        meta[T['file']] = dict(key=T['key'], stage=T['stage'], title=T['title'], a=[round(a0, 4), round(lens[0], 4)], b=[round(b0, 4), round(lens[1], 4)], tail=R.TAIL, dur=round(len(full) / SR, 2), bytes=nbytes)
        for nm, p in (('A', pa), ('B', pb)):
            print(f"  {nm}: rms {np.sqrt(np.mean(p ** 2)):.3f} peak {np.max(np.abs(p)):.2f} bands[~150,~300,~600,~1.2k,~2.4k,~4.8k,4.8k~] {R.band_report(p)}")
        print(f"  → {mp3} {nbytes / 1024:.0f}KB  A {lens[0]:.2f}s  B {lens[1]:.2f}s")
    json.dump(meta, open(os.path.join(HERE, 'bgm_meta41.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('meta →', os.path.join(HERE, 'bgm_meta41.json'))
