#!/usr/bin/env python3
"""기존 시대 곡(R35)의 대역 분포를 같은 합성 · 마스터 경로로 다시 재서, 새 곡의 균형을 맞출 때 기준으로 쓴다(굽지는 않는다).
사용: python -I -X utf8 tools/r41/bgm/band_ref.py [era ...]"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bgm_lib as L  # noqa: E402
import bgm_render as R  # noqa: E402

ir = L.reverb_ir(np.random.default_rng(77), rt=1.5)
for e in [int(a) for a in sys.argv[1:]] or [4, 5]:
    E = R.ERAS[e]
    parts = [E['fn'](sec).mix(ir)[0] for sec in ('A', 'B')]
    pa, pb = R.master(parts)
    for nm, p in (('A', pa), ('B', pb)):
        print(f"{E['key']} {nm}: rms {np.sqrt(np.mean(p ** 2)):.3f} peak {np.max(np.abs(p)):.2f} bands[~150,~300,~600,~1.2k,~2.4k,~4.8k,4.8k~] {R.band_report(p)}")
